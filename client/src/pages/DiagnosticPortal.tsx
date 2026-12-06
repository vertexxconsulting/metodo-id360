import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Download,
  HelpCircle,
  Lightbulb,
  Lock,
  LogOut,
  Mail,
  MessageCircle,
  Send,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { BANK, calculateScores } from "@/data/id360Data";
import { analyzeCategory, analyzeFull360 } from "@/data/id360Analysis";
import {
  buildStageExecutiveReport,
  generateFullID360EditorialReport,
} from "@/data/id360ReportEngine";
import { ID360EditorialReports } from "@/components/ID360EditorialReports";
import type { BuyerSessionData } from "@/components/BuyerProtectedRoute";

interface EvaluationState {
  participant: string;
  email: string;
  whatsapp: string;
  consent: boolean;
  answers: {
    pessoal: Record<string, number>;
    profissional: Record<string, number>;
  };
  reflections: {
    pessoal: string;
    profissional: string;
  };
}

function parseInitialState(buyer: BuyerSessionData): {
  initialPhase: number;
  initialState: EvaluationState;
} {
  const base: EvaluationState = {
    participant: buyer.buyerName || "",
    email: buyer.buyerEmail || "",
    whatsapp: buyer.buyerPhone || "",
    consent: true,
    answers: { pessoal: {}, profissional: {} },
    reflections: { pessoal: "", profissional: "" },
  };

  const jsonToParse =
    buyer.accessStatus === "COMPLETED"
      ? buyer.finalAnswersJson || buyer.draftAnswersJson
      : buyer.draftAnswersJson;

  if (jsonToParse) {
    try {
      const parsed = JSON.parse(jsonToParse) as Record<string, unknown>;
      const pessoal = (parsed.pessoalAnswers ??
        (parsed.answers as Record<string, unknown> | undefined)?.pessoal ??
        {}) as Record<string, number>;
      const profissional = (parsed.profissionalAnswers ??
        (parsed.answers as Record<string, unknown> | undefined)?.profissional ??
        {}) as Record<string, number>;
      const reflections = (parsed.reflections ?? {}) as {
        pessoal?: string;
        profissional?: string;
      };
      base.participant = String(parsed.participant || buyer.buyerName || "");
      base.whatsapp = String(parsed.whatsapp || buyer.buyerPhone || "");
      base.answers = {
        pessoal: pessoal || {},
        profissional: profissional || {},
      };
      base.reflections = {
        pessoal: reflections.pessoal || "",
        profissional: reflections.profissional || "",
      };
    } catch {
      // ignore malformed draft
    }
  }

  if (buyer.accessStatus === "COMPLETED") {
    return { initialPhase: 3, initialState: base };
  }

  const parsedPhase = Number(buyer.currentPhase);
  const validPhase = [0, 1, 1.5, 2].includes(parsedPhase) ? parsedPhase : 0;
  return { initialPhase: validPhase, initialState: base };
}

export function BrandHeaderLogo() {
  return (
    <div className="brand-mark" aria-label="Método ID360">
      <img
        src="/assets/aistudio/logo_a7834b7c.png"
        alt="ID360"
        className="brand-logo-img"
      />
      <span className="brand-mark-divider hidden sm:inline-block" />
      <span className="hidden sm:block">
        <strong>MÉTODO ID360</strong>
        <small>Área Exclusiva · Visão 360°</small>
      </span>
    </div>
  );
}

export default function DiagnosticPortal({ buyer }: { buyer: BuyerSessionData }) {
  const [, setLocation] = useLocation();
  const utils = trpc.useUtils();

  const initial = useMemo(() => parseInitialState(buyer), [buyer.id, buyer.resetCount]);
  const [phase, setPhase] = useState<number>(initial.initialPhase);
  const [data, setData] = useState<EvaluationState>(initial.initialState);
  const [isCompletedLocked, setIsCompletedLocked] = useState<boolean>(
    buyer.accessStatus === "COMPLETED"
  );
  const [resetRequestedAt, setResetRequestedAt] = useState<Date | string | null>(
    buyer.resetRequestedAt
  );
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetReason, setResetReason] = useState("");
  const lastSavedRef = useRef<string>("");

  useEffect(() => {
    if (buyer.accessStatus === "COMPLETED") {
      setIsCompletedLocked(true);
      setPhase(3);
    } else {
      setIsCompletedLocked(false);
    }
    setResetRequestedAt(buyer.resetRequestedAt);
  }, [buyer.accessStatus, buyer.resetRequestedAt, buyer.resetCount]);

  const settingsQuery = trpc.settings.getPublic.useQuery(undefined, { retry: false });
  const supportEmail = settingsQuery.data?.supportEmail || "suporte@patrickteixeira.com";

  const saveProgressMutation = trpc.buyer.saveProgress.useMutation({
    onError: (err) => {
      if (err.data?.code === "FORBIDDEN" || err.data?.code === "UNAUTHORIZED") {
        toast.error(err.message);
        utils.buyer.me.invalidate();
      }
    },
  });

  const completeMutation = trpc.buyer.completeDiagnostic.useMutation({
    onSuccess: async (updatedBuyer) => {
      setIsCompletedLocked(true);
      setPhase(3);
      utils.buyer.me.setData(undefined, updatedBuyer);
      toast.success("Diagnóstico 360° concluído e salvo com segurança!");
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    onError: (err) => {
      toast.error(err.message || "Erro ao finalizar o diagnóstico.");
    },
  });

  const requestResetMutation = trpc.buyer.requestReset.useMutation({
    onSuccess: (updatedBuyer) => {
      setResetRequestedAt(updatedBuyer.resetRequestedAt || new Date());
      setShowResetModal(false);
      setResetReason("");
      utils.buyer.me.setData(undefined, updatedBuyer);
      toast.success("Solicitação enviada ao suporte! Você receberá confirmação por e-mail.");
    },
    onError: (err) => {
      toast.error(err.message || "Não foi possível enviar a solicitação.");
    },
  });

  const logoutMutation = trpc.buyer.logout.useMutation({
    onSuccess: () => {
      utils.buyer.me.setData(undefined, undefined);
      setLocation("/acesso");
    },
  });

  // Debounced server progress autosave while unlocked
  useEffect(() => {
    if (isCompletedLocked) return;
    const payload = JSON.stringify({
      participant: data.participant,
      whatsapp: data.whatsapp,
      pessoalAnswers: data.answers.pessoal,
      profissionalAnswers: data.answers.profissional,
      reflections: data.reflections,
    });
    const sig = `${phase}:${payload}`;
    if (sig === lastSavedRef.current) return;

    const timer = setTimeout(() => {
      lastSavedRef.current = sig;
      saveProgressMutation.mutate({
        currentPhase: String(phase),
        draftAnswersJson: payload,
      });
    }, 900);

    return () => clearTimeout(timer);
  }, [data, phase, isCompletedLocked]);

  const personalScores = useMemo(
    () => calculateScores("pessoal", data.answers.pessoal),
    [data.answers.pessoal]
  );
  const professionalScores = useMemo(
    () => calculateScores("profissional", data.answers.profissional),
    [data.answers.profissional]
  );
  const personalAnalysis = useMemo(
    () => analyzeCategory("pessoal", data.answers.pessoal),
    [data.answers.pessoal]
  );
  const full360Analysis = useMemo(
    () =>
      analyzeFull360(
        data.answers.pessoal,
        data.answers.profissional,
        data.reflections
      ),
    [data.answers.pessoal, data.answers.profissional, data.reflections]
  );

  const personalEditorialReport = useMemo(
    () =>
      buildStageExecutiveReport(
        "pessoal",
        data.answers.pessoal,
        data.reflections.pessoal
      ),
    [data.answers.pessoal, data.reflections.pessoal]
  );

  const fullEditorialReport = useMemo(
    () =>
      generateFullID360EditorialReport(
        data.answers.pessoal,
        data.answers.profissional,
        data.reflections
      ),
    [data.answers.pessoal, data.answers.profissional, data.reflections]
  );

  const personalFocus = personalAnalysis.focusAreas;
  const professionalFocus = full360Analysis.profissional.focusAreas;
  const personalAnswerCount = Object.keys(data.answers.pessoal).length;
  const professionalAnswerCount = Object.keys(data.answers.profissional).length;

  const handleStart = () => {
    if (isCompletedLocked) {
      setPhase(3);
      return;
    }
    if (!data.participant.trim()) {
      toast.error("Por favor, informe seu nome antes de iniciar a avaliação.");
      return;
    }
    if (!data.consent) {
      toast.error("Por favor, confirme a concordância para iniciar a avaliação.");
      return;
    }
    setPhase(1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleAnswer = (
    category: "pessoal" | "profissional",
    id: string,
    value: number
  ) => {
    if (isCompletedLocked) return;
    setData((prev) => ({
      ...prev,
      answers: {
        ...prev.answers,
        [category]: {
          ...prev.answers[category],
          [id]: value,
        },
      },
    }));
  };

  const handleReflection = (
    category: "pessoal" | "profissional",
    text: string
  ) => {
    if (isCompletedLocked) return;
    setData((prev) => ({
      ...prev,
      reflections: {
        ...prev.reflections,
        [category]: text,
      },
    }));
  };

  const handleNextPhase = () => {
    if (isCompletedLocked) {
      setPhase(3);
      return;
    }

    if (phase === 1) {
      if (personalAnswerCount < 64) {
        toast.error(
          `Responda todas as 64 afirmações pessoais (${personalAnswerCount}/64 respondidas).`
        );
        return;
      }
      setPhase(1.5);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (phase === 1.5) {
      setPhase(2);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (phase === 2) {
      if (professionalAnswerCount < 64) {
        toast.error(
          `Responda todas as 64 afirmações profissionais (${professionalAnswerCount}/64 respondidas).`
        );
        return;
      }

      const avgScore = Math.round(fullEditorialReport.globalIndex);
      completeMutation.mutate({
        participantName: data.participant || buyer.buyerName,
        whatsapp: data.whatsapp || undefined,
        answers: {
          participant: data.participant || buyer.buyerName,
          name: data.participant || buyer.buyerName,
          email: buyer.buyerEmail,
          whatsapp: data.whatsapp || "Não informado",
          pessoalAnswers: data.answers.pessoal,
          profissionalAnswers: data.answers.profissional,
          reflections: data.reflections,
        },
        diagnosis: {
          maturity: avgScore,
          averageScore: avgScore,
          level: fullEditorialReport.globalBandLabel,
          temperature: "Quente",
          priority: "Alta",
          segment: "Método ID360",
          focusSummary: `Pessoal: ${personalEditorialReport.priorityAreas
            .map((f) => `${f.name} (${f.formattedIndex})`)
            .join(", ")} | Profissional: ${fullEditorialReport.profissional.priorityAreas
            .map((f) => `${f.name} (${f.formattedIndex})`)
            .join(", ")}`,
          analiseIntegrada: fullEditorialReport.integratedHeadline,
          leituraComparativa: fullEditorialReport.integratedExecutiveText,
          sintesePessoal: personalEditorialReport.executiveSummary,
          sinteseProfissional: fullEditorialReport.profissional.executiveSummary,
          pontosFortesPessoais: personalEditorialReport.supportPillars.map(
            (s) => `${s.name} (${s.formattedIndex}/100)`
          ),
          pontosFortesProfissionais:
            fullEditorialReport.profissional.supportPillars.map(
              (s) => `${s.name} (${s.formattedIndex}/100)`
            ),
          plano30Dias: `${personalEditorialReport.plan30} | ${fullEditorialReport.profissional.plan30}`,
          personalScores,
          professionalScores,
        },
      });
    }
  };

  const handleExportJSON = () => {
    const exportObject = {
      versao: "2.0",
      metodo: "MÉTODO ID360",
      dataGeracao: new Date().toISOString(),
      participante: data.participant || "Participante",
      email: data.email || null,
      whatsapp: data.whatsapp || null,
      respostas: data.answers,
      reflexoes: data.reflections,
      indices: {
        pessoal: personalScores,
        profissional: professionalScores,
      },
      analisePersonalizada: {
        indiceGlobal: fullEditorialReport.globalIndex,
        equilibrio360: fullEditorialReport.integratedHeadline,
        leitura360: fullEditorialReport.integratedExecutiveText,
      },
    };

    const blob = new Blob([JSON.stringify(exportObject, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ID360_${(data.participant || "respostas").replace(/\s+/g, "_")}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Arquivo JSON exportado com sucesso.");
  };

  const destinationNumber = settingsQuery.data?.whatsappNumber?.replace(/\D/g, "");
  const whatsAppMessage = `Olá! Concluí a avaliação do MÉTODO ID360 (${data.participant || buyer.buyerName}). Minhas áreas de reflexão pessoal foram: ${personalFocus
    .map((f) => f.name)
    .join(" e ")}. No profissional foram: ${professionalFocus
    .map((f) => f.name)
    .join(" e ")}. Gostaria de agendar uma devolutiva sobre os resultados.`;
  const whatsAppUrl = destinationNumber
    ? `https://wa.me/${destinationNumber}?text=${encodeURIComponent(whatsAppMessage)}`
    : null;

  // ==========================================
  // PHASE 0: WELCOME & CONSENT (ONLY IF NOT COMPLETED)
  // ==========================================
  if (!isCompletedLocked && phase === 0) {
    return (
      <main className="app-shell landing-shell">
        <div className="ambient ambient-one" />
        <div className="ambient ambient-two" />

        <header className="topbar">
          <BrandHeaderLogo />
          <div className="flex flex-wrap items-center gap-3">
            <span className="hidden md:inline-flex items-center gap-1.5 text-xs text-[#d8c8a8]">
              <ShieldCheck size={14} /> Licença vinculada · {buyer.buyerEmail}
            </span>
            <button
              type="button"
              onClick={() => logoutMutation.mutate()}
              className="text-btn flex items-center gap-1.5"
            >
              <LogOut size={14} className="text-[#d6be8a]" /> Sair
            </button>
          </div>
        </header>

        <section className="landing-grid">
          <div className="landing-copy">
            <div className="eyebrow">
              <span className="eyebrow-dot" /> Identidade · Desenvolvimento · Visão 360°
            </div>
            <h1>
              Bem-vindo(a) à sua <em>Auditoria ID360.</em>
            </h1>
            <p className="lead-copy">
              Uma jornada estruturada em duas etapas sequenciais: 64 afirmações pessoais e 64 afirmações profissionais. Receba sua devolutiva pessoal ao concluir a primeira etapa e, ao concluir a segunda, o seu dossiê completo em PDF.
            </p>

            <div className="mt-6 p-5 rounded-2xl bg-white border border-[#dce1e7] shadow-sm">
              <div className="flex items-center justify-between border-b border-[#e4e8ee] pb-3.5 mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-[#1a293f] text-[#e8d5ad] flex items-center justify-center font-extrabold text-base font-mono">
                    360°
                  </div>
                  <div>
                    <span className="text-[11px] font-mono uppercase tracking-wider text-[#896f3d] font-bold block">
                      ARQUITETURA DA AVALIAÇÃO
                    </span>
                    <strong className="text-sm text-[#1a293f]">
                      16 dimensões avaliadas · 128 afirmações
                    </strong>
                  </div>
                </div>
                <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#faf7f0] text-[#896f3d] border border-[#e2d5be]">
                  <Sparkles size={12} /> 3 Cadernos em PDF
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[#f8f9fb] border border-[#dce1e7]">
                  <span className="font-mono text-[11px] font-extrabold text-[#896f3d] block mb-1">
                    01 · ETAPA PESSOAL
                  </span>
                  <strong className="text-[#1a293f] block mb-1">8 dimensões pessoais</strong>
                  <p className="text-[#404751] text-[11px] leading-relaxed m-0">
                    Roda de Desenvolvimento Pessoal, citações de itens, divergências internas e plano 30/60/90 dias.
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-[#f8f9fb] border border-[#dce1e7]">
                  <span className="font-mono text-[11px] font-extrabold text-[#896f3d] block mb-1">
                    02 · PROFISSIONAL
                  </span>
                  <strong className="text-[#1a293f] block mb-1">8 dimensões de liderança</strong>
                  <p className="text-[#404751] text-[11px] leading-relaxed m-0">
                    Roda de Liderança, situações reais de gestão, exemplos de condutas e modo compartilhável.
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-[#f8f9fb] border border-[#dce1e7]">
                  <span className="font-mono text-[11px] font-extrabold text-[#896f3d] block mb-1">
                    03 · LEITURA INTEGRADA
                  </span>
                  <strong className="text-[#1a293f] block mb-1">Pessoal × Liderança</strong>
                  <p className="text-[#404751] text-[11px] leading-relaxed m-0">
                    Rodas lado a lado, matriz cruzada de 6 colunas e plano único integrado de 30, 60 e 90 dias.
                  </p>
                </div>
              </div>
            </div>

            <div className="trust-row">
              <span>
                <CheckCircle2 size={15} /> Licença individual (1 IP / 1 dispositivo)
              </span>
              <span>
                <CheckCircle2 size={15} /> Progresso salvo automaticamente
              </span>
              <span>
                <CheckCircle2 size={15} /> Exportação PDF após conclusão
              </span>
            </div>
          </div>

          <div className="w-full">
            <div className="dimension-card !mb-0 !p-6 sm:!p-7 shadow-md border-[#cbd2db]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#896f3d] font-bold">
                  CONFIRMAÇÃO DO PARTICIPANTE
                </span>
                <span className="text-[11px] font-semibold text-[#404751]">
                  Etapa 1 & 2
                </span>
              </div>
              <h2 className="text-xl font-extrabold mb-1.5 text-[#1a293f]">
                Iniciar Avaliação ID360
              </h2>
              <p className="text-xs text-[#404751] leading-relaxed mb-4">
                Considere o seu momento real nos últimos 90 dias. Atenção: após finalizar as 128 afirmações, apenas o resultado ficará disponível para visualização e PDF.
              </p>

              <div className="space-y-3.5">
                <label className="field-label">
                  <span>
                    Nome completo para emissão do Dossiê <b>*</b>
                  </span>
                  <input
                    type="text"
                    value={data.participant}
                    onChange={(e) =>
                      setData({ ...data, participant: e.target.value })
                    }
                    placeholder="Informe seu nome completo"
                    maxLength={80}
                  />
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="field-label">
                    <span>E-mail licenciado</span>
                    <input
                      type="email"
                      value={data.email}
                      disabled
                      className="opacity-75 cursor-not-allowed bg-[#f4f6f8]"
                    />
                  </label>
                  <label className="field-label">
                    <span>WhatsApp (opcional)</span>
                    <input
                      type="tel"
                      value={data.whatsapp}
                      onChange={(e) =>
                        setData({ ...data, whatsapp: e.target.value })
                      }
                      placeholder="(00) 00000-0000"
                    />
                  </label>
                </div>

                <label className="flex items-start gap-3 cursor-pointer text-xs text-[#404751] pt-1.5 select-none">
                  <input
                    type="checkbox"
                    checked={data.consent}
                    onChange={(e) =>
                      setData({ ...data, consent: e.target.checked })
                    }
                    className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#cbd2db] accent-[#1a293f]"
                  />
                  <span className="leading-relaxed">
                    Confirmo que responderei com base na minha vivência real e estou ciente de que, após a finalização completa, o diagnóstico é travado e eventuais reinícios são solicitados ao suporte.
                  </span>
                </label>
              </div>

              <div className="mt-6">
                <button
                  className="primary-btn large w-full"
                  onClick={handleStart}
                  disabled={!data.consent || !data.participant.trim()}
                >
                  <span>Começar avaliação pessoal (Etapa 1 de 2)</span>
                  <ArrowRight size={18} />
                </button>
              </div>
            </div>
          </div>
        </section>

        <footer className="landing-footer">
          <span>MÉTODO ID360 · Diagnóstico Exclusivo</span>
          <span>Suporte: {supportEmail}</span>
        </footer>
      </main>
    );
  }

  // ==========================================
  // PHASE 1 & PHASE 2: QUESTIONNAIRE (LOCKED IF COMPLETED)
  // ==========================================
  if (!isCompletedLocked && (phase === 1 || phase === 2)) {
    const category = phase === 1 ? "pessoal" : "profissional";
    const title = phase === 1 ? "ID360 Pessoal" : "ID360 Profissional";
    const answerCount =
      phase === 1 ? personalAnswerCount : professionalAnswerCount;
    const progressPercent = Math.round((answerCount / 64) * 100);
    const dimensions = BANK[category];

    return (
      <main className="app-shell flow-shell">
        <div className="ambient ambient-one" />
        <div className="ambient ambient-two" />

        <header className="topbar flow-topbar">
          <BrandHeaderLogo />
          <div className="flow-meta">
            <span className="text-xs text-slate-200">
              Participante: <b className="text-white">{data.participant}</b>
            </span>
            <button
              type="button"
              onClick={() => logoutMutation.mutate()}
              className="text-btn flex items-center gap-1"
            >
              <LogOut size={14} /> Sair
            </button>
          </div>
        </header>

        <section className="flow-wrap max-w-4xl">
          <div className="progress-head">
            <div>
              <span className="section-kicker">Etapa {phase} de 2</span>
              <strong>{title}</strong>
              <small className="block mt-1">
                {answerCount}/64 afirmações respondidas · Salvamento automático ativo
              </small>
            </div>
            <span className="progress-percent">{progressPercent}%</span>
          </div>

          <div className="progress-track mb-6">
            <span style={{ width: `${progressPercent}%` }} />
          </div>

          <div className="notice-box cyan mb-8">
            <strong className="block text-[#1a293f] mb-1 font-bold">
              Escala de Resposta:
            </strong>
            <span className="text-xs text-[#404751]">
              <b>1</b> = Discordo totalmente · <b>2</b> = Discordo · <b>3</b> = Neutro / Às vezes · <b>4</b> = Concordo · <b>5</b> = Concordo totalmente
            </span>
          </div>

          <div className="space-y-6">
            {dimensions.map((dim, di) => {
              const answeredInDim = dim.items.filter(
                (_, ii) => data.answers[category][`${di}-${ii}`] !== undefined
              ).length;
              const isDimComplete = answeredInDim === dim.items.length;

              return (
                <div key={dim.name} className="dimension-card">
                  <div className="dimension-header">
                    <div className="dimension-title">
                      <span className="text-[#896f3d] font-mono text-sm font-bold">
                        0{di + 1}
                      </span>
                      <span>{dim.name}</span>
                    </div>
                    <span
                      className={`dimension-badge ${isDimComplete ? "complete" : ""}`}
                    >
                      {isDimComplete ? (
                        <Check size={12} className="inline mr-1" />
                      ) : null}
                      {answeredInDim}/8 respondidas
                    </span>
                  </div>

                  <div className="space-y-4">
                    {dim.items.map((item, ii) => {
                      const id = `${di}-${ii}`;
                      const currentVal = data.answers[category][id];
                      const questionNumber = di * 8 + ii + 1;

                      return (
                        <div key={id} className="item-row">
                          <div className="item-text">
                            <span className="text-[#896f3d] font-mono text-xs mr-2 font-bold">
                              {questionNumber}.
                            </span>
                            {item.text}
                          </div>

                          <div className="scale-group">
                            {[1, 2, 3, 4, 5].map((val) => {
                              const isSelected = currentVal === val;
                              return (
                                <button
                                  key={val}
                                  type="button"
                                  className={`scale-btn ${isSelected ? "active" : ""}`}
                                  onClick={() => handleAnswer(category, id, val)}
                                  aria-pressed={isSelected}
                                >
                                  <span>{val}</span>
                                </button>
                              );
                            })}
                          </div>

                          <div className="scale-legend-row">
                            <span>Discordo totalmente</span>
                            <span>Neutro</span>
                            <span>Concordo totalmente</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="dimension-card mt-8">
            <h3 className="text-base font-bold text-[#1a293f] mb-2 flex items-center gap-2">
              <Lightbulb size={18} className="text-[#896f3d]" />
              Contexto e Reflexão (opcional)
            </h3>
            <p className="text-xs text-[#404751] mb-3">
              Qual situação recente você gostaria de trabalhar no seu desenvolvimento{" "}
              {category === "pessoal" ? "pessoal" : "profissional e liderança"}?
            </p>
            <textarea
              className="w-full bg-white border border-[#cbd2db] rounded-xl p-3 text-sm text-[#1a293f] focus:outline-none focus:border-[#896f3d]"
              rows={3}
              value={data.reflections[category]}
              onChange={(e) => handleReflection(category, e.target.value)}
              placeholder="Descreva brevemente um contexto recente onde sentiu maior desafio..."
            />
          </div>

          <div className="question-footer">
            <button
              type="button"
              className="back-btn"
              onClick={() => {
                if (phase === 2) setPhase(1.5);
                else setPhase(0);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            >
              <ArrowLeft size={16} /> Voltar
            </button>

            <button
              type="button"
              className="primary-btn"
              disabled={answerCount < 64 || completeMutation.isPending}
              onClick={handleNextPhase}
            >
              {phase === 1 ? (
                <>
                  <span>
                    Concluir Etapa 1 e Ver Devolutiva Pessoal ({answerCount}/64)
                  </span>
                  <ArrowRight size={17} />
                </>
              ) : (
                <>
                  <span>
                    {completeMutation.isPending
                      ? "Consolidando Diagnóstico 360°..."
                      : `Finalizar e Gerar Devolutiva 360° (${answerCount}/64)`}
                  </span>
                  <Sparkles size={17} />
                </>
              )}
            </button>
          </div>
        </section>
      </main>
    );
  }

  // ==========================================
  // PHASE 1.5: PESSOAL STAGE REPORT (ONLY IF NOT COMPLETED)
  // ==========================================
  if (!isCompletedLocked && phase === 1.5) {
    const currentDate = new Date().toLocaleDateString("pt-BR");

    return (
      <main className="app-shell result-shell">
        <div className="ambient ambient-one" />
        <div className="ambient ambient-two" />

        <header className="topbar result-topbar no-print">
          <BrandHeaderLogo />
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-xs text-slate-200">
              Etapa 1 concluída · <b>{data.participant}</b>
            </span>
            <button
              type="button"
              onClick={() => logoutMutation.mutate()}
              className="text-btn flex items-center gap-1"
            >
              <LogOut size={14} /> Sair
            </button>
          </div>
        </header>

        <section className="result-wrap max-w-5xl">
          <ID360EditorialReports
            mode="stage1_only"
            participantName={data.participant || buyer.buyerName}
            participantEmail={data.email}
            participantWhatsapp={data.whatsapp}
            dateStr={currentDate}
            personalReport={personalEditorialReport}
            onContinueToProfessional={handleNextPhase}
            onExportJSON={handleExportJSON}
          />

          <div className="question-footer no-print mt-8">
            <button
              type="button"
              className="back-btn"
              onClick={() => {
                setPhase(1);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            >
              <ArrowLeft size={16} /> Revisar Respostas da Etapa Pessoal
            </button>
            <button
              type="button"
              className="primary-btn large"
              onClick={handleNextPhase}
            >
              <span>Continuar para Etapa Profissional (Etapa 2 de 2)</span>
              <ArrowRight size={18} />
            </button>
          </div>
        </section>
      </main>
    );
  }

  // ==========================================
  // PHASE 3: FINAL CONSOLIDATED RESULT ONLY
  // ==========================================
  const currentDate = buyer.completedAt
    ? new Date(buyer.completedAt).toLocaleDateString("pt-BR")
    : new Date().toLocaleDateString("pt-BR");

  return (
    <main className="app-shell result-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />

      <header className="topbar result-topbar no-print">
        <BrandHeaderLogo />
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          {whatsAppUrl && (
            <a
              href={whatsAppUrl}
              target="_blank"
              rel="noreferrer"
              className="text-btn flex items-center gap-1"
            >
              <MessageCircle size={14} className="text-[#d6be8a]" /> WhatsApp
            </a>
          )}
          <button
            type="button"
            onClick={handleExportJSON}
            className="text-btn flex items-center gap-1"
          >
            <Download size={14} className="text-[#d6be8a]" /> Exportar JSON
          </button>
          <button
            type="button"
            onClick={() => logoutMutation.mutate()}
            className="text-btn flex items-center gap-1"
          >
            <LogOut size={14} className="text-[#d6be8a]" /> Sair
          </button>
        </div>
      </header>

      <section className="result-wrap max-w-5xl">
        {/* Completion Lock Notice + Support Reset CTA */}
        <div className="no-print mb-6 bg-white border border-[#dce1e7] rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#1a293f] text-[#d6be8a] flex items-center justify-center shrink-0">
              <Lock size={18} />
            </div>
            <div className="text-xs sm:text-sm space-y-0.5">
              <strong className="text-[#1a293f] block">
                Diagnóstico Consolidado e Protegido
              </strong>
              <p className="text-[#404751] m-0 leading-relaxed">
                Seu questionário foi finalizado em {currentDate}. Apenas os relatórios e a exportação em PDF ficam disponíveis. Respondeu algo errado e precisa refazer? Solicite o reinício ao suporte (
                <a
                  href={`mailto:${supportEmail}`}
                  className="text-[#896f3d] font-semibold underline"
                >
                  {supportEmail}
                </a>
                ).
              </p>
            </div>
          </div>

          <div className="shrink-0">
            {resetRequestedAt ? (
              <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#faf7f0] text-[#896f3d] border border-[#e2d5be]">
                <CheckCircle2 size={14} /> Reinício solicitado ao suporte
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setShowResetModal(true)}
                className="secondary-btn"
              >
                <HelpCircle size={15} /> Solicitar Reinício ao Suporte
              </button>
            )}
          </div>
        </div>

        <ID360EditorialReports
          mode="full_360"
          participantName={data.participant || buyer.buyerName}
          participantEmail={data.email}
          participantWhatsapp={data.whatsapp}
          dateStr={currentDate}
          personalReport={personalEditorialReport}
          fullReport={fullEditorialReport}
          onExportJSON={handleExportJSON}
        />

        <footer className="landing-footer result-footer no-print mt-8">
          <span>MÉTODO ID360 · Identidade · Desenvolvimento · Visão 360°</span>
          <a
            href={`mailto:${supportEmail}`}
            className="subtle-btn inline-flex items-center gap-1.5"
          >
            <Mail size={13} /> Suporte: {supportEmail}
          </a>
        </footer>
      </section>

      {showResetModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 no-print"
        >
          <div className="bg-white border border-[#dce1e7] rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#e6eaef] pb-3">
              <div>
                <span className="text-[11px] font-mono font-bold uppercase text-[#896f3d]">
                  ATENDIMENTO AO ALUNO
                </span>
                <h3 className="text-lg font-extrabold text-[#1a293f] m-0">
                  Solicitar Reinício do Diagnóstico
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowResetModal(false)}
                className="p-1 text-[#404751] hover:text-[#1a293f] cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-xs text-[#404751] leading-relaxed m-0">
              Descreva brevemente o motivo (ex.: preenchimento apressado ou resposta invertida). Nossa equipe analisará em{" "}
              <strong>{supportEmail}</strong> e liberará um novo questionário para você.
            </p>

            <textarea
              rows={4}
              value={resetReason}
              onChange={(e) => setResetReason(e.target.value)}
              placeholder="Explique por que precisa reiniciar seu diagnóstico..."
              className="w-full border border-[#cbd2db] rounded-xl p-3 text-sm text-[#1a293f] focus:outline-none focus:border-[#896f3d]"
            />

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowResetModal(false)}
                className="back-btn"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={
                  resetReason.trim().length < 5 ||
                  requestResetMutation.isPending
                }
                onClick={() =>
                  requestResetMutation.mutate({ reason: resetReason.trim() })
                }
                className="primary-btn"
              >
                <Send size={15} />
                <span>
                  {requestResetMutation.isPending
                    ? "Enviando..."
                    : "Enviar ao Suporte"}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Download,
  Eye,
  FileJson,
  Lightbulb,
  Lock,
  MessageCircle,
  RotateCcw,
  Sparkles,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import {
  BANK,
  calculateScores,
} from "@/data/id360Data";
import {
  analyzeCategory,
  analyzeFull360,
} from "@/data/id360Analysis";
import {
  buildStageExecutiveReport,
  generateFullID360EditorialReport,
  parseImportedEvaluationJSON,
} from "@/data/id360ReportEngine";
import {
  ID360_REVIEW_PRESETS,
  ID360ReviewPreset,
} from "@/data/id360Presets";
import { ID360EditorialReports } from "@/components/ID360EditorialReports";

const STORAGE_KEY = "id360-evaluation-draft";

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

const initialEvaluationState: EvaluationState = {
  participant: "",
  email: "",
  whatsapp: "",
  consent: false,
  answers: {
    pessoal: {},
    profissional: {},
  },
  reflections: {
    pessoal: "",
    profissional: "",
  },
};

export function Logo() {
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
        <small>Identidade · Desenvolvimento · Visão 360°</small>
      </span>
    </div>
  );
}

export default function Home() {
  const [phase, setPhase] = useState<number>(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const previewId = params.get("preview");
      if (previewId) {
        const found = ID360_REVIEW_PRESETS.find((p) => p.id === previewId);
        if (found) {
          return found.stageState === "stage1_complete" ? 1.5 : 3;
        }
      }
      if (params.get("autostart") === "1") return 1;
    }
    return 0;
  }); // 0: Welcome, 1: Pessoal, 1.5: Pessoal Analysis, 2: Profissional, 3: Reports

  const [data, setData] = useState<EvaluationState>(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const previewId = params.get("preview");
      if (previewId) {
        const found = ID360_REVIEW_PRESETS.find((p) => p.id === previewId);
        if (found) {
          return {
            participant: found.participant,
            email: found.email,
            whatsapp: found.whatsapp,
            consent: true,
            answers: found.answers,
            reflections: found.reflections,
          };
        }
      }
    }
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return initialEvaluationState;
  });

  const [showReviewPanel, setShowReviewPanel] = useState<boolean>(false);
  const [activePresetId, setActivePresetId] = useState<string | null>(null);
  const [, setLeadSaved] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const settingsQuery = trpc.settings.get.useQuery();
  const saveLead = trpc.leads.create.useMutation({
    onSuccess: () => {
      setLeadSaved(true);
      toast.success("Avaliação registrada no sistema com sucesso.");
    },
    onError: () => {
      console.warn("Could not save to server");
    },
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // storage unavailable
    }
  }, [data]);

  // Scores & dynamic answer-driven analysis
  const personalScores = useMemo(() => {
    return calculateScores("pessoal", data.answers.pessoal);
  }, [data.answers.pessoal]);

  const professionalScores = useMemo(() => {
    return calculateScores("profissional", data.answers.profissional);
  }, [data.answers.profissional]);

  const personalAnalysis = useMemo(() => {
    return analyzeCategory("pessoal", data.answers.pessoal);
  }, [data.answers.pessoal]);

  const full360Analysis = useMemo(() => {
    return analyzeFull360(
      data.answers.pessoal,
      data.answers.profissional,
      data.reflections
    );
  }, [data.answers.pessoal, data.answers.profissional, data.reflections]);

  // New Editorial Report Engine (Decoupled Scoring, Evidence Selection, Narrative & Crossings)
  const personalEditorialReport = useMemo(() => {
    return buildStageExecutiveReport(
      "pessoal",
      data.answers.pessoal,
      data.reflections.pessoal
    );
  }, [data.answers.pessoal, data.reflections.pessoal]);

  const fullEditorialReport = useMemo(() => {
    return generateFullID360EditorialReport(
      data.answers.pessoal,
      data.answers.profissional,
      data.reflections
    );
  }, [data.answers.pessoal, data.answers.profissional, data.reflections]);

  const personalFocus = personalAnalysis.focusAreas;
  const professionalFocus = full360Analysis.profissional.focusAreas;

  const personalAnswerCount = Object.keys(data.answers.pessoal).length;
  const professionalAnswerCount = Object.keys(data.answers.profissional).length;

  const handleApplyReviewPreset = (preset: ID360ReviewPreset) => {
    if (preset.rawLegacyJson) {
      const parsed = parseImportedEvaluationJSON(preset.rawLegacyJson);
      setData({
        participant: parsed.participant,
        email: parsed.email,
        whatsapp: parsed.whatsapp,
        consent: true,
        answers: parsed.answers,
        reflections: parsed.reflections,
      });
    } else {
      setData({
        participant: preset.participant,
        email: preset.email,
        whatsapp: preset.whatsapp,
        consent: true,
        answers: preset.answers,
        reflections: preset.reflections,
      });
    }
    setActivePresetId(preset.id);
    const nextPhase = preset.stageState === "stage1_complete" ? 1.5 : 3;
    setPhase(nextPhase);
    setShowReviewPanel(false);
    toast.success(`Prévia carregada: ${preset.title}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleImportJsonFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = String(event.target?.result || "");
        const imported = parseImportedEvaluationJSON(content);
        if (imported.personalCount === 0 && imported.professionalCount === 0) {
          toast.error("O arquivo JSON não contém respostas válidas do ID360.");
          return;
        }
        setData({
          participant: imported.participant,
          email: imported.email,
          whatsapp: imported.whatsapp,
          consent: true,
          answers: imported.answers,
          reflections: imported.reflections,
        });
        setActivePresetId("imported_json");
        const nextPhase = imported.professionalCount > 0 ? 3 : 1.5;
        setPhase(nextPhase);
        setShowReviewPanel(false);
        toast.success(
          `JSON importado com sucesso (${imported.personalCount} pessoais, ${imported.professionalCount} profissionais).`
        );
        window.scrollTo({ top: 0, behavior: "smooth" });
      } catch (err) {
        toast.error(
          err instanceof Error
            ? err.message
            : "Não foi possível ler o arquivo JSON."
        );
      } finally {
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
    };
    reader.readAsText(file);
  };

  const handleStart = () => {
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

  const handleAnswer = (category: "pessoal" | "profissional", id: string, value: number) => {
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

  const handleReflection = (category: "pessoal" | "profissional", text: string) => {
    setData((prev) => ({
      ...prev,
      reflections: {
        ...prev.reflections,
        [category]: text,
      },
    }));
  };

  const handleNextPhase = () => {
    if (phase === 1) {
      if (personalAnswerCount < 64) {
        toast.error(`Responda todas as 64 afirmações pessoais (${personalAnswerCount}/64 respondidas).`);
        return;
      }
      setPhase(1.5);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (phase === 1.5) {
      setPhase(2);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (phase === 2) {
      if (professionalAnswerCount < 64) {
        toast.error(`Responda todas as 64 afirmações profissionais (${professionalAnswerCount}/64 respondidas).`);
        return;
      }
      setPhase(3);
      window.scrollTo({ top: 0, behavior: "smooth" });

      const avgScore = Math.round(fullEditorialReport.globalIndex);

      saveLead.mutate({
        answers: {
          participant: data.participant || "Participante",
          name: data.participant || "Participante",
          email: data.email,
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
          focusSummary: `Pessoal: ${personalEditorialReport.priorityAreas.map((f) => `${f.name} (${f.formattedIndex})`).join(", ")} | Profissional: ${fullEditorialReport.profissional.priorityAreas.map((f) => `${f.name} (${f.formattedIndex})`).join(", ")}`,
          analiseIntegrada: fullEditorialReport.integratedHeadline,
          leituraComparativa: fullEditorialReport.integratedExecutiveText,
          sintesePessoal: personalEditorialReport.executiveSummary,
          sinteseProfissional: fullEditorialReport.profissional.executiveSummary,
          pontosFortesPessoais: personalEditorialReport.supportPillars.map((s) => `${s.name} (${s.formattedIndex}/100)`),
          pontosFortesProfissionais: fullEditorialReport.profissional.supportPillars.map((s) => `${s.name} (${s.formattedIndex}/100)`),
          plano30Dias: `${personalEditorialReport.plan30} | ${fullEditorialReport.profissional.plan30}`,
          personalScores,
          professionalScores,
        },
      });
    }
  };

  const handleReset = () => {
    setData(initialEvaluationState);
    setPhase(0);
    setActivePresetId(null);
    setLeadSaved(false);
    localStorage.removeItem(STORAGE_KEY);
    window.scrollTo({ top: 0, behavior: "smooth" });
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
        pessoal: {
          indiceGeral: personalEditorialReport.overallIndex,
          indiceFormatado: personalEditorialReport.formattedOverallIndex,
          diagnostico: personalEditorialReport.executiveHeadline,
          narrativa: personalEditorialReport.executiveSummary,
          pontosDeApoio: personalEditorialReport.supportPillars.map((s) => s.name),
          alavancasPrioritarias: personalEditorialReport.priorityAreas.map((f) => f.name),
          plano30_60_90: [
            personalEditorialReport.plan30,
            personalEditorialReport.plan60,
            personalEditorialReport.plan90,
          ],
        },
        profissional: {
          indiceGeral: fullEditorialReport.profissional.overallIndex,
          indiceFormatado: fullEditorialReport.profissional.formattedOverallIndex,
          diagnostico: fullEditorialReport.profissional.executiveHeadline,
          narrativa: fullEditorialReport.profissional.executiveSummary,
          pontosDeApoio: fullEditorialReport.profissional.supportPillars.map((s) => s.name),
          alavancasPrioritarias: fullEditorialReport.profissional.priorityAreas.map((f) => f.name),
          plano30_60_90: [
            fullEditorialReport.profissional.plan30,
            fullEditorialReport.profissional.plan60,
            fullEditorialReport.profissional.plan90,
          ],
        },
        cruzamentosPessoalLideranca: fullEditorialReport.crossings,
        planoIntegradoUnico: fullEditorialReport.integratedPlan,
      },
      focosIdentificados: {
        pessoal: personalEditorialReport.priorityAreas.map((f) => f.name),
        profissional: fullEditorialReport.profissional.priorityAreas.map((f) => f.name),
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
  const whatsAppMessage = `Olá! Concluí a avaliação do MÉTODO ID360 (${data.participant || "Participante"}). Minhas áreas de reflexão pessoal foram: ${personalFocus.map((f) => f.name).join(" e ")}. No profissional foram: ${professionalFocus.map((f) => f.name).join(" e ")}. Gostaria de agendar uma devolutiva / conversa sobre os resultados.`;
  const whatsAppUrl = destinationNumber
    ? `https://wa.me/${destinationNumber}?text=${encodeURIComponent(whatsAppMessage)}`
    : `https://wa.me/?text=${encodeURIComponent(whatsAppMessage)}`;

  const renderReviewPresetsPanel = () => (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={handleImportJsonFile}
      />
      {showReviewPanel && (
        <div className="no-print max-w-[1160px] mx-auto mt-3 mb-4 px-4">
          <div className="bg-white border-2 border-[#1a293f] rounded-2xl p-5 shadow-md">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-4 border-b border-[#dce1e7]">
              <div>
                <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-[#896f3d]">
                  AMBIENTE DE REVISÃO EDITORIAL & IMPORTAÇÃO JSON · MÉTODO ID360
                </span>
                <h3 className="text-base md:text-lg font-extrabold text-[#1a293f]">
                  Prévias Interativas dos Relatórios e Casos de Validação
                </h3>
                <p className="text-xs text-[#404751]">
                  Selecione qualquer um dos cenários abaixo para revisar imediatamente os relatórios Pessoal, Profissional Compartilhável, Devolutiva Integrada e Exportação em PDF, ou importe um arquivo JSON anterior.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold bg-[#f4f6f8] text-[#1a293f] border border-[#cbd2db] hover:bg-[#e8ecf2] cursor-pointer flex items-center gap-1.5"
                >
                  <Upload size={14} /> Importar JSON Existente
                </button>
                <button
                  type="button"
                  onClick={() => setShowReviewPanel(false)}
                  className="px-3 py-2 rounded-xl text-xs font-semibold text-[#404751] hover:text-[#1a293f] cursor-pointer"
                >
                  Fechar
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {ID360_REVIEW_PRESETS.map((preset) => {
                const isCurrent = activePresetId === preset.id;
                return (
                  <div
                    key={preset.id}
                    className={`rounded-xl p-4 border flex flex-col justify-between transition ${
                      isCurrent
                        ? "bg-[#faf7f0] border-[#896f3d]"
                        : "bg-[#f8f9fb] border-[#dce1e7] hover:border-[#896f3d]"
                    }`}
                  >
                    <div>
                      <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-[#1a293f] text-white mb-2">
                        {preset.badge}
                      </span>
                      <h4 className="text-sm font-bold text-[#1a293f] mb-1">
                        {preset.title}
                      </h4>
                      <div className="text-xs font-semibold text-[#896f3d] mb-2">
                        {preset.subtitle}
                      </div>
                      <p className="text-xs text-[#404751] leading-relaxed mb-4">
                        {preset.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleApplyReviewPreset(preset)}
                      className="w-full py-2 px-3 rounded-lg text-xs font-bold bg-[#1a293f] text-white hover:bg-[#121d2d] cursor-pointer transition"
                    >
                      Abrir Prévia deste Relatório →
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );

  // ==========================================
  // PHASE 0: WELCOME & CONSENT
  // ==========================================
  if (phase === 0) {
    return (
      <main className="app-shell landing-shell">
        <div className="ambient ambient-one" />
        <div className="ambient ambient-two" />

        <header className="topbar">
          <Logo />
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setShowReviewPanel((v) => !v)}
              className="text-btn flex items-center gap-1.5 font-semibold"
            >
              <Eye size={14} className="text-[#d6be8a]" /> Prévias de Relatórios
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="text-btn flex items-center gap-1.5"
            >
              <FileJson size={14} className="text-[#d6be8a]" /> Importar JSON
            </button>
            <Link href="/interno" className="text-btn">
              <Lock size={14} className="mr-1 inline text-[#d6be8a]" /> Painel Interno
            </Link>
          </div>
        </header>

        {renderReviewPresetsPanel()}

        <section className="landing-grid">
          {/* Coluna Esquerda: Apresentação e Estrutura do Método */}
          <div className="landing-copy">
            <div className="eyebrow">
              <span className="eyebrow-dot" /> Identidade · Desenvolvimento · Visão 360°
            </div>
            <h1>
              Descubra seus pontos de apoio e <em>alavancas de liderança.</em>
            </h1>
            <p className="lead-copy">
              Uma jornada estruturada em duas etapas sequenciais: 64 afirmações pessoais e 64 afirmações profissionais. Receba sua devolutiva pessoal ao concluir a primeira etapa e, ao concluir a segunda, a devolutiva profissional e a leitura integrada pessoal × liderança.
            </p>

            {/* Card de resumo da arquitetura ID360 */}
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
                  <strong className="text-[#1a293f] block mb-1">
                    8 dimensões pessoais
                  </strong>
                  <p className="text-[#404751] text-[11px] leading-relaxed m-0">
                    Roda de Desenvolvimento Pessoal, citações de itens, divergências internas e plano de 30/60/90 dias.
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-[#f8f9fb] border border-[#dce1e7]">
                  <span className="font-mono text-[11px] font-extrabold text-[#896f3d] block mb-1">
                    02 · PROFISSIONAL
                  </span>
                  <strong className="text-[#1a293f] block mb-1">
                    8 dimensões de liderança
                  </strong>
                  <p className="text-[#404751] text-[11px] leading-relaxed m-0">
                    Roda de Liderança, situações reais de gestão, exemplos de frases/condutas e modo compartilhável.
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-[#f8f9fb] border border-[#dce1e7]">
                  <span className="font-mono text-[11px] font-extrabold text-[#896f3d] block mb-1">
                    03 · LEITURA INTEGRADA
                  </span>
                  <strong className="text-[#1a293f] block mb-1">
                    Pessoal × Liderança
                  </strong>
                  <p className="text-[#404751] text-[11px] leading-relaxed m-0">
                    Rodas lado a lado, matriz cruzada de 6 colunas e plano único integrado de 30, 60 e 90 dias.
                  </p>
                </div>
              </div>
            </div>

            <div className="trust-row">
              <span>
                <CheckCircle2 size={15} /> 64 itens pessoais + 64 profissionais
              </span>
              <span>
                <CheckCircle2 size={15} /> Escala balanceada com itens invertidos
              </span>
              <span>
                <CheckCircle2 size={15} /> Exportação PDF individual e integrada
              </span>
            </div>
          </div>

          {/* Coluna Direita: Card de Identificação e Início */}
          <div className="w-full">
            <div className="dimension-card !mb-0 !p-6 sm:!p-7 shadow-md border-[#cbd2db]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#896f3d] font-bold">
                  IDENTIFICAÇÃO DO PARTICIPANTE
                </span>
                <span className="text-[11px] font-semibold text-[#404751]">
                  Etapa 1 & 2
                </span>
              </div>
              <h2 className="text-xl font-extrabold mb-1.5 text-[#1a293f]">
                Iniciar Avaliação ID360
              </h2>
              <p className="text-xs text-[#404751] leading-relaxed mb-4">
                Considere o seu momento real nos últimos 90 dias ao responder cada afirmação.
              </p>

              <div className="notice-box mb-5 !p-3.5 !text-xs">
                <strong className="text-[#1a293f]">Orientações para resposta:</strong> Responda com sinceridade de acordo com sua vivência real. Todos os índices, pontos de apoio, alavancas e planos de 30/60/90 dias são calculados fielmente a partir das suas respostas em cada pergunta.
              </div>

              <div className="space-y-3.5">
                <label className="field-label">
                  <span>Nome completo <b>*</b></span>
                  <input
                    type="text"
                    value={data.participant}
                    onChange={(e) => setData({ ...data, participant: e.target.value })}
                    placeholder="Informe seu nome para emissão dos relatórios"
                    maxLength={80}
                  />
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="field-label">
                    <span>E-mail (opcional)</span>
                    <input
                      type="email"
                      value={data.email}
                      onChange={(e) => setData({ ...data, email: e.target.value })}
                      placeholder="seu@email.com"
                    />
                  </label>
                  <label className="field-label">
                    <span>WhatsApp (opcional)</span>
                    <input
                      type="tel"
                      value={data.whatsapp}
                      onChange={(e) => setData({ ...data, whatsapp: e.target.value })}
                      placeholder="(00) 00000-0000"
                    />
                  </label>
                </div>

                <label className="flex items-start gap-3 cursor-pointer text-xs text-[#404751] pt-1.5 select-none">
                  <input
                    type="checkbox"
                    checked={data.consent}
                    onChange={(e) => setData({ ...data, consent: e.target.checked })}
                    className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#cbd2db] accent-[#1a293f]"
                  />
                  <span className="leading-relaxed">
                    Confirmo que responderei com base na minha vivência real e autorizo o processamento das minhas respostas para geração dos relatórios Pessoal e Profissional.
                  </span>
                </label>
              </div>

              <div className="mt-6 space-y-2.5">
                <button
                  className="primary-btn large w-full"
                  onClick={handleStart}
                  disabled={!data.consent || !data.participant.trim()}
                >
                  <span>Começar avaliação pessoal (Etapa 1 de 2)</span>
                  <ArrowRight size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => setShowReviewPanel((v) => !v)}
                  className="w-full py-2.5 px-4 rounded-xl text-xs font-bold border border-[#e2d5be] bg-[#faf7f0] text-[#1a293f] hover:bg-[#f3ecd9] cursor-pointer transition flex items-center justify-center gap-2"
                >
                  <Eye size={14} className="text-[#896f3d]" /> Revisar Prévias dos Novos Relatórios ID360 (3 Casos)
                </button>
              </div>
            </div>
          </div>
        </section>

        <footer className="landing-footer">
          <span>MÉTODO ID360 · Diagnóstico de Autoconhecimento e Liderança 360°</span>
          <span>Relatórios calculados integralmente conforme as respostas</span>
        </footer>
      </main>
    );
  }

  // ==========================================
  // PHASE 1: PESSOAL & PHASE 2: PROFISSIONAL
  // ==========================================
  if (phase === 1 || phase === 2) {
    const category = phase === 1 ? "pessoal" : "profissional";
    const title = phase === 1 ? "ID360 Pessoal" : "ID360 Profissional";
    const answerCount = phase === 1 ? personalAnswerCount : professionalAnswerCount;
    const progressPercent = Math.round((answerCount / 64) * 100);
    const dimensions = BANK[category];

    return (
      <main className="app-shell flow-shell">
        <div className="ambient ambient-one" />
        <div className="ambient ambient-two" />

        <header className="topbar flow-topbar">
          <Logo />
          <div className="flow-meta">
            <span className="text-xs text-slate-200">
              Participante: <b className="text-white">{data.participant || "Participante"}</b>
            </span>
            <button
              aria-label="Reiniciar"
              className="close-btn"
              onClick={handleReset}
              title="Reiniciar avaliação"
            >
              <RotateCcw size={16} />
            </button>
          </div>
        </header>

        <section className="flow-wrap max-w-4xl">
          {/* Header Progress */}
          <div className="progress-head">
            <div>
              <span className="section-kicker">Etapa {phase} de 2</span>
              <strong>{title}</strong>
              <small className="block mt-1">
                {answerCount}/64 afirmações respondidas
              </small>
            </div>
            <span className="progress-percent">{progressPercent}%</span>
          </div>

          <div className="progress-track mb-6">
            <span style={{ width: `${progressPercent}%` }} />
          </div>

          {/* Quick scale helper box */}
          <div className="notice-box cyan mb-8">
            <strong className="block text-[#1a293f] mb-1 font-bold">Escala de Resposta:</strong>
            <span className="text-xs text-[#404751]">
              <b>1</b> = Discordo totalmente · <b>2</b> = Discordo · <b>3</b> = Neutro / Às vezes · <b>4</b> = Concordo · <b>5</b> = Concordo totalmente
            </span>
          </div>

          {/* Dimensions and Items */}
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
                      <span className="text-[#896f3d] font-mono text-sm font-bold">0{di + 1}</span>
                      <span>{dim.name}</span>
                    </div>
                    <span className={`dimension-badge ${isDimComplete ? "complete" : ""}`}>
                      {isDimComplete ? <Check size={12} className="inline mr-1" /> : null}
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
                            <span className="text-[#896f3d] font-mono text-xs mr-2 font-bold">{questionNumber}.</span>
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

          {/* Reflection TextArea */}
          <div className="dimension-card mt-8">
            <h3 className="text-base font-bold text-[#1a293f] mb-2 flex items-center gap-2">
              <Lightbulb size={18} className="text-[#896f3d]" />
              Contexto e Reflexão (opcional)
            </h3>
            <p className="text-xs text-[#404751] mb-3">
              Qual situação recente você gostaria de trabalhar no seu desenvolvimento {category === "pessoal" ? "pessoal" : "profissional e liderança"}?
            </p>
            <textarea
              className="w-full bg-white border border-[#cbd2db] rounded-xl p-3 text-sm text-[#1a293f] focus:outline-none focus:border-[#896f3d]"
              rows={3}
              value={data.reflections[category]}
              onChange={(e) => handleReflection(category, e.target.value)}
              placeholder="Descreva brevemente um contexto recente onde sentiu maior desafio..."
            />
          </div>

          {/* Actions */}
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

            <div className="flex items-center gap-3">
              <button
                type="button"
                className="secondary-btn"
                onClick={handleExportJSON}
              >
                <Download size={15} /> Exportar JSON
              </button>

              <button
                type="button"
                className="primary-btn"
                disabled={answerCount < 64}
                onClick={handleNextPhase}
              >
                {phase === 1 ? (
                  <>
                    <span>Concluir Etapa 1 e Ver Devolutiva Pessoal ({answerCount}/64)</span>
                    <ArrowRight size={17} />
                  </>
                ) : (
                  <>
                    <span>Concluir Etapa 2 e Gerar Devolutiva 360° ({answerCount}/64)</span>
                    <Sparkles size={17} />
                  </>
                )}
              </button>
            </div>
          </div>
        </section>
      </main>
    );
  }

  // ==========================================
  // PHASE 1.5: PESSOAL STAGE REPORT (AFTER 64 ITEMS)
  // ==========================================
  if (phase === 1.5) {
    const currentDate = new Date().toLocaleDateString("pt-BR");

    return (
      <main className="app-shell result-shell">
        <div className="ambient ambient-one" />
        <div className="ambient ambient-two" />

        <header className="topbar result-topbar no-print">
          <Logo />
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setShowReviewPanel((v) => !v)}
              className="text-btn flex items-center gap-1.5 font-semibold"
            >
              <Eye size={14} className="text-[#d6be8a]" /> Prévias de Revisão
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="text-btn flex items-center gap-1.5"
            >
              <FileJson size={14} className="text-[#d6be8a]" /> Importar JSON
            </button>
            <button
              type="button"
              className="text-btn"
              onClick={handleReset}
              title="Reiniciar avaliação"
            >
              <RotateCcw size={15} /> Reiniciar
            </button>
          </div>
        </header>

        {renderReviewPresetsPanel()}

        <section className="result-wrap max-w-5xl">
          <ID360EditorialReports
            mode="stage1_only"
            participantName={data.participant || "Participante"}
            participantEmail={data.email}
            participantWhatsapp={data.whatsapp}
            dateStr={currentDate}
            personalReport={personalEditorialReport}
            onContinueToProfessional={handleNextPhase}
            onExportJSON={handleExportJSON}
            onRestart={handleReset}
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
  // PHASE 3: FULL 360 REPORTS (PERSONAL + PROFESSIONAL + INTEGRATED)
  // ==========================================
  const currentDate = new Date().toLocaleDateString("pt-BR");

  return (
    <main className="app-shell result-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />

      {/* Header Actions */}
      <header className="topbar result-topbar no-print">
        <Logo />
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => setShowReviewPanel((v) => !v)}
            className="text-btn flex items-center gap-1.5 font-semibold"
          >
            <Eye size={14} className="text-[#d6be8a]" /> Prévias de Revisão
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="text-btn flex items-center gap-1.5"
          >
            <FileJson size={14} className="text-[#d6be8a]" /> Importar JSON
          </button>
          {destinationNumber ? (
            <a
              href={whatsAppUrl}
              target="_blank"
              rel="noreferrer"
              className="text-btn flex items-center gap-1"
            >
              <MessageCircle size={14} className="text-[#d6be8a]" /> WhatsApp
            </a>
          ) : null}
          <Link href="/interno" className="text-btn">
            <Lock size={14} className="mr-1 inline text-[#d6be8a]" /> Painel Interno
          </Link>
          <button className="text-btn" onClick={handleReset}>
            <RotateCcw size={15} /> Reiniciar
          </button>
        </div>
      </header>

      {renderReviewPresetsPanel()}

      <section className="result-wrap max-w-5xl">
        <ID360EditorialReports
          mode="full_360"
          participantName={data.participant || "Participante"}
          participantEmail={data.email}
          participantWhatsapp={data.whatsapp}
          dateStr={currentDate}
          personalReport={personalEditorialReport}
          fullReport={fullEditorialReport}
          onExportJSON={handleExportJSON}
          onRestart={handleReset}
        />

        {/* Footer print note */}
        <footer className="landing-footer result-footer no-print mt-8">
          <span>MÉTODO ID360 · Identidade · Desenvolvimento · Visão 360°</span>
          <button className="subtle-btn" onClick={handleReset}>
            Iniciar nova avaliação <RotateCcw size={13} className="ml-1 inline" />
          </button>
        </footer>
      </section>
    </main>
  );
}

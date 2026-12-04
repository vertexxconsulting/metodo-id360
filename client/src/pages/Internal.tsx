import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ChevronDown, Database, MessageCircle, RefreshCw, Save, ShieldCheck, Sparkles, Users, X } from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Logo } from "./Home";
import { analyzeFull360 } from "@/data/id360Analysis";

type JsonRecord = Record<string, unknown>;

function parseJson(value: string): JsonRecord {
  try {
    return JSON.parse(value) as JsonRecord;
  } catch {
    return {};
  }
}

function printable(value: unknown) {
  if (value === null || value === undefined) return "Não informado";
  if (typeof value === "boolean") return value ? "Sim" : "Não";
  if (Array.isArray(value)) {
    if (value.length === 0) return "Nenhum";
    if (typeof value[0] === "object") {
      return value.map((v) => (v?.name ? `${v.name} (${v.index ?? v.mean ?? ""})` : JSON.stringify(v))).join(", ");
    }
    return value.join(", ");
  }
  if (typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>);
    if (entries.length === 64) {
      return `${entries.length} afirmações respondidas`;
    }
    return entries.map(([k, v]) => `${k}: ${String(v)}`).join(" | ");
  }
  return String(value);
}

function DetailGroup({ title, entries }: { title: string; entries: Array<[string, unknown]> }) {
  return (
    <section className="detail-group">
      <h3>{title}</h3>
      <div className="detail-list">
        {entries.map(([key, value]) => (
          <div className="detail-row" key={key}>
            <span>{key}</span>
            <strong>{printable(value)}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function Internal() {
  const [, setLocation] = useLocation();
  const { user, loading, logout } = useAuth();
  const settings = trpc.settings.get.useQuery(undefined, { enabled: Boolean(user?.role === "admin") });
  const leads = trpc.leads.list.useQuery(undefined, { enabled: Boolean(user?.role === "admin") });
  const updateWhatsapp = trpc.settings.updateWhatsapp.useMutation({
    onSuccess: async () => {
      await settings.refetch();
      toast.success("WhatsApp de destino atualizado.");
    },
    onError: () => toast.error("Não foi possível salvar o número."),
  });
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [selectedLeadId, setSelectedLeadId] = useState<number | null>(null);

  useEffect(() => {
    if (settings.data?.whatsappNumber !== undefined) setWhatsappNumber(settings.data.whatsappNumber);
  }, [settings.data?.whatsappNumber]);

  const selectedLead = useMemo(() => leads.data?.find((lead) => lead.id === selectedLeadId), [leads.data, selectedLeadId]);

  if (loading) {
    return <main className="app-shell internal-shell"><div className="internal-state"><RefreshCw className="spin" size={22} /><span>Carregando acesso seguro...</span></div></main>;
  }

  return (
    <main className="app-shell internal-shell">
      <div className="ambient ambient-one" /><div className="ambient ambient-two" />
      <header className="topbar internal-topbar"><Logo /><div className="internal-user flex items-center gap-3 text-xs text-slate-200"><span className="inline-flex items-center gap-1.5"><ShieldCheck size={14} /> Área administrativa</span><button className="text-btn" onClick={() => logout()}>Sair</button></div></header>
      <section className="internal-wrap">
        <div className="internal-heading"><div><div className="eyebrow"><span className="eyebrow-dot success" /> Sistema interno</div><h1>Ajustes e <em>leads.</em></h1><p>Configure o destino do atendimento e acompanhe tudo o que cada pessoa respondeu no diagnóstico.</p></div><button className="secondary-btn" onClick={() => setLocation("/")}><ArrowLeft size={15} /> Ver diagnóstico público</button></div>
        <div className="internal-stats"><div className="internal-stat"><Database size={17} /><span>Leads salvos</span><strong>{leads.data?.length ?? 0}</strong></div><div className="internal-stat"><MessageCircle size={17} /><span>WhatsApp configurado</span><strong>{settings.data?.whatsappNumber ? "Sim" : "Pendente"}</strong></div><div className="internal-stat"><Users size={17} /><span>Acesso atual</span><strong>Administrador</strong></div></div>
        <div className="settings-card card-surface"><div className="settings-copy"><div className="icon-tile cyan"><MessageCircle size={19} /></div><div><span className="section-kicker">Configuração de atendimento</span><h2>WhatsApp que recebe os diagnósticos</h2><p>Use o DDI e o DDD, somente números. Ex.: <b>5541999999999</b>. O botão do resultado será direcionado para este número.</p></div></div><div className="settings-form"><input aria-label="Número de WhatsApp de destino" value={whatsappNumber} onChange={(event) => setWhatsappNumber(event.target.value)} placeholder="5541999999999" /><button className="primary-btn" disabled={updateWhatsapp.isPending} onClick={() => updateWhatsapp.mutate({ whatsappNumber })}>{updateWhatsapp.isPending ? <RefreshCw className="spin" size={16} /> : <Save size={16} />} {updateWhatsapp.isPending ? "Salvando" : "Salvar número"}</button></div></div>
        <div className="leads-heading"><div><span className="section-kicker"><Database size={15} /> Base interna</span><h2>Diagnósticos recebidos</h2></div><button className="subtle-btn" onClick={() => leads.refetch()}><RefreshCw size={14} /> Atualizar lista</button></div>
        {leads.isLoading && <div className="empty-panel"><RefreshCw className="spin" size={19} /> Carregando leads...</div>}
        {!leads.isLoading && !leads.data?.length && <div className="empty-panel"><Database size={21} /><div><b>Ainda não há diagnósticos salvos.</b><p>Quando alguém concluir o fluxo público, o lead aparecerá aqui.</p></div></div>}
        {!!leads.data?.length && (
          <div className="leads-list">
            {leads.data.map((lead) => {
              const isSelected = selectedLeadId === lead.id;
              const parsedAnswers = parseJson(lead.answersJson);
              const parsedDiagnosis = parseJson(lead.diagnosisJson);
              const pessoalAnswers = parsedAnswers.pessoalAnswers as Record<string, number> | undefined;
              const profissionalAnswers = parsedAnswers.profissionalAnswers as Record<string, number> | undefined;
              const computedAnalysis =
                isSelected && pessoalAnswers && profissionalAnswers
                  ? analyzeFull360(pessoalAnswers, profissionalAnswers)
                  : null;

              return (
                <article className={`lead-card ${isSelected ? "expanded" : ""}`} key={lead.id}>
                  <button className="lead-summary" onClick={() => setSelectedLeadId(isSelected ? null : lead.id)}>
                    <div className="lead-avatar">{lead.name.slice(0, 1).toUpperCase()}</div>
                    <div className="lead-main">
                      <strong>{lead.name}</strong>
                      <span>{lead.company}{lead.segment ? ` · ${lead.segment}` : ""}</span>
                    </div>
                    <div className="lead-tags">
                      <span className={`lead-tag ${lead.temperature?.toLowerCase()}`}>{lead.temperature || "Sem temperatura"}</span>
                      <span className="lead-tag">{lead.maturity ?? 0}% maturidade</span>
                    </div>
                    <div className="lead-date">{new Date(lead.createdAt).toLocaleString("pt-BR")}</div>
                    <ChevronDown className={`lead-chevron ${isSelected ? "open" : ""}`} size={17} />
                  </button>
                  {isSelected && (
                    <div className="lead-detail">
                      <div className="lead-detail-head">
                        <div>
                          <span className="section-kicker">Registro completo #{lead.id}</span>
                          <h2>{lead.name} · {lead.company}</h2>
                        </div>
                        <button aria-label="Fechar detalhes" className="close-btn" onClick={() => setSelectedLeadId(null)}>
                          <X size={17} />
                        </button>
                      </div>
                      <div className="lead-detail-meta">
                        <span>WhatsApp: <b>{lead.whatsapp}</b></span>
                        <span>E-mail: <b>{lead.email || "Não informado"}</b></span>
                        <span>Prioridade: <b>{lead.priority || "Não informada"}</b></span>
                        <span>Recomendação: <b>{lead.recommendation || "Não informada"}</b></span>
                      </div>

                      {computedAnalysis && (
                        <div className="p-4 rounded-xl bg-white border border-[#cbd2db] mb-5 text-xs space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <strong className="text-[#1a293f] flex items-center gap-1.5 text-sm">
                              <Sparkles size={15} className="text-[#896f3d]" />
                              Análise Gerada Conforme as Respostas ({computedAnalysis.globalIndex.toFixed(1)}/100)
                            </strong>
                            <span className="px-2.5 py-0.5 rounded bg-[#faf7f0] text-[#896f3d] border border-[#e2d5be] font-bold">
                              {computedAnalysis.globalBandLabel}
                            </span>
                          </div>
                          <p className="text-[#1a293f] font-semibold">{computedAnalysis.crossBalanceHeadline}</p>
                          <p className="text-[#404751] leading-relaxed">{computedAnalysis.crossBalanceNarrative}</p>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                            <div className="p-3 rounded-lg bg-[#f8f9fb] border border-[#dce1e7]">
                              <strong className="text-[#1a293f] block mb-1">
                                Pessoal ({computedAnalysis.pessoal.overallIndex.toFixed(1)}/100)
                              </strong>
                              <p className="text-[#404751] leading-relaxed">{computedAnalysis.pessoal.narrative}</p>
                            </div>
                            <div className="p-3 rounded-lg bg-[#f8f9fb] border border-[#dce1e7]">
                              <strong className="text-[#1a293f] block mb-1">
                                Profissional ({computedAnalysis.profissional.overallIndex.toFixed(1)}/100)
                              </strong>
                              <p className="text-[#404751] leading-relaxed">{computedAnalysis.profissional.narrative}</p>
                            </div>
                          </div>
                        </div>
                      )}

                      <div className="detail-grid">
                        <DetailGroup
                          title="Perfil e diagnóstico"
                          entries={Object.entries({
                            Nome: lead.name,
                            Empresa: lead.company,
                            Segmento: lead.segment,
                            Cargo: lead.role,
                            Objetivo: lead.objective,
                            Desafio: lead.challenge,
                            Maturidade: `${lead.maturity ?? 0}% — ${lead.level ?? ""}`,
                            Temperatura: lead.temperature,
                            Prioridade: lead.priority,
                          })}
                        />
                        <DetailGroup
                          title="Todas as respostas"
                          entries={Object.entries(parsedAnswers).map(([key, value]) => [key, value])}
                        />
                        <DetailGroup
                          title="Leitura gerada"
                          entries={Object.entries(parsedDiagnosis).map(([key, value]) => [key, value])}
                        />
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
      <footer className="landing-footer internal-footer"><span>Diagnóstico 360 · sistema interno</span><span>Dados armazenados com segurança no banco do projeto</span></footer>
    </main>
  );
}

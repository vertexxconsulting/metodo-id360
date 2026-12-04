import {
  BarChart3,
  CheckCircle2,
  Compass,
  Lightbulb,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  CategoryAnalysis,
  CrossConnectionInsight,
  Full360Analysis,
} from "@/data/id360Analysis";
import { BandBadge, ReportDimensionItem } from "./DimensionAnalysisCard";

export function Integrated360Banner({ analysis }: { analysis: Full360Analysis }) {
  return (
    <section
      className="id360-report-card mt-8 border-2 border-[#cbd2db]"
      aria-label="Síntese Integrada 360 graus"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#dce1e7] pb-4 mb-5">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-[#896f3d] font-bold block mb-1">
            SÍNTESE INTEGRADA 360° · CONFORME SUAS 128 RESPOSTAS
          </span>
          <h2 className="text-xl font-extrabold text-[#1a293f]">
            {analysis.crossBalanceHeadline}
          </h2>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className="block text-[10px] uppercase tracking-wider text-[#404751] font-bold">
              Índice Global 360°
            </span>
            <span className="font-mono text-2xl font-extrabold text-[#1a293f]">
              {analysis.globalIndex.toFixed(1)}/100
            </span>
          </div>
          <BandBadge
            band={
              analysis.globalIndex >= 75
                ? "ponto_forte"
                : analysis.globalIndex >= 55
                  ? "equilibrio"
                  : analysis.globalIndex >= 35
                    ? "em_desenvolvimento"
                    : "atencao_prioritaria"
            }
            label={analysis.globalBandLabel}
          />
        </div>
      </div>

      <p className="text-sm text-[#1a293f] leading-relaxed mb-5">
        {analysis.crossBalanceNarrative}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 rounded-xl bg-[#f8f9fb] border border-[#dce1e7]">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-[#896f3d]">
              Esfera Pessoal
            </span>
            <span className="font-mono text-sm font-extrabold text-[#1a293f]">
              {analysis.pessoal.overallIndex.toFixed(1)}/100
            </span>
          </div>
          <p className="text-xs text-[#404751] leading-relaxed">
            <strong>Apoio principal:</strong> {analysis.pessoal.strengths[0].name} (
            {analysis.pessoal.strengths[0].index.toFixed(1)}) ·{" "}
            <strong>Foco:</strong> {analysis.pessoal.focusAreas[0].name} (
            {analysis.pessoal.focusAreas[0].index.toFixed(1)})
          </p>
        </div>

        <div className="p-4 rounded-xl bg-[#f8f9fb] border border-[#dce1e7]">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-[#896f3d]">
              Esfera Profissional & Liderança
            </span>
            <span className="font-mono text-sm font-extrabold text-[#1a293f]">
              {analysis.profissional.overallIndex.toFixed(1)}/100
            </span>
          </div>
          <p className="text-xs text-[#404751] leading-relaxed">
            <strong>Apoio principal:</strong>{" "}
            {analysis.profissional.strengths[0].name} (
            {analysis.profissional.strengths[0].index.toFixed(1)}) ·{" "}
            <strong>Foco:</strong> {analysis.profissional.focusAreas[0].name} (
            {analysis.profissional.focusAreas[0].index.toFixed(1)})
          </p>
        </div>
      </div>
    </section>
  );
}

export function CategoryReportSection({
  analysis,
  participant,
  currentDate,
  reflection,
  crossConnections,
  pageBreak = false,
}: {
  analysis: CategoryAnalysis;
  participant: string;
  currentDate: string;
  reflection?: string;
  crossConnections?: CrossConnectionInsight[];
  pageBreak?: boolean;
}) {
  const isPessoal = analysis.category === "pessoal";

  return (
    <article
      className={`id360-report-card ${pageBreak ? "report-break" : ""} mt-8`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#dce1e7] pb-4 mb-6">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-[#896f3d] font-bold block mb-1">
            MÉTODO ID360 · RELATÓRIO{" "}
            {isPessoal ? "PESSOAL" : "PROFISSIONAL & LIDERANÇA"}
          </span>
          <h2 className="text-2xl font-extrabold text-[#1a293f]">
            {participant || "Participante"}
          </h2>
        </div>
        <div className="text-right text-xs text-[#404751]">
          <span>Gerado em {currentDate}</span>
          <span className="block text-[#5a6370] font-mono text-[10px]">
            MÉTODO ID360 · Diagnóstico Individual
          </span>
        </div>
      </div>

      {/* Personalized Synthesis Box */}
      <div className="p-5 rounded-xl bg-[#faf7f0] border border-[#e2d5be] mb-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <h3 className="text-base font-extrabold text-[#1a293f] flex items-center gap-2">
            <Sparkles size={17} className="text-[#896f3d]" />
            {analysis.headline}
          </h3>
          <BandBadge band={analysis.profileBand} label={analysis.profileLabel} />
        </div>
        <p className="text-xs text-[#1a293f] leading-relaxed mb-4">
          {analysis.narrative}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="p-3.5 rounded-lg bg-white border border-[#dce1e7]">
            <strong className="text-[#047857] flex items-center gap-1.5 mb-1.5 font-bold">
              <TrendingUp size={14} /> Seus Principais Pontos de Apoio
            </strong>
            <ul className="space-y-1 text-[#404751]">
              {analysis.strengths.map((s) => (
                <li key={s.name}>
                  <strong className="text-[#1a293f]">{s.name}</strong> (
                  {s.index.toFixed(1)}/100) — {s.bandLabel}
                </li>
              ))}
            </ul>
          </div>

          <div className="p-3.5 rounded-lg bg-white border border-[#dce1e7]">
            <strong className="text-[#896f3d] flex items-center gap-1.5 mb-1.5 font-bold">
              <Compass size={14} /> Alavancas Prioritárias Identificadas
            </strong>
            <ul className="space-y-1 text-[#404751]">
              {analysis.focusAreas.map((f) => (
                <li key={f.name}>
                  <strong className="text-[#1a293f]">{f.name}</strong> (
                  {f.index.toFixed(1)}/100) — {f.bandLabel}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Specific Behavior Signals from Answers */}
      {(analysis.topStrengthItems.length > 0 ||
        analysis.topFrictionItems.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8 text-xs">
          {analysis.topStrengthItems.length > 0 && (
            <div className="p-4 rounded-xl bg-white border border-[#dce1e7]">
              <h4 className="font-bold text-[#047857] mb-2 flex items-center gap-1.5">
                <CheckCircle2 size={15} /> Respostas de Maior Sustentação
              </h4>
              <ul className="space-y-2 text-[#404751]">
                {analysis.topStrengthItems.map((it) => (
                  <li key={it.id} className="leading-snug border-l-2 border-[#a7f3d0] pl-2.5">
                    {it.summary}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {analysis.topFrictionItems.length > 0 && (
            <div className="p-4 rounded-xl bg-white border border-[#dce1e7]">
              <h4 className="font-bold text-[#896f3d] mb-2 flex items-center gap-1.5">
                <Compass size={15} /> Respostas com Maior Atrito / Oportunidade
              </h4>
              <ul className="space-y-2 text-[#404751]">
                {analysis.topFrictionItems.map((it) => (
                  <li key={it.id} className="leading-snug border-l-2 border-[#e2d5be] pl-2.5">
                    {it.summary}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <div className="notice-box mb-6">
        <strong className="text-[#1a293f]">Nota metodológica:</strong>{" "}
        {isPessoal
          ? "Índices calculados (0–100) diretamente a partir das 64 respostas da etapa pessoal, considerando itens diretos e de polaridade invertida para mapear seus pontos de apoio e prioridades de desenvolvimento."
          : "Índices calculados (0–100) diretamente a partir das 64 respostas da etapa profissional, descrevendo padrões práticos percebidos na rotina de trabalho, gestão e liderança."}
      </div>

      {/* Descriptive Map with per-dimension analysis */}
      <div className="mb-8">
        <h3 className="text-lg font-bold text-[#1a293f] mb-4 flex items-center gap-2">
          <BarChart3 size={18} className="text-[#896f3d]" /> Mapa Descritivo{" "}
          {isPessoal ? "Pessoal" : "Profissional"} e Leitura por Dimensão (0 a 100)
        </h3>
        <div className="space-y-3.5">
          {analysis.dimensions.map((dim) => (
            <ReportDimensionItem
              key={dim.name}
              analysis={dim}
              isFocus={analysis.focusAreas.some((f) => f.name === dim.name)}
              isStrength={analysis.strengths.some((s) => s.name === dim.name)}
            />
          ))}
        </div>
      </div>

      {/* Suggested Themes & 30/60/90 Personalized Plan */}
      <div className="p-5 rounded-xl bg-[#f8f9fb] border border-[#dce1e7] mb-6">
        <h3 className="text-base font-bold text-[#1a293f] mb-2 flex items-center gap-2">
          <Lightbulb size={18} className="text-[#896f3d]" />
          {isPessoal
            ? "Temas Sugeridos para Reflexão Pessoal"
            : "Temas Sugeridos para Liderança e Equipe"}
        </h3>
        <p className="text-xs text-[#404751] leading-relaxed mb-4">
          Com base nas suas respostas, as maiores oportunidades de evolução estão em{" "}
          <strong className="text-[#1a293f] font-bold">
            {analysis.focusAreas.map((x) => `${x.name} (${x.index.toFixed(1)})`).join(" e ")}
          </strong>
          . Esses resultados refletem autorrelatos recentes e percepção de contexto; não estabelecem causas definitivas.
        </p>

        <h4 className="text-xs uppercase tracking-wider text-[#404751] font-bold mb-3">
          Plano Individual de{" "}
          {isPessoal ? "Desenvolvimento" : "Liderança"} (30 / 60 / 90 Dias)
        </h4>

        <div className="space-y-3 mb-4">
          {analysis.focusAreas.map((focusItem) => (
            <div
              key={focusItem.name}
              className="p-3.5 rounded-lg bg-white border border-[#dce1e7] text-xs"
            >
              <strong className="text-[#1a293f] block mb-1 font-bold">
                {focusItem.name} ({focusItem.index.toFixed(1)}/100):
              </strong>
              <p className="text-[#404751] leading-relaxed">{focusItem.advice}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-[#404751] pt-2 border-t border-[#dce1e7]">
          <div className="p-3 rounded bg-white border border-[#dce1e7]">
            <strong className="text-[#896f3d] block mb-1 font-bold">30 dias</strong>
            {analysis.plan30}
          </div>
          <div className="p-3 rounded bg-white border border-[#dce1e7]">
            <strong className="text-[#896f3d] block mb-1 font-bold">60 dias</strong>
            {analysis.plan60}
          </div>
          <div className="p-3 rounded bg-white border border-[#dce1e7]">
            <strong className="text-[#896f3d] block mb-1 font-bold">90 dias</strong>
            {analysis.plan90}
          </div>
        </div>

        {reflection ? (
          <div className="mt-4 pt-4 border-t border-[#dce1e7] text-xs">
            <span className="text-[#404751] block font-semibold mb-1">
              Situação relatada voluntariamente:
            </span>
            <p className="italic text-[#1a293f] bg-white p-3 rounded border border-[#dce1e7]">
              "{reflection}"
            </p>
          </div>
        ) : null}
      </div>

      {/* Cross-Connections Personal <-> Professional */}
      {crossConnections && crossConnections.length > 0 && (
        <div className="p-5 rounded-xl bg-[#f8f9fb] border border-[#dce1e7] mb-6">
          <h3 className="text-base font-bold text-[#1a293f] mb-2 flex items-center gap-2">
            <Users size={18} className="text-[#896f3d]" />
            Conexões ID360 · Hipóteses para Conversa
          </h3>
          <p className="text-xs text-[#404751] leading-relaxed">
            Padrões de liderança frequentemente dialogam com práticas pessoais de regulação, autonomia e limites:
          </p>

          <div className="space-y-3 mt-3">
            {crossConnections.map((conn) => (
              <div
                key={conn.professionalDim.name}
                className="hypotheses-box text-xs"
              >
                <p className="text-[#1a293f] leading-relaxed font-semibold">
                  {conn.hypothesis}
                </p>
                <p className="text-xs text-[#404751] mt-1.5 leading-relaxed">
                  {conn.combinedState}
                </p>
                <p className="text-[11px] text-[#5a6370] mt-1.5 leading-relaxed">
                  Essa associação é uma sugestão temática para reflexão, não uma relação causal demonstrada. Considere também recursos, processos e cultura da organização.
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Privacy note */}
      <div className="text-[11px] text-[#404751] leading-relaxed pt-2 border-t border-[#dce1e7]">
        <strong>Integridade dos dados:</strong>{" "}
        {isPessoal
          ? "Este relatório reflete fielmente as respostas registradas pelo participante nas 8 dimensões pessoais do Método ID360."
          : "Este relatório reflete fielmente as respostas registradas pelo participante nas 8 dimensões profissionais e de liderança do Método ID360."}
      </div>
    </article>
  );
}

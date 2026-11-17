import { CheckCircle2, Compass, Sparkles, TrendingUp, AlertCircle } from "lucide-react";
import { DimensionAnalysis, ScoreBand } from "@/data/id360Analysis";

export function BandBadge({ band, label }: { band: ScoreBand; label: string }) {
  const styles: Record<ScoreBand, string> = {
    ponto_forte: "bg-[#ecfdf5] text-[#047857] border-[#a7f3d0]",
    equilibrio: "bg-[#f6e7e9] text-[#712e3a] border-[#dfbfc5]",
    em_desenvolvimento: "bg-[#fff1d7] text-[#583d16] border-[#fed7aa]",
    atencao_prioritaria: "bg-[#fef2f2] text-[#991b1b] border-[#fecaca]",
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-bold border ${styles[band]}`}
    >
      {label}
    </span>
  );
}

export function InlineDimensionFeedback({
  analysis,
}: {
  analysis: DimensionAnalysis;
}) {
  if (!analysis.isComplete) return null;

  return (
    <div
      className="mt-6 p-4 rounded-xl bg-[#fbf5f6] border border-[#dfbfc5]"
      role="region"
      aria-label={`Análise imediata da dimensão ${analysis.name}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#712e3a]">
          <Sparkles size={14} className="text-[#8b3e4b]" />
          <span>Análise conforme suas 8 respostas</span>
        </div>
        <div className="flex items-center gap-2">
          <BandBadge band={analysis.band} label={analysis.bandLabel} />
          <span className="font-mono text-sm font-extrabold text-[#35191f]">
            {analysis.index.toFixed(1)}/100
          </span>
        </div>
      </div>

      <p className="text-xs text-[#29262a] leading-relaxed mb-2.5">
        {analysis.interpretation}
      </p>

      <p className="text-[11px] text-[#5c5359] leading-relaxed mb-3">
        <strong className="text-[#35191f]">Padrão observado:</strong>{" "}
        {analysis.patternNote}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-[11px]">
        {analysis.strongestItems[0] ? (
          <div className="p-2.5 rounded-lg bg-white border border-[#e8e0e1]">
            <span className="font-bold text-[#047857] flex items-center gap-1 mb-1">
              <CheckCircle2 size={12} /> O que mais sustentou seu índice
            </span>
            <p className="text-[#4e474c] leading-snug">
              {analysis.strongestItems[0].summary}
            </p>
          </div>
        ) : null}

        {analysis.frictionItems[0] ? (
          <div className="p-2.5 rounded-lg bg-white border border-[#e8e0e1]">
            <span className="font-bold text-[#b45309] flex items-center gap-1 mb-1">
              <Compass size={12} /> Principal ponto de atenção marcado
            </span>
            <p className="text-[#4e474c] leading-snug">
              {analysis.frictionItems[0].summary}
            </p>
          </div>
        ) : (
          <div className="p-2.5 rounded-lg bg-white border border-[#e8e0e1]">
            <span className="font-bold text-[#712e3a] flex items-center gap-1 mb-1">
              <TrendingUp size={12} /> Sugestão de manutenção
            </span>
            <p className="text-[#4e474c] leading-snug">{analysis.advice}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export function ReportDimensionItem({
  analysis,
  isFocus,
  isStrength,
}: {
  analysis: DimensionAnalysis;
  isFocus: boolean;
  isStrength: boolean;
}) {
  return (
    <div className="p-4 rounded-xl bg-[#faf6f7] border border-[#e8e0e1] break-inside-avoid">
      <div className="flex flex-wrap justify-between items-center gap-2 text-xs font-semibold">
        <span className="text-[#29262a] flex flex-wrap items-center gap-2 text-sm font-bold">
          {analysis.name}
          <BandBadge band={analysis.band} label={analysis.bandLabel} />
          {isFocus ? (
            <span className="px-2 py-0.5 rounded text-[10px] bg-[#fff1d7] text-[#583d16] border border-[#fed7aa] font-bold">
              Foco Prioritário
            </span>
          ) : null}
          {isStrength && !isFocus ? (
            <span className="px-2 py-0.5 rounded text-[10px] bg-white text-[#047857] border border-[#a7f3d0] font-bold">
              Ponto de Apoio
            </span>
          ) : null}
        </span>
        <div className="text-right">
          <span className="font-mono text-[#712e3a] text-sm font-extrabold">
            {analysis.index.toFixed(1)} / 100
          </span>
          <span className="block text-[10px] text-[#6b6369] font-mono">
            Média: {analysis.mean.toFixed(2)}/5.00
          </span>
        </div>
      </div>

      <div className="id360-bar-container">
        <div
          className={`id360-bar-fill ${isFocus ? "focus-bar" : ""}`}
          style={{ width: `${Math.max(4, analysis.index)}%` }}
        />
      </div>

      <div className="flex flex-wrap gap-3 mt-2.5 text-[11px] text-[#5c5359]">
        <span className="px-2 py-0.5 rounded bg-white border border-[#e8e0e1]">
          <strong className="text-[#35191f]">Práticas intencionais:</strong>{" "}
          {analysis.affirmativeMean.toFixed(1)}/5
        </span>
        <span className="px-2 py-0.5 rounded bg-white border border-[#e8e0e1]">
          <strong className="text-[#35191f]">Controle de reatividade:</strong>{" "}
          {analysis.reactiveMean.toFixed(1)}/5
        </span>
      </div>

      <p className="text-xs text-[#29262a] leading-relaxed mt-3">
        {analysis.interpretation}
      </p>

      <div className="mt-2.5 text-[11px] text-[#5c5359] space-y-1.5">
        <p className="leading-relaxed">
          <strong className="text-[#35191f]">Leitura das respostas:</strong>{" "}
          {analysis.patternNote}
        </p>

        {analysis.strongestItems.length > 0 && (
          <div className="leading-relaxed flex items-start gap-1.5 text-[#047857]">
            <CheckCircle2 size={12} className="shrink-0 mt-0.5" />
            <span>
              <strong>Sustentação nas respostas:</strong>{" "}
              {analysis.strongestItems.map((item) => item.summary).join(" · ")}
            </span>
          </div>
        )}

        {analysis.frictionItems.length > 0 && (
          <div className="leading-relaxed flex items-start gap-1.5 text-[#583d16]">
            <AlertCircle size={12} className="shrink-0 mt-0.5 text-[#b45309]" />
            <span>
              <strong>Pontos de atenção respondidos:</strong>{" "}
              {analysis.frictionItems.map((item) => item.summary).join(" · ")}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

import React from "react";
import {
  DimensionDetailedReport,
  formatPtBrNumber,
} from "@/data/id360ReportEngine";

interface ID360WheelChartProps {
  title: string;
  subtitle: string;
  category: "pessoal" | "profissional";
  overallFormattedIndex: string;
  overallBandLabel: string;
  dimensions: DimensionDetailedReport[];
  compact?: boolean;
  showTable?: boolean;
}

export function ID360WheelChart({
  title,
  subtitle,
  category,
  overallFormattedIndex,
  overallBandLabel,
  dimensions,
  compact = false,
  showTable = true,
}: ID360WheelChartProps) {
  const cx = 350;
  const cy = 235;
  const maxRadius = 124;
  const rings = [25, 50, 75, 100];

  const isPessoal = category === "pessoal";
  const primaryStroke = isPessoal ? "#1a293f" : "#404751";
  const primaryFill = isPessoal
    ? "rgba(26, 41, 63, 0.20)"
    : "rgba(137, 111, 61, 0.22)";
  const accentDot = "#896f3d";

  // 8 axes starting from top (-90 deg) clockwise
  const getCoordinates = (index: number, value0to100: number) => {
    const angleDeg = -90 + index * 45;
    const angleRad = (angleDeg * Math.PI) / 180;
    const r = (Math.max(4, Math.min(100, value0to100)) / 100) * maxRadius;
    return {
      x: cx + r * Math.cos(angleRad),
      y: cy + r * Math.sin(angleRad),
      angleDeg,
      angleRad,
    };
  };

  const polygonPoints = dimensions
    .map((d, i) => {
      const pt = getCoordinates(i, d.index);
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    })
    .join(" ");

  const getBandBadgeStyle = (band: DimensionDetailedReport["band"]) => {
    switch (band) {
      case "ponto_forte":
        return "bg-[#e8f4ee] text-[#1f5f3b] border-[#b7dfc9]";
      case "equilibrio":
        return "bg-[#eef1f5] text-[#1a293f] border-[#cbd2db]";
      case "em_desenvolvimento":
        return "bg-[#faf7f0] text-[#896f3d] border-[#e2d5be]";
      case "atencao_prioritaria":
        return "bg-[#fbe9eb] text-[#8c1d2e] border-[#eab8c0]";
    }
  };

  return (
    <div className="id360-wheel-card bg-white border border-[#dce1e7] rounded-2xl p-5 md:p-6 shadow-xs print:shadow-none print:border-[#cbd2db]">
      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 mb-4 border-b border-[#e6eaef]">
        <div>
          <span className="inline-block text-[11px] font-bold uppercase tracking-widest text-[#896f3d] bg-[#faf7f0] border border-[#e2d5be] px-2.5 py-0.5 rounded-md mb-1.5">
            {isPessoal ? "Escala ID360 · Etapa 1 (Pessoal)" : "Escala ID360 · Etapa 2 (Liderança)"}
          </span>
          <h4 className="text-lg md:text-xl font-bold text-[#1a293f] leading-tight">
            {title}
          </h4>
          <p className="text-xs md:text-sm text-[#404751] mt-0.5">{subtitle}</p>
        </div>
        <div className="text-right bg-[#f8f9fb] border border-[#dce1e7] rounded-xl px-3.5 py-2">
          <div className="text-[11px] uppercase tracking-wider text-[#404751] font-semibold">
            Índice Geral da Etapa
          </div>
          <div className="text-xl md:text-2xl font-extrabold text-[#1a293f]">
            {overallFormattedIndex}
            <span className="text-xs font-semibold text-[#896f3d]">/100</span>
          </div>
          <div className="text-[11px] font-medium text-[#404751]">
            {overallBandLabel}
          </div>
        </div>
      </div>

      {/* SVG 8-Axis Radar Wheel */}
      <div className="w-full overflow-x-auto">
        <svg
          viewBox="0 0 700 470"
          className={`w-full mx-auto select-none ${compact ? "max-w-[560px]" : "max-w-[640px]"}`}
          role="img"
          aria-label={`${title} — Gráfico de 8 eixos na escala de 0 a 100 do Método ID360`}
        >
          {/* Background concentric octagons */}
          {rings.map((ringVal) => {
            const pts = Array.from({ length: 8 }, (_, i) => {
              const pt = getCoordinates(i, ringVal);
              return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
            }).join(" ");
            return (
              <g key={ringVal}>
                <polygon
                  points={pts}
                  fill={ringVal === 100 ? "rgba(244, 246, 248, 0.55)" : "none"}
                  stroke={ringVal === 50 ? "#896f3d" : "#dce1e7"}
                  strokeOpacity={ringVal === 50 ? "0.55" : "1"}
                  strokeWidth={ringVal === 50 || ringVal === 100 ? "1.3" : "1"}
                  strokeDasharray={ringVal === 50 ? "4 3" : undefined}
                />
                <text
                  x={cx + 6}
                  y={cy - (ringVal / 100) * maxRadius + 11}
                  fontSize="10"
                  fontWeight="600"
                  fill="#404751"
                >
                  {ringVal}
                </text>
              </g>
            );
          })}

          {/* 8 Axis Spokes */}
          {dimensions.map((d, i) => {
            const outer = getCoordinates(i, 100);
            return (
              <line
                key={d.code}
                x1={cx}
                y1={cy}
                x2={outer.x}
                y2={outer.y}
                stroke="#cbd2db"
                strokeWidth="1.2"
              />
            );
          })}

          {/* Data Polygon */}
          <polygon
            points={polygonPoints}
            fill={primaryFill}
            stroke={primaryStroke}
            strokeWidth="2.8"
            strokeLinejoin="round"
          />

          {/* Data Vertices & Outer Labels */}
          {dimensions.map((d, i) => {
            const pt = getCoordinates(i, d.index);
            const labelRadius = maxRadius + 30;
            const angleDeg = -90 + i * 45;
            const angleRad = (angleDeg * Math.PI) / 180;
            const lx = cx + labelRadius * Math.cos(angleRad);
            const ly = cy + labelRadius * Math.sin(angleRad);

            let textAnchor: "middle" | "start" | "end" = "middle";
            if (Math.cos(angleRad) > 0.25) textAnchor = "start";
            else if (Math.cos(angleRad) < -0.25) textAnchor = "end";

            const dyOffset =
              Math.sin(angleRad) < -0.8
                ? -10
                : Math.sin(angleRad) > 0.8
                  ? 16
                  : 0;

            return (
              <g key={d.code}>
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r="5.5"
                  fill={accentDot}
                  stroke="#ffffff"
                  strokeWidth="2"
                />
                <text
                  x={lx}
                  y={ly + dyOffset - 6}
                  textAnchor={textAnchor}
                  fontSize="11"
                  fontWeight="700"
                  fill="#1a293f"
                >
                  {d.code} · {d.name}
                </text>
                <text
                  x={lx}
                  y={ly + dyOffset + 9}
                  textAnchor={textAnchor}
                  fontSize="11.5"
                  fontWeight="800"
                  fill="#896f3d"
                >
                  {d.formattedIndex}/100
                  {d.hasDivergence ? " ⚖" : ""}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Legend note */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#404751] mt-1 mb-4 px-1">
        <span>
          Escala descritiva do método: <strong className="text-[#1a293f]">0,0 a 100,0</strong> (conversão linear da média 1–5 após inversão dos itens reativos).
        </span>
        <span>
          <strong className="text-[#896f3d]">⚖</strong> Indica dimensão com respostas internas divergentes entre itens diretos e invertidos.
        </span>
      </div>

      {/* Accessible Companion Table for Mobile & PDF */}
      {showTable && (
        <div className="overflow-x-auto border border-[#dce1e7] rounded-xl">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#1a293f] text-white border-b border-[#1a293f]">
                <th className="py-2.5 px-2.5 font-bold">Eixo</th>
                <th className="py-2.5 px-2.5 font-bold">Dimensão</th>
                <th className="py-2.5 px-2.5 font-bold text-right">Média</th>
                <th className="py-2.5 px-2.5 font-bold text-right">Índice (0–100)</th>
                {!compact && (
                  <th className="py-2.5 px-2.5 font-bold text-right">Diretos / Invert.</th>
                )}
                <th className="py-2.5 px-2.5 font-bold">Faixa Descritiva</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e6eaef]">
              {dimensions.map((d) => (
                <tr key={d.code} className="hover:bg-[#f8f9fb]">
                  <td className="py-2 px-2.5 font-mono font-bold text-[#896f3d]">
                    {d.code}
                  </td>
                  <td className="py-2 px-2.5 font-semibold text-[#1a293f]">
                    {d.name}
                    {d.hasDivergence && (
                      <span
                        className="ml-1.5 inline-block text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#faf7f0] text-[#896f3d] border border-[#e2d5be]"
                        title="Dimensão com divergência interna entre afirmações"
                      >
                        Divergência interna
                      </span>
                    )}
                    {!d.isComplete && (
                      <span className="ml-1.5 inline-block text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#fbe9eb] text-[#8c1d2e]">
                        {d.answeredCount}/8 resp.
                      </span>
                    )}
                  </td>
                  <td className="py-2 px-2.5 text-right font-medium text-[#404751]">
                    {formatPtBrNumber(d.mean, 2)}
                  </td>
                  <td className="py-2 px-2.5 text-right font-extrabold text-[#1a293f]">
                    {d.formattedIndex}
                  </td>
                  {!compact && (
                    <td className="py-2 px-2.5 text-right text-xs text-[#404751]">
                      {formatPtBrNumber(d.affirmativeMean, 1)} / {formatPtBrNumber(d.reactiveMean, 1)}
                    </td>
                  )}
                  <td className="py-2 px-2.5">
                    <span
                      className={`inline-block text-[10.5px] font-semibold px-2 py-0.5 rounded-md border whitespace-nowrap ${getBandBadgeStyle(d.band)}`}
                    >
                      {d.bandLabel}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

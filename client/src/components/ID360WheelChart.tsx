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
  const primaryStroke = isPessoal ? "#712e3a" : "#35191f";
  const primaryFill = isPessoal
    ? "rgba(139, 62, 75, 0.22)"
    : "rgba(53, 25, 31, 0.22)";
  const accentDot = isPessoal ? "#8b3e4b" : "#712e3a";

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
        return "bg-[#f3ecee] text-[#712e3a] border-[#dcc7cb]";
      case "em_desenvolvimento":
        return "bg-[#fdf3e7] text-[#8a5311] border-[#edd0a8]";
      case "atencao_prioritaria":
        return "bg-[#fbe9eb] text-[#8c1d2e] border-[#eab8c0]";
    }
  };

  return (
    <div className="id360-wheel-card bg-white border border-[#e3d9db] rounded-2xl p-5 md:p-6 shadow-xs print:shadow-none print:border-[#d5c8cb]">
      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 mb-4 border-b border-[#eee7e8]">
        <div>
          <span className="inline-block text-[11px] font-bold uppercase tracking-widest text-[#712e3a] bg-[#f6eff0] border border-[#e3d2d5] px-2.5 py-0.5 rounded-md mb-1.5">
            {isPessoal ? "Escala ID360 · Etapa 1 (Pessoal)" : "Escala ID360 · Etapa 2 (Liderança)"}
          </span>
          <h4 className="text-lg md:text-xl font-bold text-[#2b161a] leading-tight">
            {title}
          </h4>
          <p className="text-xs md:text-sm text-[#6e5a5e] mt-0.5">{subtitle}</p>
        </div>
        <div className="text-right bg-[#faf7f8] border border-[#e6dcde] rounded-xl px-3.5 py-2">
          <div className="text-[11px] uppercase tracking-wider text-[#6e5a5e] font-semibold">
            Índice Geral da Etapa
          </div>
          <div className="text-xl md:text-2xl font-extrabold text-[#712e3a]">
            {overallFormattedIndex}
            <span className="text-xs font-semibold text-[#6e5a5e]">/100</span>
          </div>
          <div className="text-[11px] font-medium text-[#4f393d]">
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
                  fill={ringVal === 100 ? "rgba(248, 244, 245, 0.45)" : "none"}
                  stroke={ringVal === 50 ? "#cdb9bd" : "#e5dcde"}
                  strokeWidth={ringVal === 50 || ringVal === 100 ? "1.3" : "1"}
                  strokeDasharray={ringVal === 50 ? "4 3" : undefined}
                />
                <text
                  x={cx + 6}
                  y={cy - (ringVal / 100) * maxRadius + 11}
                  fontSize="10"
                  fontWeight="600"
                  fill="#8c7579"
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
                stroke="#dfd3d6"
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
                  fill="#2b161a"
                >
                  {d.code} · {d.name}
                </text>
                <text
                  x={lx}
                  y={ly + dyOffset + 9}
                  textAnchor={textAnchor}
                  fontSize="11.5"
                  fontWeight="800"
                  fill={primaryStroke}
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
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#6e5a5e] mt-1 mb-4 px-1">
        <span>
          Escala descritiva do método: <strong>0,0 a 100,0</strong> (conversão linear da média 1–5 após inversão dos itens reativos).
        </span>
        <span>
          <strong>⚖</strong> Indica dimensão com respostas internas divergentes entre itens diretos e invertidos.
        </span>
      </div>

      {/* Accessible Companion Table for Mobile & PDF */}
      {showTable && (
        <div className="overflow-x-auto border border-[#e5dcde] rounded-xl">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#f7f2f3] text-[#35191f] border-b border-[#e5dcde]">
                <th className="py-2 px-2.5 font-bold">Eixo</th>
                <th className="py-2 px-2.5 font-bold">Dimensão</th>
                <th className="py-2 px-2.5 font-bold text-right">Média</th>
                <th className="py-2 px-2.5 font-bold text-right">Índice (0–100)</th>
                {!compact && (
                  <th className="py-2 px-2.5 font-bold text-right">Diretos / Invert.</th>
                )}
                <th className="py-2 px-2.5 font-bold">Faixa Descritiva</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eee7e8]">
              {dimensions.map((d) => (
                <tr key={d.code} className="hover:bg-[#fcfafa]">
                  <td className="py-2 px-2.5 font-mono font-bold text-[#712e3a]">
                    {d.code}
                  </td>
                  <td className="py-2 px-2.5 font-semibold text-[#2b161a]">
                    {d.name}
                    {d.hasDivergence && (
                      <span
                        className="ml-1.5 inline-block text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#fdf3e7] text-[#8a5311] border border-[#edd0a8]"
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
                  <td className="py-2 px-2.5 text-right font-medium text-[#4f393d]">
                    {formatPtBrNumber(d.mean, 2)}
                  </td>
                  <td className="py-2 px-2.5 text-right font-extrabold text-[#2b161a]">
                    {d.formattedIndex}
                  </td>
                  {!compact && (
                    <td className="py-2 px-2.5 text-right text-xs text-[#6e5a5e]">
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

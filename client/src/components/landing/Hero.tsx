import React, { useState } from "react";
import { motion } from "framer-motion";
import { ShieldCheck, ArrowRight, Crosshair, Layers, Compass } from "lucide-react";
import {
  HERO_COPY,
  RADAR_AXES,
  polarToCartesian,
  buildRadarPolygonPoints,
  calculateCrossCorrelationMetrics,
} from "@/data/landingData";

export default function Hero() {
  const [selectedAxisIndex, setSelectedAxisIndex] = useState<number>(0);
  const [viewMode, setViewMode] = useState<"crossed" | "personal" | "executive">("crossed");

  const centerX = 150;
  const centerY = 150;
  const maxRadius = 100;

  const personalScores = RADAR_AXES.map((a) => a.personalScore);
  const executiveScores = RADAR_AXES.map((a) => a.executiveScore);

  const personalPolygon = buildRadarPolygonPoints(centerX, centerY, maxRadius, personalScores);
  const executivePolygon = buildRadarPolygonPoints(centerX, centerY, maxRadius, executiveScores);
  const metrics = calculateCrossCorrelationMetrics(RADAR_AXES);
  const activeAxis = RADAR_AXES[selectedAxisIndex] || RADAR_AXES[0];

  return (
    <section
      aria-labelledby="hero-heading"
      className="relative bg-[#1a293f] border-b border-[#404751]/70 overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-15%,rgba(137,111,61,0.22),transparent_70%)]"
      />

      <header className="relative z-20 max-w-[1560px] mx-auto flex items-center justify-between gap-6 px-6 sm:px-8 py-3 border-b border-[#404751]/70">
        <a
          href="#top"
          aria-label="ID360 — Início"
          className="inline-flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#896f3d]"
        >
          <div className="relative h-8 w-28 sm:h-9 sm:w-32 overflow-hidden">
            <img
              src="/assets/aistudio/logo_a7834b7c.png"
              alt="ID360"
              className="w-full h-full object-contain object-left"
              referrerPolicy="no-referrer"
            />
          </div>
        </a>

        <nav
          aria-label="Navegação principal"
          className="hidden md:flex items-center gap-6 text-xs font-medium text-zinc-200"
        >
          <a
            href="#problema"
            className="hover:text-[#d4b475] transition-colors whitespace-nowrap shrink-0"
          >
            A Dor Invisível
          </a>
          <a
            href="#metodo"
            className="hover:text-[#d4b475] transition-colors whitespace-nowrap shrink-0"
          >
            O Mecanismo
          </a>
          <a
            href="#bonus"
            className="hover:text-[#d4b475] transition-colors whitespace-nowrap shrink-0"
          >
            Bônus Inclusos
          </a>
          <a
            href="#comparativo"
            className="hover:text-[#d4b475] transition-colors whitespace-nowrap shrink-0"
          >
            Contraste
          </a>
          <a
            href="#faq"
            className="hover:text-[#d4b475] transition-colors whitespace-nowrap shrink-0"
          >
            Perguntas Frequentes
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <a
            href="#checkout"
            className="px-3.5 py-2 text-xs font-bold text-white bg-[#896f3d] hover:bg-[#9e8147] rounded-lg transition-all duration-150 whitespace-nowrap shrink-0 shadow-[0_0_16px_-4px_rgba(137,111,61,0.65)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#896f3d]"
          >
            Iniciar Diagnóstico
          </a>
        </div>
      </header>

      <div
        id="top"
        className="relative z-10 max-w-[1560px] mx-auto px-6 sm:px-8 pt-8 pb-12 lg:pt-12 lg:pb-16"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-8 items-center">
          <motion.div
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="lg:col-span-7 flex flex-col justify-between space-y-6"
          >
            <div>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-mono font-semibold tracking-wider text-[#d4b475] mb-4">
                <div className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0">
                  <Crosshair className="w-3.5 h-3.5 text-[#896f3d] shrink-0" aria-hidden="true" />
                  <span>{HERO_COPY.badge}</span>
                </div>
                <span aria-hidden="true" className="text-[#404751]">
                  ·
                </span>
                <span className="text-zinc-300 font-normal whitespace-nowrap shrink-0">
                  128 Vetores Mapeados
                </span>
              </div>

              <h1
                id="hero-heading"
                className="text-2xl sm:text-3xl lg:text-[2.1rem] font-extrabold tracking-tight text-white leading-[1.2] [text-wrap:balance] mb-4"
              >
                Você não bateu no teto da sua competência técnica.{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-[#e5cfa3] to-[#c4a15f]">
                  Bateu no teto das feridas emocionais que tenta esconder atrás do seu crachá.
                </span>
              </h1>

              <p className="text-sm sm:text-base text-zinc-200 leading-relaxed max-w-2xl">
                {HERO_COPY.subheadline}
              </p>
            </div>

            <div className="space-y-3.5 pt-1">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <a
                  href="#checkout"
                  className="group inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-xs sm:text-sm font-bold text-white bg-[#896f3d] hover:bg-[#9e8147] border border-[#a88a4e]/40 rounded-xl shadow-[0_0_25px_-4px_rgba(137,111,61,0.75)] hover:shadow-[0_0_35px_-2px_rgba(137,111,61,0.95)] hover:scale-[1.015] active:scale-[0.99] transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#896f3d]"
                >
                  <span>{HERO_COPY.ctaPrimary}</span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1 shrink-0"
                    aria-hidden="true"
                  />
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-zinc-200">
                <div className="inline-flex items-center gap-1.5 font-medium text-[#d4b475]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#896f3d] shrink-0" aria-hidden="true" />
                  <span>Garantia Incondicional de 7 Dias · Risco Zero</span>
                </div>
                <span aria-hidden="true" className="text-[#404751]">
                  ·
                </span>
                <span className="text-zinc-300">Dossiê PDF Imediato + Rota 30-60-90</span>
              </div>

              <p className="text-xs text-zinc-300 border-t border-[#404751] pt-3 max-w-xl">
                {HERO_COPY.authorityProof}
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-5 flex flex-col justify-between bg-[#404751]/55 border border-[#404751] rounded-xl p-4 sm:p-5 shadow-xl backdrop-blur-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#404751]">
              <div className="flex items-center gap-2.5">
                <div className="relative w-8 h-8 rounded-lg overflow-hidden border border-[#896f3d]/70 shrink-0 bg-[#1a293f]">
                  <img
                    src="/assets/aistudio/IMG_2440_d0733567.PNG"
                    alt="Especialista Executivo ID360"
                    className="w-full h-full object-cover object-top"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div>
                  <div className="text-[11px] font-mono font-semibold text-white whitespace-nowrap">
                    MATRIZ ID360 · RODA CRUZADA
                  </div>
                  <div className="text-[10px] text-zinc-300 whitespace-nowrap">
                    64 Vetores Pessoais × 64 Executivos
                  </div>
                </div>
              </div>

              <div
                role="group"
                aria-label="Filtro de camada da matriz"
                className="flex items-center gap-1 p-0.5 bg-[#1a293f] border border-[#404751] rounded-lg"
              >
                <button
                  type="button"
                  onClick={() => setViewMode("crossed")}
                  className={`px-2 py-0.5 text-[10px] font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    viewMode === "crossed"
                      ? "bg-[#896f3d] text-white font-semibold"
                      : "text-zinc-300 hover:text-white"
                  }`}
                >
                  Cruzada
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("executive")}
                  className={`px-2 py-0.5 text-[10px] font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    viewMode === "executive"
                      ? "bg-[#404751] text-white font-semibold"
                      : "text-zinc-300 hover:text-white"
                  }`}
                >
                  Executiva
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("personal")}
                  className={`px-2 py-0.5 text-[10px] font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    viewMode === "personal"
                      ? "bg-[#896f3d] text-white font-semibold"
                      : "text-zinc-300 hover:text-white"
                  }`}
                >
                  Pessoal
                </button>
              </div>
            </div>

            <div className="relative my-2 flex flex-col items-center">
              <svg
                viewBox="0 0 300 300"
                className="w-full max-w-[235px] h-auto select-none"
                role="img"
                aria-label="Gráfico Roda da Vida Pessoal e Profissional cruzadas com 128 vetores"
              >
                <defs>
                  <radialGradient id="execGradient" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#94a3b8" stopOpacity="0.42" />
                    <stop offset="100%" stopColor="#404751" stopOpacity="0.18" />
                  </radialGradient>
                  <radialGradient id="persGradient" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#896f3d" stopOpacity="0.65" />
                    <stop offset="100%" stopColor="#896f3d" stopOpacity="0.22" />
                  </radialGradient>
                </defs>

                {[25, 50, 75, 100].map((level) => {
                  const r = (level / 100) * maxRadius;
                  return (
                    <circle
                      key={level}
                      cx={centerX}
                      cy={centerY}
                      r={r}
                      fill="none"
                      stroke="#646e7d"
                      strokeOpacity="0.45"
                      strokeWidth={level === 100 ? "1.5" : "1"}
                      strokeDasharray={level === 50 ? "3 3" : undefined}
                    />
                  );
                })}

                {RADAR_AXES.map((axis, idx) => {
                  const outerPt = polarToCartesian(
                    centerX,
                    centerY,
                    maxRadius,
                    idx,
                    RADAR_AXES.length,
                    100
                  );
                  const labelPt = polarToCartesian(
                    centerX,
                    centerY,
                    maxRadius + 24,
                    idx,
                    RADAR_AXES.length,
                    100
                  );
                  const isSelected = idx === selectedAxisIndex;

                  return (
                    <g key={axis.id}>
                      <line
                        x1={centerX}
                        y1={centerY}
                        x2={outerPt.x}
                        y2={outerPt.y}
                        stroke={isSelected ? "#d4b475" : "#646e7d"}
                        strokeOpacity={isSelected ? "0.95" : "0.45"}
                        strokeWidth={isSelected ? "1.75" : "1"}
                      />
                      <text
                        x={labelPt.x}
                        y={labelPt.y}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        onClick={() => setSelectedAxisIndex(idx)}
                        className={`text-[9.5px] font-mono cursor-pointer transition-colors ${
                          isSelected ? "fill-white font-bold" : "fill-zinc-300 hover:fill-white"
                        }`}
                      >
                        {axis.shortLabel}
                      </text>
                    </g>
                  );
                })}

                {(viewMode === "crossed" || viewMode === "executive") && (
                  <polygon
                    points={executivePolygon}
                    fill="url(#execGradient)"
                    stroke="#cbd5e1"
                    strokeWidth="2"
                  />
                )}

                {(viewMode === "crossed" || viewMode === "personal") && (
                  <polygon
                    points={personalPolygon}
                    fill="url(#persGradient)"
                    stroke="#d4b475"
                    strokeWidth="2"
                  />
                )}

                {RADAR_AXES.map((axis, idx) => {
                  const execPt = polarToCartesian(
                    centerX,
                    centerY,
                    maxRadius,
                    idx,
                    RADAR_AXES.length,
                    axis.executiveScore
                  );
                  const persPt = polarToCartesian(
                    centerX,
                    centerY,
                    maxRadius,
                    idx,
                    RADAR_AXES.length,
                    axis.personalScore
                  );
                  const isSelected = idx === selectedAxisIndex;

                  return (
                    <g
                      key={`pts-${axis.id}`}
                      className="cursor-pointer"
                      onClick={() => setSelectedAxisIndex(idx)}
                    >
                      {viewMode === "crossed" && (
                        <line
                          x1={persPt.x}
                          y1={persPt.y}
                          x2={execPt.x}
                          y2={execPt.y}
                          stroke={isSelected ? "#d4b475" : "#94a3b8"}
                          strokeWidth={isSelected ? "2" : "1"}
                          strokeDasharray="2 2"
                        />
                      )}
                      {(viewMode === "crossed" || viewMode === "executive") && (
                        <circle
                          cx={execPt.x}
                          cy={execPt.y}
                          r={isSelected ? 4.8 : 3.2}
                          fill="#e2e8f0"
                          stroke="#1a293f"
                          strokeWidth="1.5"
                        />
                      )}
                      {(viewMode === "crossed" || viewMode === "personal") && (
                        <circle
                          cx={persPt.x}
                          cy={persPt.y}
                          r={isSelected ? 4.8 : 3.2}
                          fill="#896f3d"
                          stroke="#ffffff"
                          strokeWidth="1.5"
                        />
                      )}
                    </g>
                  );
                })}
              </svg>

              <div className="w-full flex items-center justify-between text-[11px] border-t border-[#404751] pt-2.5 mt-0.5 font-mono tabular-nums">
                <div className="flex items-center gap-1.5">
                  <Layers className="w-3 h-3 text-zinc-200 shrink-0" aria-hidden="true" />
                  <span className="text-zinc-200">Executiva: {metrics.avgExecutive}%</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Compass className="w-3 h-3 text-[#d4b475] shrink-0" aria-hidden="true" />
                  <span className="text-zinc-200">Base Pessoal: {metrics.avgPersonal}%</span>
                </div>
                <div className="text-[#d4b475] font-semibold">
                  Gap: -{metrics.leakageIndex}%
                </div>
              </div>
            </div>

            <div className="bg-[#1a293f]/95 border border-[#404751] rounded-lg p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-white">{activeAxis.label}</span>
                <span className="text-[10px] font-mono tabular-nums text-[#d4b475] whitespace-nowrap shrink-0">
                  {activeAxis.personalScore}% Pessoal × {activeAxis.executiveScore}% Exec
                </span>
              </div>
              <p className="text-[11px] text-zinc-300 leading-snug">{activeAxis.leakDescription}</p>
              <div className="grid grid-cols-3 gap-1 pt-0.5">
                {RADAR_AXES.map((axis, idx) => (
                  <button
                    key={axis.id}
                    type="button"
                    onClick={() => setSelectedAxisIndex(idx)}
                    className={`px-2 py-1 text-[10px] font-mono rounded transition-colors truncate text-left cursor-pointer ${
                      selectedAxisIndex === idx
                        ? "bg-[#896f3d] text-white border border-[#a88a4e] font-semibold"
                        : "bg-[#404751]/60 text-zinc-200 hover:text-white border border-transparent"
                    }`}
                  >
                    0{idx + 1}. {axis.shortLabel}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

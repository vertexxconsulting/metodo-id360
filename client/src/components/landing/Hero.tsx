import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Clock,
  Compass,
  Crosshair,
  Layers,
  Pause,
  Play,
  ShieldCheck,
  Video,
} from "lucide-react";
import {
  HERO_COPY,
  RADAR_AXES,
  calculateCrossCorrelationMetrics,
  getWeeklyOfferDeadlineLabel,
} from "@/data/landingData";

const BRIEFING_CHAPTERS = [
  {
    id: 0,
    time: "00:00",
    duration: "30s",
    title: "Por que você trabalha no limite e continua travado",
    script:
      "Você entrega resultado técnico e resolve incêndios o dia inteiro, mas na hora de ser promovido, cobrar firme ou escalar ganhos, parece existir um teto invisível.",
    takeaway: "A raiz raramente é falta de curso técnico — é um bloqueio emocional cobrando pedágio.",
  },
  {
    id: 1,
    time: "00:30",
    duration: "35s",
    title: "Por que o ID360 NÃO é mais um teste tipo DISC",
    script:
      "Testes comuns de RH só colocam um rótulo no seu perfil dentro da empresa. Eles nunca olham para quem você é fora do crachá — seus medos de rejeição, culpa e limites.",
    takeaway: "Rotular perfil não destrava promoção nem faturamento. Cruzar causa e efeito sim.",
  },
  {
    id: 2,
    time: "01:05",
    duration: "35s",
    title: "O cruzamento real: 64 vetores pessoais × 64 de liderança",
    script:
      "O algoritmo do ID360 cruza sua base emocional com 8 dimensões de liderança (delegação, conflito, decisão sob pressão) e expõe exatamente onde sua vida pessoal drena sua autoridade.",
    takeaway: "Você enxerga o vazamento exato com nota de 0 a 100 e detector de contradições.",
  },
  {
    id: 3,
    time: "01:40",
    duration: "20s",
    title: "O que você recebe na hora após concluir (em PDF)",
    script:
      "Ao finalizar em ~20 minutos, você baixa os 3 Cadernos Analíticos com sua Rota Prática de 30-60-90 dias + os 2 livros bônus por R$ 47 no Pix ou Cartão.",
    takeaway: "De R$ 197 por R$ 47 · Liberação imediata + Garantia incondicional de 7 dias.",
  },
] as const;

function resolveVideoEmbed(rawUrl?: string | null): { type: "iframe" | "video"; src: string } | null {
  const url = (rawUrl || "").trim();
  if (!url) return null;

  if (/\.(mp4|webm|ogg)(\?|$)/i.test(url)) {
    return { type: "video", src: url };
  }

  try {
    const u = new URL(url);
    if (u.hostname.includes("youtube.com") || u.hostname.includes("youtu.be")) {
      let id = "";
      if (u.hostname.includes("youtu.be")) {
        id = u.pathname.replace(/^\//, "").split("/")[0];
      } else if (u.pathname.startsWith("/shorts/")) {
        id = u.pathname.replace("/shorts/", "").split("/")[0];
      } else if (u.pathname.startsWith("/embed/")) {
        id = u.pathname.replace("/embed/", "").split("/")[0];
      } else {
        id = u.searchParams.get("v") || "";
      }
      if (id) {
        return {
          type: "iframe",
          src: `https://www.youtube.com/embed/${id}?rel=0&modestbranding=1`,
        };
      }
    }
    if (u.hostname.includes("vimeo.com")) {
      const id = u.pathname.split("/").filter(Boolean).pop();
      if (id) {
        return { type: "iframe", src: `https://player.vimeo.com/video/${id}` };
      }
    }
    return { type: "iframe", src: url };
  } catch {
    return null;
  }
}

export default function Hero({
  heroVideoUrl,
  offerDeadlineText,
}: {
  heroVideoUrl?: string;
  offerDeadlineText?: string;
}) {
  const [selectedAxisIndex, setSelectedAxisIndex] = useState<number>(0);
  const [activeChapter, setActiveChapter] = useState<number>(0);
  const [isPlayingBriefing, setIsPlayingBriefing] = useState<boolean>(false);

  useEffect(() => {
    if (!isPlayingBriefing) return;
    const timer = setInterval(() => {
      setActiveChapter((prev) => (prev + 1) % BRIEFING_CHAPTERS.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [isPlayingBriefing]);

  const metrics = calculateCrossCorrelationMetrics(RADAR_AXES);
  const activeAxis = RADAR_AXES[selectedAxisIndex] || RADAR_AXES[0];
  const resolvedVideo = resolveVideoEmbed(heroVideoUrl);
  const deadlineLabel = getWeeklyOfferDeadlineLabel(offerDeadlineText);
  const currentChapter = BRIEFING_CHAPTERS[activeChapter] || BRIEFING_CHAPTERS[0];

  return (
    <section
      aria-labelledby="hero-heading"
      className="relative bg-[#1a293f] border-b border-[#404751]/70 overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-15%,rgba(137,111,61,0.22),transparent_70%)]"
      />

      {/* Top Urgency Strip with Real Date */}
      <div className="relative z-20 bg-[#101a29] border-b border-[#896f3d]/50 px-4 py-2 text-center">
        <div className="max-w-[1560px] mx-auto flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[11px] sm:text-xs font-medium text-[#e5cfa3]">
          <span className="inline-flex items-center gap-1.5 font-bold text-[#d4b475]">
            <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{deadlineLabel}</span>
          </span>
          <span aria-hidden="true" className="hidden sm:inline text-[#404751]">
            ·
          </span>
          <span className="text-zinc-300">
            Lote promocional com vagas limitadas · Pix ou Cartão (Hotmart)
          </span>
        </div>
      </div>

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
            href="#provas"
            className="hover:text-[#d4b475] transition-colors whitespace-nowrap shrink-0"
          >
            Provas & Prints
          </a>
          <a
            href="#quem-e-patrick"
            className="hover:text-[#d4b475] transition-colors whitespace-nowrap shrink-0"
          >
            Quem é Patrick
          </a>
          <a
            href="#faq"
            className="hover:text-[#d4b475] transition-colors whitespace-nowrap shrink-0"
          >
            FAQ
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <a
            href="#checkout"
            className="px-3.5 py-2 text-xs font-bold text-white bg-[#896f3d] hover:bg-[#9e8147] rounded-lg transition-all duration-150 whitespace-nowrap shrink-0 shadow-[0_0_16px_-4px_rgba(137,111,61,0.65)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#896f3d]"
          >
            {HERO_COPY.ctaPrimary}
          </a>
        </div>
      </header>

      <div
        id="top"
        className="relative z-10 max-w-[1560px] mx-auto px-6 sm:px-8 pt-8 pb-12 lg:pt-12 lg:pb-16"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Column: High-Impact Pain Copy + Price Anchor CTA */}
          <motion.div
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="lg:col-span-6 flex flex-col justify-between space-y-6"
          >
            <div>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-mono font-semibold tracking-wider text-[#d4b475] mb-4">
                <div className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0">
                  <Crosshair className="w-3.5 h-3.5 text-[#896f3d] shrink-0" aria-hidden="true" />
                  <span>{HERO_COPY.badge}</span>
                </div>
              </div>

              <h1
                id="hero-heading"
                className="text-2xl sm:text-3xl lg:text-[2.25rem] font-extrabold tracking-tight text-white leading-[1.18] [text-wrap:balance] mb-4"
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

            <div className="space-y-4 pt-1">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <a
                  href="#checkout"
                  className="group inline-flex items-center justify-center gap-2.5 px-6 py-4 text-sm font-extrabold text-white bg-[#896f3d] hover:bg-[#9e8147] border border-[#a88a4e]/40 rounded-xl shadow-[0_0_25px_-4px_rgba(137,111,61,0.75)] hover:shadow-[0_0_35px_-2px_rgba(137,111,61,0.95)] hover:scale-[1.015] active:scale-[0.99] transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#896f3d]"
                >
                  <span>{HERO_COPY.ctaPrimary}</span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1 shrink-0"
                    aria-hidden="true"
                  />
                </a>

                <div className="text-xs text-zinc-200 space-y-0.5">
                  <div>
                    De <span className="line-through text-zinc-400">R$ 197,00</span> por{" "}
                    <strong className="text-[#e5cfa3] text-sm">R$ 47,00</strong> hoje
                  </div>
                  <div className="text-[11px] text-zinc-300">
                    Pix (liberação na hora) ou Cartão · Hotmart
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-zinc-200">
                <div className="inline-flex items-center gap-1.5 font-medium text-[#d4b475]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#896f3d] shrink-0" aria-hidden="true" />
                  <span>Garantia Incondicional de 7 Dias · Risco Zero</span>
                </div>
                <span aria-hidden="true" className="text-[#404751]">
                  ·
                </span>
                <span className="text-zinc-300">
                  Dossiê PDF + Rota 90 Dias + 2 Livros Inclusos
                </span>
              </div>

              <p className="text-xs text-zinc-300 border-t border-[#404751] pt-3 max-w-2xl">
                {HERO_COPY.authorityProof}
              </p>
            </div>
          </motion.div>

          {/* Right Column: 2-Min Video + Mobile-Legible Cross-Correlation Breakdown */}
          <motion.div
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-6 space-y-4"
          >
            {/* 2-Minute Video Explaining Pessoal x Profissional (Why it is NOT a DISC) */}
            <div className="bg-[#101a29] border-2 border-[#896f3d]/80 rounded-2xl overflow-hidden shadow-2xl">
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-[#1a293f] border-b border-[#404751]">
                <div className="flex items-center gap-2">
                  <Video className="w-4 h-4 text-[#d4b475] shrink-0" aria-hidden="true" />
                  <span className="text-xs font-mono font-bold text-white">
                    EXPLICAÇÃO EM 2 MINUTOS · POR QUE NÃO É UM DISC
                  </span>
                </div>
                <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-[#896f3d]/25 text-[#e5cfa3] border border-[#896f3d]/50">
                  Pessoal × Profissional
                </span>
              </div>

              {resolvedVideo ? (
                <div className="relative w-full aspect-video bg-black">
                  {resolvedVideo.type === "video" ? (
                    <video
                      src={resolvedVideo.src}
                      controls
                      playsInline
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <iframe
                      src={resolvedVideo.src}
                      title="Explicação do Método ID360 por Patrick Teixeira"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="w-full h-full border-0"
                    />
                  )}
                </div>
              ) : (
                <div className="p-4 sm:p-5 space-y-4 bg-[radial-gradient(circle_at_top_right,rgba(137,111,61,0.18),transparent_65%)]">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <img
                        src="/assets/aistudio/IMG_2440_d0733567.PNG"
                        alt="Patrick Teixeira"
                        className="w-11 h-11 rounded-full object-cover object-top border-2 border-[#896f3d] shrink-0"
                      />
                      <div>
                        <div className="text-[11px] font-mono font-bold text-[#d4b475]">
                          {currentChapter.time} · CAPÍTULO 0{activeChapter + 1}/04 ({currentChapter.duration})
                        </div>
                        <h2 className="text-sm sm:text-base font-extrabold text-white leading-snug">
                          {currentChapter.title}
                        </h2>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsPlayingBriefing((v) => !v)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#896f3d] hover:bg-[#9e8147] text-white text-xs font-bold shrink-0 cursor-pointer"
                    >
                      {isPlayingBriefing ? (
                        <>
                          <Pause className="w-3.5 h-3.5" /> Pausar
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5" /> Assistir
                        </>
                      )}
                    </button>
                  </div>

                  <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed bg-[#1a293f]/85 border border-[#404751] rounded-xl p-3.5">
                    “{currentChapter.script}”
                  </p>

                  <div className="text-xs font-semibold text-[#e5cfa3] bg-[#896f3d]/15 border border-[#896f3d]/45 rounded-lg px-3 py-2">
                    ✓ Resumo-chave: {currentChapter.takeaway}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {BRIEFING_CHAPTERS.map((chap, idx) => (
                      <button
                        key={chap.id}
                        type="button"
                        onClick={() => {
                          setActiveChapter(idx);
                          setIsPlayingBriefing(false);
                        }}
                        className={`px-2.5 py-2 rounded-lg text-left transition-colors cursor-pointer border ${
                          activeChapter === idx
                            ? "bg-[#896f3d] text-white border-[#a88a4e]"
                            : "bg-[#1a293f] text-zinc-300 hover:text-white border-[#404751]"
                        }`}
                      >
                        <div className="text-[10px] font-mono opacity-85">{chap.time}</div>
                        <div className="text-[11px] font-bold truncate">Parte 0{idx + 1}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Clean Mobile-Legible Cross-Correlation Visual (Replacing Dense Feed Numbers) */}
            <div className="bg-[#404751]/55 border border-[#404751] rounded-xl p-4 sm:p-5 space-y-3.5 shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#404751]">
                <div>
                  <div className="text-[11px] font-mono font-semibold text-[#d4b475]">
                    EXEMPLO DE CRUZAMENTO PESSOAL × LIDERANÇA
                  </div>
                  <div className="text-xs font-bold text-white">
                    {activeAxis.label}
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-md bg-[#1a293f] border border-[#896f3d]/60 text-[11px] font-mono font-bold text-[#e5cfa3]">
                  Gap Médio: -{metrics.leakageIndex}%
                </span>
              </div>

              {/* Large Readable Bars for Mobile & Desktop */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-[#1a293f] border border-[#404751] rounded-lg p-3 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 text-zinc-200 font-medium">
                      <Layers className="w-3.5 h-3.5 text-zinc-300" aria-hidden="true" />
                      Competência Executiva
                    </span>
                    <strong className="font-mono text-white">
                      {activeAxis.executiveScore}%
                    </strong>
                  </div>
                  <div className="h-2 rounded-full bg-[#404751] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-slate-200 transition-all duration-300"
                      style={{ width: `${activeAxis.executiveScore}%` }}
                    />
                  </div>
                </div>

                <div className="bg-[#1a293f] border border-[#896f3d]/60 rounded-lg p-3 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 text-[#e5cfa3] font-medium">
                      <Compass className="w-3.5 h-3.5 text-[#d4b475]" aria-hidden="true" />
                      Base Emocional Pessoal
                    </span>
                    <strong className="font-mono text-[#d4b475]">
                      {activeAxis.personalScore}%
                    </strong>
                  </div>
                  <div className="h-2 rounded-full bg-[#404751] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#896f3d] transition-all duration-300"
                      style={{ width: `${activeAxis.personalScore}%` }}
                    />
                  </div>
                </div>
              </div>

              <p className="text-xs text-zinc-200 leading-relaxed bg-[#1a293f]/80 border border-[#404751] rounded-lg px-3 py-2.5">
                {activeAxis.leakDescription}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {RADAR_AXES.map((axis, idx) => (
                  <button
                    key={axis.id}
                    type="button"
                    onClick={() => setSelectedAxisIndex(idx)}
                    className={`px-2.5 py-1.5 text-[11px] font-mono rounded-lg transition-colors truncate text-left cursor-pointer ${
                      selectedAxisIndex === idx
                        ? "bg-[#896f3d] text-white border border-[#a88a4e] font-semibold"
                        : "bg-[#1a293f]/75 text-zinc-200 hover:text-white border border-[#404751]"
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

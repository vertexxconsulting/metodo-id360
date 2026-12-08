import React, { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, FileSearch, MessageSquareQuote, X, ZoomIn } from "lucide-react";
import { HERO_COPY, SOCIAL_PROOF_COPY } from "@/data/landingData";

interface LightboxItem {
  title: string;
  subtitle?: string;
  imageSrc: string;
}

export default function SocialProofSection() {
  const [lightbox, setLightbox] = useState<LightboxItem | null>(null);

  return (
    <section
      id="provas"
      aria-labelledby="social-proof-heading"
      className="relative bg-[#1a293f] py-12 lg:py-16 border-b border-[#404751]/70"
    >
      <div className="max-w-[1560px] mx-auto px-6 sm:px-8 space-y-12">
        {/* Heading */}
        <motion.div
          initial={false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.4 }}
          className="max-w-3xl"
        >
          <div className="text-[11px] font-mono font-semibold tracking-wider text-[#d4b475] mb-2">
            {SOCIAL_PROOF_COPY.kicker}
          </div>
          <h2
            id="social-proof-heading"
            className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-white [text-wrap:balance] mb-2.5"
          >
            {SOCIAL_PROOF_COPY.title}
          </h2>
          <p className="text-sm sm:text-base text-zinc-200 leading-relaxed">
            {SOCIAL_PROOF_COPY.subtitle}
          </p>
        </motion.div>

        {/* Part 1: Real Diagnostic Report Cropped Prints */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#e5cfa3]">
              <FileSearch className="w-4 h-4 text-[#d4b475]" aria-hidden="true" />
              <span>Por dentro do Dossiê ID360 (prints reais do relatório gerado em PDF)</span>
            </div>
            <span className="text-[11px] text-zinc-300">
              Clique em qualquer página para ampliar
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {SOCIAL_PROOF_COPY.reportPrints.map((print) => (
              <button
                key={print.id}
                type="button"
                onClick={() =>
                  setLightbox({
                    title: print.title,
                    subtitle: print.description,
                    imageSrc: print.imageSrc,
                  })
                }
                className="group text-left bg-[#404751]/50 border border-[#404751] hover:border-[#896f3d] rounded-xl overflow-hidden flex flex-col justify-between transition-all cursor-pointer shadow-md"
              >
                <div className="relative w-full aspect-[4/5] bg-white overflow-hidden">
                  <img
                    src={print.imageSrc}
                    alt={print.title}
                    className="w-full h-full object-cover object-top group-hover:scale-[1.02] transition-transform duration-200"
                    loading="lazy"
                  />
                  <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#1a293f]/90 text-[10px] font-mono font-semibold text-[#e5cfa3] border border-[#896f3d]/60">
                    <ZoomIn className="w-3 h-3" /> Ampliar
                  </span>
                </div>
                <div className="p-3.5 space-y-1 flex-1 flex flex-col justify-between bg-[#101a29]">
                  <div>
                    <div className="text-[10px] font-mono font-bold text-[#d4b475] mb-0.5">
                      {print.badge}
                    </div>
                    <h3 className="text-sm font-bold text-white leading-snug">
                      {print.title}
                    </h3>
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed pt-1">
                    {print.description}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Part 2: Real WhatsApp Testimonials */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#e5cfa3]">
              <MessageSquareQuote className="w-4 h-4 text-[#d4b475]" aria-hidden="true" />
              <span>Mensagens reais de profissionais e líderes acompanhados</span>
            </div>
            <span className="text-[11px] text-zinc-300">
              Clique nos prints para ler no tamanho original
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {SOCIAL_PROOF_COPY.testimonials.map((item) => (
              <article
                key={item.id}
                className="bg-[#404751]/55 border border-[#896f3d]/55 hover:border-[#896f3d] rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-4 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-extrabold text-white">{item.name}</h3>
                      <div className="inline-flex items-center gap-1 text-[11px] font-mono text-[#d4b475]">
                        <CheckCircle2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                        <span>{item.role}</span>
                      </div>
                    </div>
                  </div>

                  <blockquote className="text-xs sm:text-sm text-zinc-100 leading-relaxed bg-[#1a293f]/75 border border-[#404751] rounded-lg p-3.5">
                    {item.highlight}
                  </blockquote>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setLightbox({
                      title: `${item.name} — ${item.role}`,
                      subtitle: "Print real enviado via WhatsApp",
                      imageSrc: item.imageSrc,
                    })
                  }
                  className="group relative w-full h-44 rounded-lg overflow-hidden border border-[#404751] hover:border-[#d4b475] bg-[#101a29] cursor-pointer"
                >
                  <img
                    src={item.imageSrc}
                    alt={`Depoimento WhatsApp de ${item.name}`}
                    className="w-full h-full object-cover object-center group-hover:scale-[1.02] transition-transform duration-200"
                    loading="lazy"
                  />
                  <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#1a293f]/95 text-[11px] font-semibold text-white border border-[#896f3d]">
                    <ZoomIn className="w-3 h-3 text-[#d4b475]" /> Ver print completo
                  </span>
                </button>
              </article>
            ))}

            {/* 6th Grid Card: Direct Conversion CTA */}
            <div className="bg-gradient-to-br from-[#101a29] to-[#1a293f] border-2 border-[#896f3d] rounded-xl p-5 flex flex-col justify-between gap-4 shadow-lg">
              <div className="space-y-2">
                <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#d4b475]">
                  SUA VEZ DE DESTRAVAR
                </div>
                <h3 className="text-lg font-extrabold text-white leading-snug">
                  Descubra exatamente qual trava pessoal está freando sua promoção ou seu ganho financeiro.
                </h3>
                <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed">
                  De <span className="line-through text-zinc-400">R$ 197,00</span> por{" "}
                  <strong className="text-[#e5cfa3]">R$ 47,00</strong> no Pix ou Cartão, com os 2 livros bônus inclusos e garantia de 7 dias.
                </p>
              </div>
              <a
                href="#checkout"
                className="group w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-xs sm:text-sm font-bold text-white bg-[#896f3d] hover:bg-[#9e8147] rounded-xl shadow-[0_0_24px_-4px_rgba(137,111,61,0.8)] transition-all whitespace-nowrap"
              >
                <span>{HERO_COPY.ctaPrimary}</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform group-hover:translate-x-1 shrink-0"
                  aria-hidden="true"
                />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Zoom Lightbox Modal */}
      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#1a293f] border-2 border-[#896f3d] rounded-2xl max-w-xl w-full p-4 sm:p-5 shadow-2xl space-y-3"
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#404751] pb-3">
              <div>
                <h3 className="text-sm sm:text-base font-extrabold text-white m-0">
                  {lightbox.title}
                </h3>
                {lightbox.subtitle && (
                  <p className="text-xs text-zinc-300 mt-0.5 m-0">{lightbox.subtitle}</p>
                )}
              </div>
              <button
                type="button"
                aria-label="Fechar ampliação"
                onClick={() => setLightbox(null)}
                className="p-1.5 rounded-lg bg-[#404751] text-white hover:bg-[#896f3d] cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-[75vh] overflow-y-auto rounded-xl bg-black/30 flex justify-center p-2">
              <img
                src={lightbox.imageSrc}
                alt={lightbox.title}
                className="max-w-full h-auto rounded-lg object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

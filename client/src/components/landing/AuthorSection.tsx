import React from "react";
import { motion } from "framer-motion";
import { Award, ArrowRight, BookOpenCheck, Factory } from "lucide-react";
import { AUTHOR_COPY, HERO_COPY } from "@/data/landingData";

const PROOF_ICONS = [Factory, Award, BookOpenCheck];

export default function AuthorSection() {
  return (
    <section
      id="quem-e-patrick"
      aria-labelledby="author-heading"
      className="relative bg-[#1a293f] py-12 lg:py-16 border-b border-[#404751]/70"
    >
      <div className="max-w-[1560px] mx-auto px-6 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Portrait Column (Uncropped Full Portrait) */}
          <motion.div
            initial={false}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-5 w-full max-w-[460px] mx-auto lg:mx-0 flex flex-col bg-[#404751]/35 border border-[#896f3d]/70 rounded-2xl overflow-hidden shadow-2xl"
          >
            <div className="w-full bg-[#242c30] flex items-center justify-center">
              <img
                src={AUTHOR_COPY.imageSrc}
                alt={AUTHOR_COPY.imageAlt}
                className="w-full h-auto max-h-[540px] object-contain block"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="p-4 sm:p-5 bg-[#101a29] border-t border-[#896f3d]/40 space-y-1">
              <div className="text-[11px] font-mono font-bold tracking-wider text-[#d4b475]">
                PATRICK TEIXEIRA · CRIADOR DO ID360
              </div>
              <p className="text-xs text-zinc-200 leading-relaxed">
                15 anos de chão de fábrica à coordenação de turno em multinacional.
              </p>
            </div>
          </motion.div>

          {/* Bio + 3 Proof Bullets */}
          <motion.div
            initial={false}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-7 space-y-6"
          >
            <div>
              <div className="text-[11px] font-mono font-semibold tracking-wider text-[#d4b475] mb-2">
                {AUTHOR_COPY.kicker}
              </div>
              <h2
                id="author-heading"
                className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white [text-wrap:balance]"
              >
                {AUTHOR_COPY.title}
              </h2>
            </div>

            {/* 3 Proof Bullets */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {AUTHOR_COPY.proofBullets.map((item, idx) => {
                const Icon = PROOF_ICONS[idx] || Award;
                return (
                  <div
                    key={item.metric}
                    className="bg-[#404751]/55 border border-[#896f3d]/55 rounded-xl p-4 space-y-1.5"
                  >
                    <div className="flex items-center gap-2 text-[#d4b475]">
                      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span className="text-base font-extrabold text-white tracking-tight">
                        {item.metric}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-200 leading-relaxed">{item.label}</p>
                  </div>
                );
              })}
            </div>

            {/* Exact Story Copy */}
            <div className="bg-[#404751]/35 border border-[#404751] rounded-2xl p-5 sm:p-6 space-y-3.5 text-sm sm:text-base text-zinc-100 leading-relaxed">
              {AUTHOR_COPY.paragraphsBeforeBooks.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
              <p>
                {AUTHOR_COPY.booksParagraphPrefix}
                <em className="italic text-[#e5cfa3] font-semibold">{AUTHOR_COPY.book1}</em>
                {AUTHOR_COPY.booksParagraphMid}
                <em className="italic text-[#e5cfa3] font-semibold">{AUTHOR_COPY.book2}</em>
                {AUTHOR_COPY.booksParagraphSuffix}
              </p>
              <p className="font-semibold text-white border-t border-[#404751] pt-3">
                {AUTHOR_COPY.closingParagraph}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <a
                href="#checkout"
                className="group inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-xs sm:text-sm font-bold text-white bg-[#896f3d] hover:bg-[#9e8147] rounded-xl shadow-[0_0_24px_-4px_rgba(137,111,61,0.75)] transition-all whitespace-nowrap shrink-0"
              >
                <span>{HERO_COPY.ctaPrimary}</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform group-hover:translate-x-1 shrink-0"
                  aria-hidden="true"
                />
              </a>
              <span className="text-xs text-zinc-300">
                De <span className="line-through text-zinc-400">R$ 197</span> por{" "}
                <strong className="text-[#e5cfa3]">R$ 47</strong> · Pix ou Cartão
              </span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

import React from "react";
import { motion } from "framer-motion";
import { BookOpen, Clock } from "lucide-react";
import { BONUS_COPY } from "@/data/landingData";

export default function BonusSection() {
  return (
    <section
      id="bonus"
      aria-labelledby="bonus-heading"
      className="relative bg-[#1a293f] py-12 lg:py-16 border-b border-[#404751]/70"
    >
      <div className="max-w-[1560px] mx-auto px-6 sm:px-8">
        <motion.div
          initial={false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.4 }}
          className="max-w-3xl mb-8 lg:mb-10"
        >
          <div className="text-[11px] font-mono font-semibold tracking-wider text-[#d4b475] mb-2">
            04 · BÔNUS ESTRATÉGICOS DE ALTA ALAVANCAGEM
          </div>
          <h2
            id="bonus-heading"
            className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-white [text-wrap:balance] mb-3.5"
          >
            {BONUS_COPY.title}
          </h2>
          <p className="text-xs sm:text-sm text-zinc-100 font-medium leading-relaxed bg-[#404751]/55 border border-[#404751] rounded-xl p-3.5 sm:p-4">
            {BONUS_COPY.narrativeBridge}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
          {BONUS_COPY.cards.map((card, index) => (
            <motion.article
              key={card.id}
              initial={false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, delay: index * 0.08 }}
              className="relative bg-[#404751]/60 border border-[#896f3d]/70 hover:border-[#896f3d] rounded-xl p-5 sm:p-6 flex flex-col justify-between transition-colors shadow-[0_0_28px_-14px_rgba(137,111,61,0.35)]"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 mb-4 border-b border-[#404751]">
                  <div className="flex items-center gap-1.5 text-[11px] font-mono font-semibold text-zinc-200">
                    <BookOpen className="w-3.5 h-3.5 text-[#d4b475] shrink-0" aria-hidden="true" />
                    <span>BÔNUS 0{index + 1} · LIVRO DIGITAL</span>
                  </div>
                  <div className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-[#d4b475]">
                    <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span>{BONUS_COPY.urgencyBadge}</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 sm:gap-5 items-start sm:items-center">
                  <div className="relative w-full sm:w-36 aspect-[4/5] shrink-0 rounded-lg overflow-hidden border border-[#896f3d] bg-[#1a293f] shadow-lg">
                    <img
                      src={card.imageSrc}
                      alt={card.imageAlt}
                      className="w-full h-full object-cover object-center"
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  <div className="space-y-2 flex-1 min-w-0">
                    <div className="text-[11px] font-mono font-semibold text-[#d4b475] tracking-wide">
                      {card.tag}
                    </div>
                    <h3 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
                      {card.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed">
                      {card.description}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-[#404751] flex items-center justify-between text-[11px] font-mono text-zinc-200">
                <span>INCLUSO GRATUITAMENTE NO ID360</span>
                <span className="text-[#d4b475] font-semibold">R$ 0,00</span>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

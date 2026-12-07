import React from "react";
import { motion } from "framer-motion";
import { Lock, ShieldOff, Flame, TrendingDown, AlertTriangle } from "lucide-react";
import { PROBLEM_COPY } from "@/data/landingData";

const PAIN_ICONS = [Lock, ShieldOff, Flame, TrendingDown];

export default function ProblemSection() {
  return (
    <section
      id="problema"
      aria-labelledby="problem-heading"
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
            01 · A DOR INVISÍVEL
          </div>
          <h2
            id="problem-heading"
            className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-white [text-wrap:balance] mb-2.5"
          >
            {PROBLEM_COPY.title}
          </h2>
          <p className="text-sm sm:text-base text-zinc-200 leading-relaxed">
            {PROBLEM_COPY.connectionParagraph}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {PROBLEM_COPY.painCards.map((card, index) => {
            const IconComponent = PAIN_ICONS[index] || Lock;
            return (
              <motion.article
                key={card.id}
                initial={false}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.4, delay: index * 0.06 }}
                className="bg-[#404751]/55 border border-[#404751] hover:border-[#896f3d] rounded-xl p-4 sm:p-5 flex flex-col justify-between transition-colors"
              >
                <div>
                  <div className="w-8 h-8 rounded-lg bg-[#1a293f] border border-[#896f3d]/50 flex items-center justify-center text-[#d4b475] mb-3.5">
                    <IconComponent className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <h3 className="text-base font-bold text-white mb-1.5">{card.title}</h3>
                  <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed">
                    <span className="text-[#d4b475]">— </span>
                    {card.description}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-[#404751] flex items-center justify-between text-[11px] font-mono text-zinc-300 tabular-nums">
                  <span>VETOR DE DRENAGEM</span>
                  <span className="text-[#d4b475] font-semibold">0{index + 1}</span>
                </div>
              </motion.article>
            );
          })}
        </div>

        <motion.div
          initial={false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.45 }}
          className="bg-[#404751]/70 border border-[#896f3d] rounded-xl p-5 sm:p-6 shadow-[0_0_30px_-12px_rgba(137,111,61,0.35)]"
        >
          <div className="flex flex-col sm:flex-row sm:items-start gap-4">
            <div className="w-10 h-10 rounded-lg bg-[#896f3d]/25 border border-[#896f3d] flex items-center justify-center text-[#e5cfa3] shrink-0">
              <AlertTriangle className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="space-y-1.5">
              <div className="text-[11px] font-mono font-semibold tracking-wider text-[#d4b475]">
                VERDADE MATEMÁTICA · CORRELAÇÃO PESSOAL-EXECUTIVA
              </div>
              <p className="text-sm sm:text-base font-medium text-white leading-relaxed">
                {PROBLEM_COPY.shockBox}
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

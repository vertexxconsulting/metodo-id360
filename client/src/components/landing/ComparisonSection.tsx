import React from "react";
import { motion } from "framer-motion";
import { XCircle, CheckCircle2, ArrowRight } from "lucide-react";
import { COMPARISON_COPY } from "@/data/landingData";

export default function ComparisonSection() {
  return (
    <section
      id="comparativo"
      aria-labelledby="comparison-heading"
      className="relative bg-[#1a293f] py-12 lg:py-16 border-b border-[#404751]/70"
    >
      <div className="max-w-[1480px] mx-auto px-6 sm:px-8">
        <motion.div
          initial={false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.4 }}
          className="max-w-3xl mb-8 lg:mb-10"
        >
          <div className="text-[11px] font-mono font-semibold tracking-wider text-[#d4b475] mb-2">
            05 · O CONTRASTE BRUTAL (DE → PARA)
          </div>
          <h2
            id="comparison-heading"
            className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-white [text-wrap:balance]"
          >
            {COMPARISON_COPY.leftColumnHeader} vs. {COMPARISON_COPY.rightColumnHeader}
          </h2>
        </motion.div>

        <motion.div
          initial={false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.45 }}
          className="bg-[#404751]/45 border border-[#404751] rounded-xl overflow-hidden shadow-xl"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 border-b border-[#404751]">
            <div className="p-4 sm:px-6 bg-[#404751]/70 flex items-center gap-2.5 border-b md:border-b-0 md:border-r border-[#404751]">
              <XCircle className="w-4 h-4 text-zinc-300 shrink-0" aria-hidden="true" />
              <h3 className="text-sm sm:text-base font-bold text-zinc-200">
                {COMPARISON_COPY.leftColumnHeader}
              </h3>
            </div>
            <div className="p-4 sm:px-6 bg-[#896f3d]/25 flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#d4b475] shrink-0" aria-hidden="true" />
              <h3 className="text-sm sm:text-base font-bold text-white">
                {COMPARISON_COPY.rightColumnHeader}
              </h3>
            </div>
          </div>

          <div className="divide-y divide-[#404751]">
            {COMPARISON_COPY.rows.map((row, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 md:grid-cols-2 items-stretch transition-colors hover:bg-[#404751]/40"
              >
                <div className="p-4 sm:px-6 flex items-start gap-3 border-b md:border-b-0 md:border-r border-[#404751]">
                  <span className="text-[11px] font-mono text-zinc-400 mt-0.5 tabular-nums">
                    0{idx + 1}
                  </span>
                  <div className="flex items-start gap-2.5">
                    <XCircle
                      className="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-1"
                      aria-hidden="true"
                    />
                    <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                      {row.withoutId360}
                    </p>
                  </div>
                </div>

                <div className="p-4 sm:px-6 flex items-start gap-3 bg-[#896f3d]/10">
                  <ArrowRight
                    className="w-3.5 h-3.5 text-[#d4b475] shrink-0 mt-1"
                    aria-hidden="true"
                  />
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="w-3.5 h-3.5 text-[#d4b475] shrink-0 mt-1"
                      aria-hidden="true"
                    />
                    <p className="text-xs sm:text-sm font-semibold text-white leading-relaxed">
                      {row.withId360}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

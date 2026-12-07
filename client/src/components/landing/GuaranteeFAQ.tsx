import React, { useState } from "react";
import { motion } from "framer-motion";
import { Shield, ChevronDown } from "lucide-react";
import { GUARANTEE_COPY, FAQ_COPY } from "@/data/landingData";

export default function GuaranteeFAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleItem = (idx: number) => {
    setOpenIndex((prev) => (prev === idx ? null : idx));
  };

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="relative bg-[#1a293f] py-12 lg:py-16 border-b border-[#404751]/70"
    >
      <div className="max-w-[1360px] mx-auto px-6 sm:px-8 space-y-12">
        <motion.div
          initial={false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.45 }}
          className="bg-[#404751]/65 border-2 border-[#896f3d] rounded-xl p-5 sm:p-6 shadow-[0_0_35px_-16px_rgba(137,111,61,0.35)]"
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-5">
            <div className="w-12 h-12 rounded-xl bg-[#896f3d]/25 border border-[#896f3d] flex items-center justify-center text-[#e5cfa3] shrink-0">
              <Shield className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="space-y-1.5">
              <div className="text-[11px] font-mono font-semibold tracking-wider text-[#d4b475]">
                07 · RISCO ZERO · COMPROMISSO DE PRECISÃO
              </div>
              <p className="text-xs sm:text-sm text-white leading-relaxed font-medium">
                {GUARANTEE_COPY.fullText}
              </p>
            </div>
          </div>
        </motion.div>

        <div>
          <div className="mb-6">
            <div className="text-[11px] font-mono font-semibold tracking-wider text-[#d4b475] mb-2">
              08 · DÚVIDAS FREQUENTES
            </div>
            <h2
              id="faq-heading"
              className="text-xl sm:text-2xl font-extrabold tracking-tight text-white"
            >
              Perguntas Frequentes sobre a Auditoria ID360
            </h2>
          </div>

          <div className="space-y-3">
            {FAQ_COPY.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={item.id}
                  className="bg-[#404751]/55 border border-[#404751] rounded-xl overflow-hidden transition-colors hover:border-[#896f3d]"
                >
                  <h3>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${item.id}`}
                      onClick={() => toggleItem(idx)}
                      className="w-full flex items-center justify-between gap-4 p-4 sm:p-5 text-left text-sm sm:text-base font-bold text-white hover:text-[#e5cfa3] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#896f3d]"
                    >
                      <span>{item.question}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#d4b475] shrink-0 transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </h3>

                  {isOpen && (
                    <div
                      id={`faq-panel-${item.id}`}
                      role="region"
                      className="px-4 sm:px-5 pb-4 pt-3 text-xs sm:text-sm text-zinc-200 leading-relaxed border-t border-[#404751] bg-[#1a293f]/50"
                    >
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

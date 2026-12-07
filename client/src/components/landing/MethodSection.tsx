import React from "react";
import { motion } from "framer-motion";
import { ScanFace, Briefcase, GitMerge, CalendarCheck2, CheckCircle2 } from "lucide-react";
import { METHOD_COPY } from "@/data/landingData";

const PILLAR_ICONS = [ScanFace, Briefcase, GitMerge, CalendarCheck2];

export default function MethodSection() {
  return (
    <section
      id="metodo"
      aria-labelledby="method-heading"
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
            02 · ENGENHARIA COMPORTAMENTAL
          </div>
          <h2
            id="method-heading"
            className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-white [text-wrap:balance] mb-2.5"
          >
            {METHOD_COPY.title}
          </h2>
          <p className="text-sm sm:text-base text-zinc-200 leading-relaxed">
            {METHOD_COPY.subtitle}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
          {METHOD_COPY.pillars.map((pillar, index) => {
            const IconComponent = PILLAR_ICONS[index] || ScanFace;
            return (
              <motion.article
                key={pillar.id}
                initial={false}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.4, delay: index * 0.06 }}
                className="bg-[#404751]/55 border border-[#404751] hover:border-[#896f3d] rounded-xl p-5 transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-3.5">
                    <div className="w-9 h-9 rounded-lg bg-[#896f3d]/20 border border-[#896f3d]/60 flex items-center justify-center text-[#d4b475]">
                      <IconComponent className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <span className="text-[11px] font-mono font-semibold text-[#d4b475] tabular-nums">
                      PILAR {pillar.number}
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-white mb-1.5">
                    {pillar.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed">
                    {pillar.description}
                  </p>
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
          className="bg-[#404751]/45 border border-[#404751] rounded-xl p-5 sm:p-7"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div>
                <div className="text-[11px] font-mono font-semibold tracking-wider text-[#d4b475] mb-1">
                  03 · ENTREGÁVEIS IMEDIATOS
                </div>
                <h3 className="text-lg sm:text-xl font-extrabold text-white tracking-tight">
                  {METHOD_COPY.deliverablesTitle}
                </h3>
              </div>

              <ul className="space-y-3">
                {METHOD_COPY.deliverables.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 bg-[#1a293f] border border-[#404751] rounded-lg p-3.5"
                  >
                    <CheckCircle2
                      className="w-4 h-4 text-[#d4b475] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed">
                      <strong className="font-bold text-white">{item.title}</strong>{" "}
                      <span>{item.detail}</span>
                    </p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-5 flex flex-col justify-between bg-[#1a293f] border border-[#896f3d]/60 rounded-xl overflow-hidden shadow-lg">
              <div className="relative h-56 sm:h-64 w-full bg-[#1a293f]">
                <img
                  src="/assets/aistudio/IMG_2435_7de5c15d.PNG"
                  alt="Auditoria Executiva e Psicoemocional ID360"
                  className="w-full h-full object-cover object-top"
                  referrerPolicy="no-referrer"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#1a293f] via-[#1a293f]/30 to-transparent"
                />
                <div className="absolute bottom-3 left-4 right-4">
                  <div className="text-[10px] font-mono font-semibold text-[#d4b475]">
                    CALIBRAÇÃO ANTI-MANIPULAÇÃO
                  </div>
                  <p className="text-xs sm:text-sm font-semibold text-white mt-0.5">
                    128 Vetores Analisados · Dossiê PDF + Rota 30-60-90
                  </p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

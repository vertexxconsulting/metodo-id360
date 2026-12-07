import React from "react";
import { motion } from "framer-motion";
import { Check, Sparkles, ArrowRight, ShieldCheck } from "lucide-react";
import { PRICING_COPY } from "@/data/landingData";
import { trackInitiateCheckout } from "@/components/AnalyticsTracker";

export default function PricingSection({ checkoutUrl }: { checkoutUrl?: string }) {
  const finalCheckoutUrl = checkoutUrl || PRICING_COPY.checkoutUrl;

  return (
    <section
      id="checkout"
      aria-labelledby="pricing-heading"
      className="relative bg-[#1a293f] py-12 lg:py-16 border-b border-[#404751]/70"
    >
      <div className="max-w-5xl mx-auto px-6 sm:px-8">
        <motion.div
          initial={false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.4 }}
          className="text-center max-w-2xl mx-auto mb-8"
        >
          <div className="text-[11px] font-mono font-semibold tracking-wider text-[#d4b475] mb-2">
            06 · INVESTIMENTO & ACESSO IMEDIATO
          </div>
          <h2
            id="pricing-heading"
            className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-white [text-wrap:balance]"
          >
            Destrave sua Auditoria Comportamental ID360 Completa
          </h2>
        </motion.div>

        <motion.article
          initial={false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.45 }}
          className="relative bg-[#404751]/75 border-2 border-[#896f3d] rounded-xl p-5 sm:p-7 shadow-[0_0_45px_-12px_rgba(137,111,61,0.45)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-[#404751]">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold text-[#d4b475] mb-1">
                <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{PRICING_COPY.plan.badge}</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-white">
                {PRICING_COPY.plan.name}
              </h3>
            </div>

            <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold text-[#e5cfa3]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#d4b475] shrink-0" aria-hidden="true" />
              <span>GARANTIA DE 7 DIAS</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center mb-6">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-xs sm:text-sm text-zinc-100 font-medium leading-relaxed">
                {PRICING_COPY.plan.description}
              </p>

              <ul className="space-y-2.5">
                {PRICING_COPY.plan.features.map((feat, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-white">
                    <Check
                      className="w-4 h-4 text-[#d4b475] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-5 bg-[#1a293f] border border-[#896f3d] rounded-xl p-4 sm:p-5 text-center font-mono tabular-nums space-y-1.5 shadow-lg">
              <div className="text-[11px] text-[#d4b475] font-semibold uppercase tracking-wider">
                Investimento Único:
              </div>
              <div className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight py-0.5">
                {PRICING_COPY.plan.priceText}
              </div>
              <div className="text-[11px] text-zinc-300 font-sans">
                {PRICING_COPY.plan.paymentNote}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <a
              href={finalCheckoutUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackInitiateCheckout()}
              className="group w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-xs sm:text-sm font-bold text-white bg-[#896f3d] hover:bg-[#9e8147] rounded-xl shadow-[0_0_24px_-4px_rgba(137,111,61,0.85)] hover:shadow-[0_0_32px_-2px_rgba(137,111,61,1)] transition-all duration-150 hover:scale-[1.01] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#896f3d]"
            >
              <span>{PRICING_COPY.ctaButton}</span>
              <ArrowRight
                className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1 shrink-0"
                aria-hidden="true"
              />
            </a>
            <p className="text-[11px] text-center text-[#e5cfa3] font-medium">
              {PRICING_COPY.scarcityNote}
            </p>
          </div>
        </motion.article>
      </div>
    </section>
  );
}

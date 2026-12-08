import React from "react";
import { motion } from "framer-motion";
import { ArrowRight, Check, Clock, CreditCard, QrCode, ShieldCheck, Sparkles } from "lucide-react";
import { PRICING_COPY, getWeeklyOfferDeadlineLabel } from "@/data/landingData";
import { trackInitiateCheckout } from "@/components/AnalyticsTracker";

export default function PricingSection({
  checkoutUrl,
  offerDeadlineText,
}: {
  checkoutUrl?: string;
  offerDeadlineText?: string;
}) {
  const finalCheckoutUrl = checkoutUrl || PRICING_COPY.checkoutUrl;
  const deadlineLabel = getWeeklyOfferDeadlineLabel(offerDeadlineText);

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
          className="relative bg-[#404751]/75 border-2 border-[#896f3d] rounded-2xl p-5 sm:p-8 shadow-[0_0_45px_-12px_rgba(137,111,61,0.45)] space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#404751]">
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

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Value Stack Column */}
            <div className="lg:col-span-7 space-y-4">
              <p className="text-xs sm:text-sm text-zinc-100 font-medium leading-relaxed">
                {PRICING_COPY.plan.description}
              </p>

              <div className="bg-[#1a293f]/90 border border-[#404751] rounded-xl p-4 space-y-2.5">
                <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#d4b475] pb-1 border-b border-[#404751]">
                  O que você levaria separado:
                </div>
                {PRICING_COPY.valueBreakdown.map((row) => (
                  <div
                    key={row.item}
                    className="flex items-start justify-between gap-3 text-xs sm:text-sm"
                  >
                    <span className="flex items-start gap-2 text-zinc-100">
                      <Check
                        className="w-4 h-4 text-[#d4b475] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{row.item}</span>
                    </span>
                    <span className="font-mono text-zinc-400 line-through whitespace-nowrap shrink-0">
                      {row.anchorPrice}
                    </span>
                  </div>
                ))}
                <div className="pt-2.5 border-t border-[#404751] flex items-center justify-between text-xs sm:text-sm font-bold">
                  <span className="text-zinc-200">Valor total dos entregáveis separados:</span>
                  <span className="font-mono text-zinc-300 line-through">
                    {PRICING_COPY.totalSeparateValue}
                  </span>
                </div>
              </div>
            </div>

            {/* Anchor Price Box + Payment Badges */}
            <div className="lg:col-span-5 bg-[#1a293f] border-2 border-[#896f3d] rounded-xl p-5 sm:p-6 text-center space-y-3 shadow-lg">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono font-bold bg-[#896f3d]/25 text-[#e5cfa3] border border-[#896f3d]">
                ECONOMIZE R$ 241,00 HOJE
              </div>

              <div className="space-y-0.5 pt-1">
                <div className="text-sm font-mono text-zinc-400">
                  De <span className="line-through">{PRICING_COPY.previousPriceText}</span> por apenas:
                </div>
                <div className="text-4xl sm:text-5xl font-extrabold font-mono text-white tracking-tight py-1 tabular-nums">
                  {PRICING_COPY.plan.priceText}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#404751]/70 border border-[#404751] text-[11px] font-semibold text-white">
                  <QrCode className="w-3.5 h-3.5 text-[#d4b475]" aria-hidden="true" />
                  Pix (imediato)
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#404751]/70 border border-[#404751] text-[11px] font-semibold text-white">
                  <CreditCard className="w-3.5 h-3.5 text-[#d4b475]" aria-hidden="true" />
                  Cartão de Crédito
                </span>
              </div>

              <div className="text-[11px] text-zinc-300 leading-relaxed">
                {PRICING_COPY.plan.paymentNote}
              </div>
            </div>
          </div>

          <div className="space-y-2.5 pt-1">
            <a
              href={finalCheckoutUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackInitiateCheckout()}
              className="group w-full inline-flex items-center justify-center gap-2 px-5 py-4 text-sm sm:text-base font-extrabold text-white bg-[#896f3d] hover:bg-[#9e8147] rounded-xl shadow-[0_0_24px_-4px_rgba(137,111,61,0.85)] hover:shadow-[0_0_32px_-2px_rgba(137,111,61,1)] transition-all duration-150 hover:scale-[1.01] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#896f3d]"
            >
              <span>{PRICING_COPY.ctaButton}</span>
              <ArrowRight
                className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1 shrink-0"
                aria-hidden="true"
              />
            </a>
            <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[11px] text-[#e5cfa3] font-medium text-center">
              <Clock className="w-3.5 h-3.5 text-[#d4b475] shrink-0" aria-hidden="true" />
              <span>{deadlineLabel}</span>
              <span aria-hidden="true" className="hidden sm:inline text-[#404751]">
                ·
              </span>
              <span className="text-zinc-300">{PRICING_COPY.scarcityNote}</span>
            </div>
          </div>
        </motion.article>
      </div>
    </section>
  );
}

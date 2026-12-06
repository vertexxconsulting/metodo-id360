import React from "react";
import { trpc } from "@/lib/trpc";
import Hero from "@/components/landing/Hero";
import ProblemSection from "@/components/landing/ProblemSection";
import MethodSection from "@/components/landing/MethodSection";
import BonusSection from "@/components/landing/BonusSection";
import ComparisonSection from "@/components/landing/ComparisonSection";
import PricingSection from "@/components/landing/PricingSection";
import GuaranteeFAQ from "@/components/landing/GuaranteeFAQ";
import Footer from "@/components/landing/Footer";

export default function LandingPage() {
  const settingsQuery = trpc.settings.getPublic.useQuery(undefined, {
    retry: false,
    refetchOnWindowFocus: false,
  });

  return (
    <main className="min-h-screen bg-[#1a293f] text-zinc-100 font-[var(--font-jakarta)] antialiased selection:bg-[#896f3d] selection:text-white overflow-x-hidden">
      <Hero />
      <ProblemSection />
      <MethodSection />
      <BonusSection />
      <ComparisonSection />
      <PricingSection checkoutUrl={settingsQuery.data?.hotmartCheckoutUrl} />
      <GuaranteeFAQ />
      <Footer supportEmail={settingsQuery.data?.supportEmail} />
    </main>
  );
}

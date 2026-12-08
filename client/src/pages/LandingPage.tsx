import React from "react";
import { trpc } from "@/lib/trpc";
import Hero from "@/components/landing/Hero";
import ProblemSection from "@/components/landing/ProblemSection";
import MethodSection from "@/components/landing/MethodSection";
import SocialProofSection from "@/components/landing/SocialProofSection";
import AuthorSection from "@/components/landing/AuthorSection";
import BonusSection from "@/components/landing/BonusSection";
import ComparisonSection from "@/components/landing/ComparisonSection";
import PricingSection from "@/components/landing/PricingSection";
import GuaranteeFAQ from "@/components/landing/GuaranteeFAQ";
import Footer from "@/components/landing/Footer";
import AnalyticsTracker from "@/components/AnalyticsTracker";

export default function LandingPage() {
  const settingsQuery = trpc.settings.getPublic.useQuery(undefined, {
    retry: false,
    refetchOnWindowFocus: false,
  });

  return (
    <main className="min-h-screen bg-[#1a293f] text-zinc-100 font-[var(--font-jakarta)] antialiased selection:bg-[#896f3d] selection:text-white overflow-x-hidden">
      <AnalyticsTracker
        metaPixelId={settingsQuery.data?.metaPixelId}
        gtmId={settingsQuery.data?.gtmId}
        pageType="landing"
      />
      <Hero
        heroVideoUrl={settingsQuery.data?.heroVideoUrl}
        offerDeadlineText={settingsQuery.data?.offerDeadlineText}
      />
      <ProblemSection />
      <MethodSection />
      <SocialProofSection />
      <AuthorSection />
      <BonusSection />
      <ComparisonSection />
      <PricingSection
        checkoutUrl={settingsQuery.data?.hotmartCheckoutUrl}
        offerDeadlineText={settingsQuery.data?.offerDeadlineText}
      />
      <GuaranteeFAQ />
      <Footer supportEmail={settingsQuery.data?.supportEmail} />
    </main>
  );
}

import React from "react";
import { CheckCircle2, KeyRound, Mail, ShieldCheck, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import AnalyticsTracker from "@/components/AnalyticsTracker";

export default function ThankYouPage() {
  const settingsQuery = trpc.settings.getPublic.useQuery(undefined, {
    retry: false,
  });
  const supportEmail = settingsQuery.data?.supportEmail || "suporte@patrickteixeira.com";

  return (
    <main className="min-h-screen bg-[#1a293f] text-zinc-100 flex items-center justify-center px-4 py-12">
      <AnalyticsTracker
        metaPixelId={settingsQuery.data?.metaPixelId}
        gtmId={settingsQuery.data?.gtmId}
        pageType="thankyou"
      />
      <div className="max-w-xl w-full bg-[#404751]/55 border-2 border-[#896f3d] rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="flex items-center justify-between border-b border-[#404751] pb-4">
          <img
            src="/assets/aistudio/logo_a7834b7c.png"
            alt="Método ID360"
            className="h-8 w-auto object-contain"
          />
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono font-bold bg-[#896f3d]/25 text-[#e5cfa3] border border-[#896f3d]">
            <CheckCircle2 className="w-3.5 h-3.5" /> COMPRA CONFIRMADA
          </span>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Bem-vindo(a) ao Diagnóstico ID360
          </h1>
          <p className="text-sm text-zinc-200 leading-relaxed">
            Seu pagamento na Hotmart está sendo processado e nossa plataforma já enviou dois e-mails separados para a caixa de entrada cadastrada na compra:
          </p>
        </div>

        <div className="space-y-3">
          <div className="bg-[#1a293f] border border-[#404751] rounded-xl p-4 flex items-start gap-3">
            <Mail className="w-5 h-5 text-[#d4b475] shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm">
              <strong className="text-white block">1. E-mail de Boas-Vindas (boasvindas@patrickteixeira.com)</strong>
              <span className="text-zinc-300">
                Orientações rápidas de preparação para obter precisão máxima nas 128 afirmações.
              </span>
            </div>
          </div>

          <div className="bg-[#1a293f] border border-[#896f3d]/70 rounded-xl p-4 flex items-start gap-3">
            <KeyRound className="w-5 h-5 text-[#d4b475] shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm">
              <strong className="text-white block">2. E-mail com Senha Única de Acesso (acesso@patrickteixeira.com)</strong>
              <span className="text-zinc-300">
                Contém a senha exclusiva gerada aleatoriamente para a sua compra. Confira também a pasta de Spam ou Promoções.
              </span>
            </div>
          </div>
        </div>

        <div className="bg-[#1a293f]/80 border border-[#404751] rounded-xl p-4 flex items-start gap-3 text-xs text-zinc-300">
          <ShieldCheck className="w-4 h-4 text-[#d4b475] shrink-0 mt-0.5" />
          <span>
            Por segurança, sua licença é vinculada a <strong>1 IP e 1 dispositivo</strong> no primeiro acesso. Precisa de ajuda? Escreva para{" "}
            <a href={`mailto:${supportEmail}`} className="text-[#d4b475] font-semibold underline">
              {supportEmail}
            </a>.
          </span>
        </div>

        <Link
          href="/acesso"
          className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#896f3d] hover:bg-[#9e8147] text-white font-bold text-sm transition shadow-lg"
        >
          <span>Ir para a Área de Acesso ID360</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </main>
  );
}

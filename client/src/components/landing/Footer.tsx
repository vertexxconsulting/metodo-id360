import React, { useState } from "react";
import { ArrowRight, X } from "lucide-react";
import { FOOTER_COPY } from "@/data/landingData";

export default function Footer({ supportEmail = "suporte@patrickteixeira.com" }: { supportEmail?: string }) {
  const [activeModal, setActiveModal] = useState<string | null>(null);

  const policyContent: Record<string, { title: string; body: string }> = {
    termos: {
      title: "Termos de Uso — Plataforma ID360",
      body: "O acesso à Plataforma ID360 é individual, vinculado a 1 IP e 1 dispositivo, e intransferível. O questionário de 128 vetores (64 pessoais e 64 executivos) e o Dossiê Analítico Completo em PDF destinam-se exclusivamente ao autoconhecimento e desenvolvimento executivo do titular, contando com garantia incondicional de reembolso integral em até 7 dias corridos após a compra.",
    },
    privacidade: {
      title: "Política de Privacidade e Sigilo de Dados (LGPD)",
      body: "Todas as respostas fornecidas nos 64 vetores pessoais e 64 vetores executivos são processadas de forma criptografada e estritamente confidencial. Seus resultados jamais são compartilhados com terceiros ou departamentos de Recursos Humanos sem sua autorização expressa.",
    },
    suporte: {
      title: "Central de Suporte ao Executivo ID360",
      body: `Para dúvidas sobre o acesso à plataforma, emissão do seu Dossiê em PDF ou reinício de diagnóstico, nossa equipe atende pelo e-mail ${supportEmail}. Os dois livros digitais bônus inclusos na compra são entregues diretamente pela plataforma da Hotmart.`,
    },
  };

  return (
    <>
      <footer className="bg-[#1a293f] pt-10 pb-20 md:pb-10 border-t border-[#404751]">
        <div className="max-w-[1560px] mx-auto px-6 sm:px-8 flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-col gap-1.5">
              <div className="relative h-8 w-28 overflow-hidden">
                <img
                  src="/assets/aistudio/logo_a7834b7c.png"
                  alt="ID360"
                  className="w-full h-full object-contain object-left"
                  referrerPolicy="no-referrer"
                />
              </div>
              <p className="text-xs text-zinc-300">
                Teste Comportamental ID360 · Auditoria Psicoemocional e Executiva
              </p>
            </div>

            <nav
              aria-label="Links institucionais e legais"
              className="flex flex-wrap items-center gap-5 text-xs font-medium text-zinc-300"
            >
              {FOOTER_COPY.links.map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => setActiveModal(link.id)}
                  className="hover:text-[#d4b475] transition-colors cursor-pointer whitespace-nowrap shrink-0 underline-offset-4 hover:underline"
                >
                  {link.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="pt-4 border-t border-[#404751] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-zinc-300">
            <p>{FOOTER_COPY.disclaimer}</p>
            <p>© 2026 Patrick Teixeira · Método ID360. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>

      {activeModal && policyContent[activeModal] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="footer-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
        >
          <div className="bg-[#404751] border border-[#896f3d] rounded-xl max-w-md w-full p-5 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between gap-3 border-b border-zinc-600 pb-2.5">
              <h3 id="footer-modal-title" className="text-sm font-bold text-white">
                {policyContent[activeModal].title}
              </h3>
              <button
                type="button"
                aria-label="Fechar janela"
                onClick={() => setActiveModal(null)}
                className="p-1 text-zinc-300 hover:text-white rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <p className="text-xs sm:text-sm text-zinc-100 leading-relaxed">
              {policyContent[activeModal].body}
            </p>
            <div className="pt-1 flex justify-end">
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="px-3.5 py-1.5 text-xs font-semibold bg-[#896f3d] text-white rounded-lg hover:bg-[#9e8147] cursor-pointer"
              >
                Entendi
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#1a293f]/95 backdrop-blur-md border-t border-[#404751] px-4 py-2 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[10px] font-mono font-semibold text-[#d4b475] truncate">
            DE R$ 197 POR R$ 47 · PIX OU CARTÃO
          </div>
          <div className="text-xs font-bold text-white truncate">
            ID360 + Dossiê PDF + 2 Livros Bônus
          </div>
        </div>
        <a
          href="#checkout"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-[#896f3d] hover:bg-[#9e8147] rounded-lg shadow-[0_0_20px_-4px_rgba(137,111,61,0.85)] whitespace-nowrap shrink-0"
        >
          <span>Diagnóstico — R$ 47</span>
          <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        </a>
      </div>
    </>
  );
}

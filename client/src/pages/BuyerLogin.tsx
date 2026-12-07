import React, { useEffect, useState } from "react";
import { AlertTriangle, ArrowRight, Eye, EyeOff, KeyRound, Lock, Mail, RefreshCw, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { useLocation } from "wouter";
import { getOrCreateDeviceId } from "@/lib/device";
import { trpc } from "@/lib/trpc";

export default function BuyerLogin() {
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const utils = trpc.useUtils();
  const settingsQuery = trpc.settings.getPublic.useQuery(undefined, { retry: false });
  const meQuery = trpc.buyer.me.useQuery(undefined, {
    retry: false,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const emailParam = params.get("email");
    if (emailParam && emailParam.includes("@")) {
      setEmail((prev) => prev || emailParam.trim());
    }
  }, []);

  useEffect(() => {
    if (meQuery.data) {
      setLocation("/diagnostico");
    }
  }, [meQuery.data, setLocation]);

  const loginMutation = trpc.buyer.login.useMutation({
    onSuccess: async (res) => {
      setErrorBanner(null);
      await utils.buyer.me.invalidate();
      utils.buyer.me.setData(undefined, res.buyer);
      toast.success("Acesso liberado! Carregando seu Diagnóstico ID360.");
      setLocation("/diagnostico");
    },
    onError: (err) => {
      setErrorBanner(err.message);
      toast.error(err.message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorBanner(null);
    if (!email.trim() || !password.trim()) {
      setErrorBanner("Informe o e-mail da compra e a senha exclusiva enviada para você.");
      return;
    }
    loginMutation.mutate({
      email: email.trim(),
      password: password.trim(),
      deviceId: getOrCreateDeviceId(),
    });
  };

  const supportEmail = settingsQuery.data?.supportEmail || "suporte@patrickteixeira.com";

  return (
    <main className="min-h-screen bg-[#1a293f] text-zinc-100 flex flex-col justify-between px-4 py-8 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_45%_at_50%_-10%,rgba(137,111,61,0.22),transparent_70%)]"
      />

      <div className="relative z-10 max-w-md w-full mx-auto my-auto">
        <div className="flex items-center justify-center mb-6">
          <img
            src="/assets/aistudio/logo_a7834b7c.png"
            alt="Método ID360"
            className="h-10 w-auto object-contain"
          />
        </div>

        <div className="bg-[#404751]/55 border-2 border-[#896f3d] rounded-2xl p-6 sm:p-8 shadow-2xl backdrop-blur-sm space-y-5">
          <div className="space-y-1.5 text-center">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-[#d4b475]">
              <Lock className="w-3.5 h-3.5" /> PORTAL EXCLUSIVO DO ALUNO
            </div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">
              Acessar Diagnóstico ID360
            </h1>
            <p className="text-xs text-zinc-300 leading-relaxed">
              Entre com o e-mail utilizado na Hotmart e a senha única gerada para a sua compra.
            </p>
          </div>

          {errorBanner && (
            <div className="bg-[#3d1720] border border-[#eab8c0]/40 rounded-xl p-3.5 text-xs text-rose-100 flex items-start gap-2.5 leading-relaxed">
              <AlertTriangle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
              <span>{errorBanner}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-200 mb-1.5">
                E-mail da compra
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu@email.com"
                  className="w-full bg-[#1a293f] border border-[#404751] focus:border-[#896f3d] rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-200 mb-1.5">
                Senha única (enviada por e-mail)
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="ID360-XXXXXXXXXX"
                  className="w-full bg-[#1a293f] border border-[#404751] focus:border-[#896f3d] rounded-xl pl-10 pr-11 py-3 text-sm text-white font-mono placeholder:text-zinc-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white cursor-pointer"
                  aria-label="Alternar visibilidade da senha"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loginMutation.isPending}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-[#896f3d] hover:bg-[#9e8147] text-white font-bold text-sm transition shadow-lg disabled:opacity-60 cursor-pointer"
            >
              {loginMutation.isPending ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Validando acesso e dispositivo...</span>
                </>
              ) : (
                <>
                  <span>Entrar no Diagnóstico ID360</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="bg-[#1a293f]/80 border border-[#404751] rounded-xl p-3.5 text-[11px] text-zinc-300 space-y-1.5 leading-relaxed">
            <div className="flex items-center gap-1.5 text-[#d4b475] font-bold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Proteção Anti-Compartilhamento Ativa</span>
            </div>
            <p className="m-0">
              Ao entrar, sua licença é vinculada a <strong>1 endereço IP e 1 dispositivo</strong>. Tentativas em outros aparelhos ou redes são bloqueadas e registradas.
            </p>
            <p className="m-0">
              Suporte ou troca de aparelho:{" "}
              <a
                href={`mailto:${supportEmail}`}
                className="text-[#d4b475] font-semibold underline"
              >
                {supportEmail}
              </a>
            </p>
          </div>
        </div>
      </div>

      <footer className="relative z-10 text-center text-[11px] text-zinc-400 pt-6">
        Método ID360 · Auditoria Psicoemocional e Executiva · Patrick Teixeira
      </footer>
    </main>
  );
}

import React, { useEffect, useState } from "react";
import { AlertTriangle, ArrowRight, KeyRound, Mail, RefreshCw, ShieldCheck, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";

export default function AdminLogin() {
  const [, setLocation] = useLocation();
  const { user, loading, refresh } = useAuth();
  const utils = trpc.useUtils();

  const [mode, setMode] = useState<"login" | "bootstrap">("login");
  const [hasAdmin, setHasAdmin] = useState<boolean | null>(null);
  const [configError, setConfigError] = useState<string | null>(null);
  const [name, setName] = useState("Patrick Teixeira");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && user?.role === "admin") {
      setLocation("/interno");
    }
  }, [loading, user, setLocation]);

  useEffect(() => {
    fetch("/api/auth/admin-status", { credentials: "include" })
      .then(async (r) => {
        if (!r.ok) {
          throw new Error(`Erro ${r.status} ao verificar servidor de autenticação.`);
        }
        return r.json() as Promise<{
          hasAdmin?: boolean;
          databaseConfigured?: boolean;
          configError?: string;
        }>;
      })
      .then((data) => {
        setHasAdmin(Boolean(data.hasAdmin));
        if (data.configError) {
          setConfigError(data.configError);
        }
        if (data.hasAdmin === false) {
          setMode("bootstrap");
        }
      })
      .catch((err) => {
        setConfigError(
          err instanceof Error
            ? err.message
            : "Não foi possível conectar à API de autenticação."
        );
      });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const endpoint =
        mode === "bootstrap"
          ? "/api/auth/admin-bootstrap"
          : "/api/auth/admin-login";

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name: mode === "bootstrap" ? name.trim() : undefined,
          email: email.trim(),
          password,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };

      if (!response.ok) {
        const msg =
          data.error ||
          `Falha na autenticação administrativa (HTTP ${response.status}).`;
        setErrorMsg(msg);
        toast.error(msg);
        return;
      }

      await utils.auth.me.invalidate();
      await refresh();
      toast.success("Sessão administrativa autenticada via Neon Auth!");
      setLocation("/interno");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Erro de conexão.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#1a293f] text-zinc-100 flex flex-col justify-between px-4 py-8">
      <div className="max-w-md w-full mx-auto my-auto">
        <div className="flex items-center justify-center mb-6">
          <img
            src="/assets/aistudio/logo_a7834b7c.png"
            alt="Método ID360"
            className="h-10 w-auto object-contain"
          />
        </div>

        <div className="bg-[#404751]/55 border-2 border-[#896f3d] rounded-2xl p-6 sm:p-8 shadow-2xl space-y-5">
          <div className="space-y-1.5 text-center">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-[#d4b475]">
              <ShieldCheck className="w-3.5 h-3.5" /> NEON AUTH · ADMINISTRAÇÃO
            </div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">
              {mode === "bootstrap"
                ? "Cadastrar Administrador Master"
                : "Painel Administrativo ID360"}
            </h1>
            <p className="text-xs text-zinc-300 leading-relaxed">
              {mode === "bootstrap"
                ? "Crie sua conta administrativa master vinculada ao Neon Auth para gerenciar compradores, bônus e disparos."
                : "Acesso exclusivo à gestão do Método ID360, compradores Hotmart, segurança e Resend."}
            </p>
          </div>

          {configError && (
            <div className="bg-[#3d2914] border border-[#e5cfa3]/40 rounded-xl p-3 text-xs text-amber-100 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-[#d4b475] shrink-0 mt-0.5" />
              <span>{configError}</span>
            </div>
          )}

          {errorMsg && (
            <div className="bg-[#3d1720] border border-[#eab8c0]/40 rounded-xl p-3 text-xs text-rose-100">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "bootstrap" && (
              <div>
                <label className="block text-xs font-semibold text-zinc-200 mb-1.5">
                  Nome completo
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#1a293f] border border-[#404751] focus:border-[#896f3d] rounded-xl px-4 py-3 text-sm text-white focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-zinc-200 mb-1.5">
                E-mail do Administrador
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="contato@patrickteixeira.com"
                  className="w-full bg-[#1a293f] border border-[#404751] focus:border-[#896f3d] rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-200 mb-1.5">
                Senha (mínimo 8 caracteres)
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={8}
                  autoComplete={
                    mode === "bootstrap" ? "new-password" : "current-password"
                  }
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#1a293f] border border-[#404751] focus:border-[#896f3d] rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-[#896f3d] hover:bg-[#9e8147] text-white font-bold text-sm transition shadow-lg disabled:opacity-60 cursor-pointer"
            >
              {submitting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Autenticando...</span>
                </>
              ) : mode === "bootstrap" ? (
                <>
                  <UserPlus className="w-4 h-4" />
                  <span>Cadastrar Administrador Master</span>
                </>
              ) : (
                <>
                  <span>Entrar no Painel Interno</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="text-center pt-1">
            <button
              type="button"
              onClick={() =>
                setMode((m) => (m === "login" ? "bootstrap" : "login"))
              }
              className="text-xs text-[#d4b475] underline cursor-pointer bg-transparent"
            >
              {mode === "bootstrap"
                ? "Já possui cadastro? Fazer Login"
                : hasAdmin === false
                  ? "Primeiro acesso? Cadastrar Administrador Master"
                  : "Primeiro acesso ou e-mail master? Cadastrar Administrador"}
            </button>
          </div>
        </div>
      </div>

      <footer className="text-center text-[11px] text-zinc-400 pt-6">
        Método ID360 · Painel Administrativo Protegido por Neon Managed Auth
      </footer>
    </main>
  );
}

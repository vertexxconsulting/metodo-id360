import React, { useEffect } from "react";
import { AlertTriangle, Lock, RefreshCw } from "lucide-react";
import type { inferRouterOutputs } from "@trpc/server";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import type { AppRouter } from "../../../server/routers";

export type BuyerSessionData = inferRouterOutputs<AppRouter>["buyer"]["me"];

export default function BuyerProtectedRoute({
  children,
}: {
  children: (buyer: BuyerSessionData) => React.ReactNode;
}) {
  const [, setLocation] = useLocation();
  const meQuery = trpc.buyer.me.useQuery(undefined, {
    retry: false,
    refetchOnWindowFocus: true,
  });

  useEffect(() => {
    if (!meQuery.isLoading && (meQuery.isError || !meQuery.data)) {
      const timer = setTimeout(() => {
        setLocation("/acesso");
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [meQuery.isLoading, meQuery.isError, meQuery.data, setLocation]);

  if (meQuery.isLoading) {
    return (
      <main className="min-h-screen bg-[#1a293f] text-white flex flex-col items-center justify-center gap-3 px-4">
        <RefreshCw className="w-7 h-7 animate-spin text-[#d4b475]" />
        <span className="text-sm font-medium text-zinc-200">
          Verificando licença, IP e dispositivo autorizado...
        </span>
      </main>
    );
  }

  if (meQuery.isError || !meQuery.data) {
    return (
      <main className="min-h-screen bg-[#1a293f] text-white flex flex-col items-center justify-center gap-4 px-4 text-center">
        <div className="w-12 h-12 rounded-2xl bg-[#896f3d]/20 border border-[#896f3d] flex items-center justify-center text-[#d4b475]">
          {meQuery.error?.data?.code === "FORBIDDEN" ? (
            <AlertTriangle className="w-6 h-6" />
          ) : (
            <Lock className="w-6 h-6" />
          )}
        </div>
        <div className="max-w-md space-y-2">
          <h1 className="text-xl font-extrabold text-white">
            Acesso Exclusivo ID360
          </h1>
          <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
            {meQuery.error?.message ||
              "Autentique-se com seu e-mail e senha exclusiva para continuar."}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setLocation("/acesso")}
          className="px-5 py-2.5 rounded-xl bg-[#896f3d] hover:bg-[#9e8147] text-white text-xs font-bold cursor-pointer"
        >
          Ir para Tela de Logon
        </button>
      </main>
    );
  }

  return <>{children(meQuery.data)}</>;
}

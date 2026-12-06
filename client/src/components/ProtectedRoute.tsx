import React, { useEffect } from "react";
import { RefreshCw, ShieldAlert } from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";

export default function ProtectedRoute({
  children,
  role,
}: {
  children: React.ReactNode;
  role?: string;
}) {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!loading && !user) {
      setLocation("/admin/login");
    }
  }, [loading, user, setLocation]);

  if (loading) {
    return (
      <main className="app-shell internal-shell">
        <div className="internal-state">
          <RefreshCw className="spin" size={24} />
          <span>Verificando credenciais administrativas (Neon Auth)...</span>
        </div>
      </main>
    );
  }

  if (!user) {
    return null;
  }

  if (role && user.role !== role) {
    return (
      <main className="app-shell internal-shell">
        <div className="internal-state auth-state">
          <ShieldAlert size={34} className="text-[#896f3d]" />
          <h1>Acesso Restrito</h1>
          <p>
            Esta conta não possui permissão de administrador para acessar o painel interno.
          </p>
          <button
            type="button"
            className="secondary-btn"
            onClick={() => setLocation("/")}
          >
            Voltar para o Início
          </button>
        </div>
      </main>
    );
  }

  return <>{children}</>;
}

import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import LandingPage from "./pages/LandingPage";
import ThankYouPage from "./pages/ThankYouPage";
import BuyerLogin from "./pages/BuyerLogin";
import BuyerProtectedRoute from "./components/BuyerProtectedRoute";
import DiagnosticPortal from "./pages/DiagnosticPortal";
import AdminLogin from "./pages/AdminLogin";
import Internal from "./pages/Internal";
import ProtectedRoute from "./components/ProtectedRoute";

function RootEntry() {
  if (typeof window !== "undefined") {
    const host = window.location.hostname.toLowerCase();
    if (host.startsWith("acesso.")) {
      return <BuyerLogin />;
    }
    if (host.startsWith("metodo.")) {
      return (
        <ProtectedRoute role="admin">
          <Internal />
        </ProtectedRoute>
      );
    }
  }
  return <LandingPage />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={RootEntry} />
      <Route path="/obrigado" component={ThankYouPage} />
      <Route path="/acesso" component={BuyerLogin} />
      <Route path="/diagnostico">
        {() => (
          <BuyerProtectedRoute>
            {(buyer) => <DiagnosticPortal buyer={buyer} />}
          </BuyerProtectedRoute>
        )}
      </Route>
      <Route path="/id360">
        {() => (
          <BuyerProtectedRoute>
            {(buyer) => <DiagnosticPortal buyer={buyer} />}
          </BuyerProtectedRoute>
        )}
      </Route>
      <Route path="/admin/login" component={AdminLogin} />
      <Route path="/cadastro-admin" component={AdminLogin} />
      <Route path="/interno">
        {() => (
          <ProtectedRoute role="admin">
            <Internal />
          </ProtectedRoute>
        )}
      </Route>
      <Route path="/admin">
        {() => (
          <ProtectedRoute role="admin">
            <Internal />
          </ProtectedRoute>
        )}
      </Route>
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;

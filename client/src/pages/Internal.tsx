import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  Ban,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Copy,
  Database,
  Download,
  Eye,
  EyeOff,
  FileJson,
  FileText,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  MessageCircle,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Unlock,
  Upload,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { analyzeFull360 } from "@/data/id360Analysis";
import {
  ID360_REVIEW_PRESETS,
  ID360ReviewPreset,
} from "@/data/id360Presets";
import {
  buildStageExecutiveReport,
  generateFullID360EditorialReport,
  parseImportedEvaluationJSON,
} from "@/data/id360ReportEngine";
import { ID360EditorialReports } from "@/components/ID360EditorialReports";
import { BrandHeaderLogo } from "./DiagnosticPortal";

type AdminTab = "buyers" | "diagnostics" | "security" | "growth" | "settings";
type JsonRecord = Record<string, unknown>;

function parseJson(value: string): JsonRecord {
  try {
    return JSON.parse(value) as JsonRecord;
  } catch {
    return {};
  }
}

function printable(value: unknown) {
  if (value === null || value === undefined) return "Não informado";
  if (typeof value === "boolean") return value ? "Sim" : "Não";
  if (Array.isArray(value)) {
    if (value.length === 0) return "Nenhum";
    if (typeof value[0] === "object") {
      return value
        .map((v) =>
          v?.name ? `${v.name} (${v.index ?? v.mean ?? ""})` : JSON.stringify(v)
        )
        .join(", ");
    }
    return value.join(", ");
  }
  if (typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>);
    if (entries.length === 64) return `${entries.length} afirmações respondidas`;
    return entries.map(([k, v]) => `${k}: ${String(v)}`).join(" | ");
  }
  return String(value);
}

function DetailGroup({
  title,
  entries,
}: {
  title: string;
  entries: Array<[string, unknown]>;
}) {
  return (
    <section className="detail-group">
      <h3>{title}</h3>
      <div className="detail-list">
        {entries.map(([key, value]) => (
          <div className="detail-row" key={key}>
            <span>{key}</span>
            <strong>{printable(value)}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}

const STATUS_BADGE: Record<string, { label: string; cls: string }> = {
  ACTIVE: {
    label: "Ativo (Aguardando)",
    cls: "bg-[#eef1f5] text-[#1a293f] border-[#cbd2db]",
  },
  IN_PROGRESS: {
    label: "Em preenchimento",
    cls: "bg-[#faf7f0] text-[#896f3d] border-[#e2d5be]",
  },
  COMPLETED: {
    label: "Concluído (Travado)",
    cls: "bg-[#e8f4ee] text-[#1f5f3b] border-[#b7dfc9]",
  },
  BLOCKED: {
    label: "Bloqueado",
    cls: "bg-[#fbe9eb] text-[#8c1d2e] border-[#eab8c0]",
  },
  REFUNDED: {
    label: "Reembolsado",
    cls: "bg-[#fbe9eb] text-[#8c1d2e] border-[#eab8c0]",
  },
};

interface RevealedBuyerCredential {
  buyerName: string;
  email: string;
  phone?: string | null;
  transactionId: string;
  password: string;
  emailStatus?: "SENT" | "SIMULATED_NO_API_KEY" | "FAILED" | "SKIPPED";
}

interface BatchParsedBuyerItem {
  buyerName: string;
  buyerEmail: string;
  buyerPhone?: string;
  transactionId?: string;
}

function buildDirectPortalLink(portalDomain: string, email: string) {
  const cleanDomain = (portalDomain || "https://id360.patrickteixeira.com").replace(/\/$/, "");
  return `${cleanDomain}/acesso?email=${encodeURIComponent(email.trim().toLowerCase())}`;
}

function buildAccessMessage(params: {
  buyerName: string;
  buyerEmail: string;
  password: string;
  portalDomain: string;
}) {
  const firstName = params.buyerName.trim().split(/\s+/)[0] || "Participante";
  const link = buildDirectPortalLink(params.portalDomain, params.buyerEmail);
  return [
    `Olá, ${firstName}! Seu acesso exclusivo ao *Diagnóstico ID360* foi liberado.`,
    "",
    `🔗 *Link de acesso:* ${link}`,
    `📧 *E-mail:* ${params.buyerEmail}`,
    `🔑 *Senha única:* ${params.password}`,
    "",
    "⚠️ Importante: a licença é individual (fica vinculada ao seu primeiro IP e dispositivo utilizados no login).",
  ].join("\n");
}

function buildWhatsAppShareUrl(phone: string | null | undefined, message: string) {
  const digits = (phone || "").replace(/\D/g, "");
  if (digits.length >= 10) {
    const normalized =
      digits.length === 10 || digits.length === 11 ? `55${digits}` : digits;
    return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
  }
  return `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
}

function formatEmailDeliveryBadge(
  status?: RevealedBuyerCredential["emailStatus"]
) {
  switch (status) {
    case "SENT":
      return {
        label: "E-mail enviado via Resend",
        cls: "bg-[#e8f4ee] text-[#1f5f3b] border-[#b7dfc9]",
      };
    case "SIMULATED_NO_API_KEY":
      return {
        label: "Sem API Resend — envie pelo WhatsApp",
        cls: "bg-amber-100 text-amber-900 border-amber-300",
      };
    case "FAILED":
      return {
        label: "Falha no e-mail — envie pelo WhatsApp",
        cls: "bg-[#fbe9eb] text-[#8c1d2e] border-[#eab8c0]",
      };
    default:
      return {
        label: "Gerada para envio manual",
        cls: "bg-[#404751] text-[#e5cfa3] border-[#896f3d]/50",
      };
  }
}

function parseCsvLine(line: string, delimiter: string): string[] {
  const cols: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      cols.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  cols.push(current.trim());
  return cols;
}

function parseBatchBuyersInput(raw: string): BatchParsedBuyerItem[] {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) return [];

  const first = lines[0];
  const counts = [
    { d: ";", n: (first.match(/;/g) || []).length },
    { d: "\t", n: (first.match(/\t/g) || []).length },
    { d: ",", n: (first.match(/,/g) || []).length },
  ].sort((a, b) => b.n - a.n);
  const delimiter = counts[0].n > 0 ? counts[0].d : ";";

  const firstCols = parseCsvLine(first, delimiter).map((c) =>
    c
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
  );

  const hasHeader =
    !firstCols.some((c) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c)) &&
    firstCols.some(
      (c) =>
        c.includes("email") ||
        c.includes("e-mail") ||
        c.includes("nome") ||
        c.includes("comprador") ||
        c.includes("transac")
    );

  const findIdx = (predicates: string[]) =>
    firstCols.findIndex((h) => predicates.some((p) => h.includes(p)));

  const nameCol = hasHeader ? findIdx(["nome", "comprador", "cliente", "name"]) : -1;
  const emailCol = hasHeader ? findIdx(["e-mail", "email"]) : -1;
  const dddCol = hasHeader ? findIdx(["ddd"]) : -1;
  const phoneCol = hasHeader
    ? findIdx(["whatsapp", "celular", "telefone", "fone", "phone"])
    : -1;
  const txCol = hasHeader
    ? findIdx(["transac", "codigo da transacao", "transaction", "pedido", "cod"])
    : -1;

  const startIdx = hasHeader ? 1 : 0;
  const deduped = new Map<string, BatchParsedBuyerItem>();

  for (let i = startIdx; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i], delimiter);
    if (cols.length === 0) continue;

    let email = "";
    if (emailCol >= 0 && cols[emailCol]) {
      email = cols[emailCol].trim().toLowerCase();
    } else {
      const detectedEmail = cols.find((c) =>
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.trim())
      );
      email = detectedEmail ? detectedEmail.trim().toLowerCase() : "";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) continue;

    let name = nameCol >= 0 ? (cols[nameCol] || "").trim() : "";
    if (!name && !hasHeader) {
      const emailIdxInCols = cols.findIndex(
        (c) => c.trim().toLowerCase() === email
      );
      if (emailIdxInCols > 0) name = cols[0].trim();
    }
    if (!name || name.toLowerCase() === email) {
      name = email.split("@")[0];
    }

    let phone = "";
    if (phoneCol >= 0 && cols[phoneCol]) {
      const ddd = dddCol >= 0 && cols[dddCol] ? cols[dddCol].trim() : "";
      phone = ddd && !cols[phoneCol].includes(ddd)
        ? `${ddd}${cols[phoneCol].trim()}`
        : cols[phoneCol].trim();
    } else if (!hasHeader) {
      const emailIdxInCols = cols.findIndex(
        (c) => c.trim().toLowerCase() === email
      );
      const afterEmail = cols[emailIdxInCols + 1]?.trim() || "";
      if (afterEmail && /\d{8,}/.test(afterEmail.replace(/\D/g, ""))) {
        phone = afterEmail;
      }
    }

    let tx = txCol >= 0 && cols[txCol] ? cols[txCol].trim() : "";
    if (!tx && !hasHeader) {
      const txCandidate = cols.find((c) => /^HP\d+/i.test(c.trim()));
      if (txCandidate) tx = txCandidate.trim();
    }

    const dedupeKey = tx ? `${email}::${tx}` : email;
    deduped.set(dedupeKey, {
      buyerName: name.slice(0, 200),
      buyerEmail: email.slice(0, 320),
      buyerPhone: phone ? phone.slice(0, 64) : undefined,
      transactionId: tx ? tx.slice(0, 128) : undefined,
    });
  }

  return Array.from(deduped.values());
}

function exportGeneratedCredentialsCsv(
  items: RevealedBuyerCredential[],
  portalDomain: string
) {
  const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const header = [
    "Nome",
    "E-mail",
    "WhatsApp",
    "Transação",
    "Senha",
    "Link Direto",
    "Status E-mail",
  ].join(";");
  const rows = items.map((it) =>
    [
      esc(it.buyerName),
      esc(it.email),
      esc(it.phone || ""),
      esc(it.transactionId),
      esc(it.password),
      esc(buildDirectPortalLink(portalDomain, it.email)),
      esc(it.emailStatus || "SKIPPED"),
    ].join(";")
  );
  const csv = `\uFEFF${[header, ...rows].join("\n")}`;
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `acessos-id360-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function Internal() {
  const [, setLocation] = useLocation();
  const { user, loading, logout } = useAuth();
  const isAdmin = Boolean(user?.role === "admin");

  const [activeTab, setActiveTab] = useState<AdminTab>("buyers");
  const [selectedLeadId, setSelectedLeadId] = useState<number | null>(null);
  const [previewData, setPreviewData] = useState<{
    participant: string;
    email?: string;
    whatsapp?: string;
    answers: { pessoal: Record<string, number>; profissional: Record<string, number> };
    reflections: { pessoal: string; profissional: string };
    mode: "stage1_only" | "full_360";
    title: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Manual Buyer Center & Modal
  const [showManualModal, setShowManualModal] = useState(false);
  const [manualMode, setManualMode] = useState<"single" | "batch">("single");
  const [manualName, setManualName] = useState("");
  const [manualEmail, setManualEmail] = useState("");
  const [manualPhone, setManualPhone] = useState("");
  const [manualTransactionId, setManualTransactionId] = useState("");
  const [manualCustomPassword, setManualCustomPassword] = useState("");
  const [manualSendEmails, setManualSendEmails] = useState(true);
  const [batchText, setBatchText] = useState("");
  const [batchSendEmails, setBatchSendEmails] = useState(true);
  const batchFileInputRef = useRef<HTMLInputElement | null>(null);
  const [buyerSearch, setBuyerSearch] = useState("");
  const [revealedCredential, setRevealedCredential] =
    useState<RevealedBuyerCredential | null>(null);
  const [batchRevealedCredentials, setBatchRevealedCredentials] = useState<
    RevealedBuyerCredential[]
  >([]);

  // Queries
  const overviewQuery = trpc.admin.overview.useQuery(undefined, { enabled: isAdmin });
  const buyersQuery = trpc.admin.listBuyers.useQuery(undefined, { enabled: isAdmin });
  const leadsQuery = trpc.leads.list.useQuery(undefined, { enabled: isAdmin });
  const securityLogsQuery = trpc.admin.listSecurityLogs.useQuery(undefined, {
    enabled: isAdmin,
  });
  const emailLogsQuery = trpc.admin.listEmailLogs.useQuery(undefined, {
    enabled: isAdmin,
  });
  const adminSettingsQuery = trpc.settings.getAdmin.useQuery(undefined, {
    enabled: isAdmin,
  });
  const bonusBooksAdminQuery = trpc.admin.listBonusBooks.useQuery(undefined, {
    enabled: isAdmin,
  });

  // Settings Form State
  const [formSettings, setFormSettings] = useState({
    whatsappNumber: "",
    supportEmail: "suporte@patrickteixeira.com",
    purchaseSenderEmail: "Comercial ID360 <comercial@patrickteixeira.com>",
    welcomeSenderEmail: "Método ID360 <boasvindas@patrickteixeira.com>",
    accessSenderEmail: "Acesso ID360 <acesso@patrickteixeira.com>",
    supportSenderEmail: "Suporte ID360 <suporte@patrickteixeira.com>",
    securitySenderEmail: "Segurança ID360 <seguranca@patrickteixeira.com>",
    hotmartCheckoutUrl: "https://pay.hotmart.com/P108819690P",
    primaryDomain: "https://id360.patrickteixeira.com",
    rootDomain: "https://patrickteixeira.com",
    upsellEnabled: 1,
    upsellTitle: "Mentoria & Devolutiva Executiva Individual com Patrick Teixeira",
    upsellDescription:
      "Transforme o seu diagnóstico em execução acompanhada: destrave seus pontos de atrito pessoal e escale sua liderança nos próximos 90 dias.",
    upsellButtonText: "APLICAR PARA DEVOLUTIVA INDIVIDUAL",
    upsellUrl: "",
    metaPixelId: "",
    metaCapiToken: "",
    gtmId: "",
    heroVideoUrl: "",
    offerDeadlineText: "",
    hotmartHottok: "",
  });
  const [testEmailTo, setTestEmailTo] = useState("");
  const [showHottok, setShowHottok] = useState(false);

  useEffect(() => {
    if (adminSettingsQuery.data) {
      setFormSettings({
        whatsappNumber: adminSettingsQuery.data.whatsappNumber,
        supportEmail: adminSettingsQuery.data.supportEmail,
        purchaseSenderEmail: adminSettingsQuery.data.purchaseSenderEmail,
        welcomeSenderEmail: adminSettingsQuery.data.welcomeSenderEmail,
        accessSenderEmail: adminSettingsQuery.data.accessSenderEmail,
        supportSenderEmail: adminSettingsQuery.data.supportSenderEmail,
        securitySenderEmail: adminSettingsQuery.data.securitySenderEmail,
        hotmartCheckoutUrl: adminSettingsQuery.data.hotmartCheckoutUrl,
        primaryDomain: adminSettingsQuery.data.primaryDomain,
        rootDomain: adminSettingsQuery.data.rootDomain,
        upsellEnabled: adminSettingsQuery.data.upsellEnabled,
        upsellTitle: adminSettingsQuery.data.upsellTitle,
        upsellDescription: adminSettingsQuery.data.upsellDescription,
        upsellButtonText: adminSettingsQuery.data.upsellButtonText,
        upsellUrl: adminSettingsQuery.data.upsellUrl,
        metaPixelId: adminSettingsQuery.data.metaPixelId,
        metaCapiToken: adminSettingsQuery.data.metaCapiToken,
        gtmId: adminSettingsQuery.data.gtmId,
        heroVideoUrl: adminSettingsQuery.data.heroVideoUrl,
        offerDeadlineText: adminSettingsQuery.data.offerDeadlineText,
        hotmartHottok: adminSettingsQuery.data.hotmartHottok || "",
      });
    }
  }, [adminSettingsQuery.data]);

  const refreshAll = async () => {
    await Promise.all([
      overviewQuery.refetch(),
      buyersQuery.refetch(),
      leadsQuery.refetch(),
      securityLogsQuery.refetch(),
      emailLogsQuery.refetch(),
    ]);
  };

  // Mutations
  const createManualBuyer = trpc.admin.createManualBuyer.useMutation({
    onSuccess: async (res) => {
      setShowManualModal(false);
      setRevealedCredential({
        buyerName: res.buyerName,
        email: res.buyerEmail,
        phone: res.buyerPhone,
        transactionId: res.transactionId,
        password: res.generatedPassword,
        emailStatus: res.emailStatus,
      });
      setManualName("");
      setManualEmail("");
      setManualPhone("");
      setManualTransactionId("");
      setManualCustomPassword("");
      await refreshAll();
      toast.success(
        res.emailStatus === "SENT"
          ? "Acesso liberado e credenciais enviadas por e-mail!"
          : "Acesso liberado! Use o botão do WhatsApp ou Copiar Mensagem acima."
      );
    },
    onError: (err) => toast.error(err.message),
  });

  const createManualBuyersBatch = trpc.admin.createManualBuyersBatch.useMutation({
    onSuccess: async (res) => {
      setBatchRevealedCredentials(
        res.results.map((r) => ({
          buyerName: r.buyerName,
          email: r.buyerEmail,
          phone: r.buyerPhone,
          transactionId: r.transactionId,
          password: r.generatedPassword,
          emailStatus: r.emailStatus,
        }))
      );
      setBatchText("");
      await refreshAll();
      toast.success(`${res.count} acesso(s) liberado(s) em lote com sucesso!`);
    },
    onError: (err) => toast.error(err.message),
  });

  const resetDiagnostic = trpc.admin.resetBuyerDiagnostic.useMutation({
    onSuccess: async () => {
      await refreshAll();
      toast.success("Diagnóstico reiniciado e participante notificado por e-mail.");
    },
    onError: (err) => toast.error(err.message),
  });

  const unlockIpDevice = trpc.admin.unlockBuyerIpDevice.useMutation({
    onSuccess: async () => {
      await refreshAll();
      toast.success("Vínculo de IP e dispositivo liberado para novo logon.");
    },
    onError: (err) => toast.error(err.message),
  });

  const regeneratePassword = trpc.admin.regenerateBuyerPassword.useMutation({
    onSuccess: async (res) => {
      setRevealedCredential({
        buyerName: res.buyerName,
        email: res.buyerEmail,
        phone: res.buyerPhone,
        transactionId: res.transactionId,
        password: res.generatedPassword,
        emailStatus: res.emailStatus,
      });
      await refreshAll();
      toast.success(
        res.emailStatus === "SENT"
          ? `Nova senha gerada e enviada para ${res.buyerEmail}`
          : `Nova senha gerada: ${res.generatedPassword}`
      );
    },
    onError: (err) => toast.error(err.message),
  });

  const setBuyerStatus = trpc.admin.setBuyerStatus.useMutation({
    onSuccess: async () => {
      await refreshAll();
      toast.success("Status da licença atualizado.");
    },
    onError: (err) => toast.error(err.message),
  });

  const updateSettings = trpc.settings.update.useMutation({
    onSuccess: async () => {
      await adminSettingsQuery.refetch();
      toast.success("Configurações do sistema salvas no Neon Postgres.");
    },
    onError: (err) => toast.error(err.message),
  });

  const uploadBonusBook = trpc.admin.uploadBonusBook.useMutation({
    onSuccess: async () => {
      await bonusBooksAdminQuery.refetch();
      toast.success("Livro PDF bônus salvo no cofre privado com sucesso!");
    },
    onError: (err) => toast.error(err.message),
  });

  const runAbandonedRecovery = trpc.admin.runAbandonedRecovery.useMutation({
    onSuccess: async (res) => {
      await refreshAll();
      toast.success(
        `Recuperação concluída: ${res.sent24h} lembrete(s) 24h e ${res.sent48h} lembrete(s) 48h.`
      );
    },
    onError: (err) => toast.error(err.message),
  });

  const handleBonusPdfFile = (
    slug: "curando-almas-feridas" | "escada-invisivel",
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      toast.error("Envie apenas arquivos em formato PDF.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      uploadBonusBook.mutate({
        slug,
        fileName: file.name,
        base64Data: result,
      });
    };
    reader.readAsDataURL(file);
  };

  const sendTestEmail = trpc.admin.sendTestEmail.useMutation({
    onSuccess: async (res) => {
      await emailLogsQuery.refetch();
      if (res.status === "SENT") {
        toast.success("E-mail de teste enviado via Resend!");
      } else if (res.status === "SIMULATED_NO_API_KEY") {
        toast.info(
          "Disparo registrado em modo simulação (configure RESEND_API_KEY no ambiente para envio real)."
        );
      } else {
        toast.error(`Falha no envio: ${res.errorMessage}`);
      }
    },
    onError: (err) => toast.error(err.message),
  });

  const handleApplyPreset = (preset: ID360ReviewPreset) => {
    if (preset.rawLegacyJson) {
      const parsed = parseImportedEvaluationJSON(preset.rawLegacyJson);
      setPreviewData({
        participant: parsed.participant,
        email: parsed.email,
        whatsapp: parsed.whatsapp,
        answers: parsed.answers,
        reflections: parsed.reflections,
        mode: preset.stageState === "stage1_complete" ? "stage1_only" : "full_360",
        title: preset.title,
      });
    } else {
      setPreviewData({
        participant: preset.participant,
        email: preset.email,
        whatsapp: preset.whatsapp,
        answers: preset.answers,
        reflections: preset.reflections,
        mode: preset.stageState === "stage1_complete" ? "stage1_only" : "full_360",
        title: preset.title,
      });
    }
    toast.success(`Prévia administrativa aberta: ${preset.title}`);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = parseImportedEvaluationJSON(String(ev.target?.result || ""));
        setPreviewData({
          participant: parsed.participant,
          email: parsed.email,
          whatsapp: parsed.whatsapp,
          answers: parsed.answers,
          reflections: parsed.reflections,
          mode: parsed.professionalCount > 0 ? "full_360" : "stage1_only",
          title: `JSON Importado (${file.name})`,
        });
        toast.success("Relatório importado na área administrativa.");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Falha ao ler JSON.");
      } finally {
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
    };
    reader.readAsText(file);
  };

  const previewPersonalReport = useMemo(() => {
    if (!previewData) return null;
    return buildStageExecutiveReport(
      "pessoal",
      previewData.answers.pessoal,
      previewData.reflections.pessoal
    );
  }, [previewData]);

  const previewFullReport = useMemo(() => {
    if (!previewData || previewData.mode !== "full_360") return null;
    return generateFullID360EditorialReport(
      previewData.answers.pessoal,
      previewData.answers.profissional,
      previewData.reflections
    );
  }, [previewData]);

  const parsedBatchItems = useMemo(
    () => parseBatchBuyersInput(batchText),
    [batchText]
  );

  const filteredBuyers = useMemo(() => {
    const list = buyersQuery.data || [];
    const q = buyerSearch.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (b) =>
        b.buyerName.toLowerCase().includes(q) ||
        b.buyerEmail.toLowerCase().includes(q) ||
        (b.buyerPhone || "").toLowerCase().includes(q) ||
        b.hotmartTransactionId.toLowerCase().includes(q)
    );
  }, [buyersQuery.data, buyerSearch]);

  const handleBatchFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || "");
      const parsed = parseBatchBuyersInput(content);
      setBatchText(content);
      if (parsed.length > 0) {
        toast.success(`${parsed.length} comprador(es) detectado(s) no arquivo!`);
      } else {
        toast.error(
          "Não encontramos e-mails válidos nesse arquivo. Confira se há colunas de Nome e E-mail."
        );
      }
    };
    reader.readAsText(file, "UTF-8");
    if (batchFileInputRef.current) batchFileInputRef.current.value = "";
  };

  if (loading) {
    return (
      <main className="app-shell internal-shell">
        <div className="internal-state">
          <RefreshCw className="spin" size={22} />
          <span>Carregando acesso seguro...</span>
        </div>
      </main>
    );
  }

  const webhookUrl = `${formSettings.primaryDomain.replace(/\/$/, "")}/api/webhooks/hotmart`;

  return (
    <main className="app-shell internal-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />

      <header className="topbar internal-topbar no-print">
        <BrandHeaderLogo />
        <div className="internal-user flex items-center gap-3 text-xs text-slate-200">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck size={14} className="text-[#d6be8a]" />{" "}
            {user?.email || "Administrador"}
          </span>
          <button
            type="button"
            className="text-btn flex items-center gap-1"
            onClick={() => logout()}
          >
            <LogOut size={14} /> Sair
          </button>
        </div>
      </header>

      <section className="internal-wrap">
        <div className="internal-heading no-print">
          <div>
            <div className="eyebrow">
              <span className="eyebrow-dot success" /> Console Executivo · Método ID360
            </div>
            <h1>
              Gestão, Segurança & <em>Hotmart.</em>
            </h1>
            <p>
              Controle acessos vendidos na Hotmart, bloqueios de IP/dispositivo, pedidos de reinício, relatórios 360° e disparos separados do Resend.
            </p>
          </div>
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              className="secondary-btn whitespace-nowrap"
              onClick={() => setLocation("/")}
            >
              <ArrowLeft size={15} /> Ver Landing Page
            </button>
            <button
              type="button"
              className="primary-btn whitespace-nowrap"
              onClick={() => setShowManualModal(true)}
            >
              <Plus size={15} /> Liberar Acesso Manual
            </button>
          </div>
        </div>

        {/* Overview KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mt-7 no-print">
          <div className="internal-stat">
            <Users size={17} />
            <span>Licenças ID360</span>
            <strong>{overviewQuery.data?.totalBuyers ?? 0}</strong>
          </div>
          <div className="internal-stat">
            <CheckCircle2 size={17} />
            <span>Concluídos</span>
            <strong>{overviewQuery.data?.completedDiagnostics ?? 0}</strong>
          </div>
          <div className="internal-stat">
            <RotateCcw size={17} />
            <span>Pedidos de Reinício</span>
            <strong>{overviewQuery.data?.pendingResetRequests ?? 0}</strong>
          </div>
          <div className="internal-stat">
            <ShieldAlert size={17} />
            <span>Alertas IP/Dispositivo</span>
            <strong>{overviewQuery.data?.criticalSecurityAlerts ?? 0}</strong>
          </div>
        </div>

        {/* Revealed Credential Banner (Single) */}
        {revealedCredential && (() => {
          const emailBadge = formatEmailDeliveryBadge(revealedCredential.emailStatus);
          const accessMessage = buildAccessMessage({
            buyerName: revealedCredential.buyerName,
            buyerEmail: revealedCredential.email,
            password: revealedCredential.password,
            portalDomain: formSettings.primaryDomain,
          });
          const directLink = buildDirectPortalLink(
            formSettings.primaryDomain,
            revealedCredential.email
          );
          const whatsappUrl = buildWhatsAppShareUrl(
            revealedCredential.phone,
            accessMessage
          );

          return (
            <div className="no-print mt-5 p-5 rounded-2xl bg-[#1a293f] text-white border-2 border-[#896f3d] space-y-3 shadow-lg">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[#d4b475] font-mono font-bold uppercase text-[11px]">
                      ACESSO LIBERADO COM SUCESSO
                    </span>
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-md border ${emailBadge.cls}`}
                    >
                      {emailBadge.label}
                    </span>
                  </div>
                  <div className="text-sm">
                    <strong>{revealedCredential.buyerName}</strong>{" "}
                    <span className="text-zinc-300">
                      ({revealedCredential.email})
                    </span>
                    <span className="ml-2 font-mono text-[11px] text-[#e5cfa3]">
                      · Pedido: {revealedCredential.transactionId}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setRevealedCredential(null)}
                  className="p-1.5 text-zinc-300 hover:text-white cursor-pointer"
                  aria-label="Fechar aviso"
                >
                  <X size={17} />
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 bg-[#101a29] border border-[#404751] rounded-xl p-3.5 text-xs">
                <div>
                  <span className="text-zinc-400 block mb-1">Senha Exclusiva Gerada</span>
                  <code className="inline-block bg-[#404751] px-3 py-1 rounded-md font-mono text-sm font-bold text-white tracking-wider">
                    {revealedCredential.password}
                  </code>
                </div>
                <div>
                  <span className="text-zinc-400 block mb-1">Link Direto do Portal (e-mail já preenchido)</span>
                  <code className="block text-[#e5cfa3] font-mono text-[11px] break-all">
                    {directLink}
                  </code>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3.5 py-2 rounded-lg bg-[#1f7a4c] hover:bg-[#19633d] text-white text-xs font-bold flex items-center gap-1.5 no-underline"
                >
                  <MessageCircle size={14} /> Enviar pelo WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(accessMessage);
                    toast.success("Mensagem completa com link, e-mail e senha copiada!");
                  }}
                  className="px-3.5 py-2 rounded-lg bg-[#896f3d] hover:bg-[#a08249] text-white text-xs font-bold cursor-pointer flex items-center gap-1.5"
                >
                  <Copy size={13} /> Copiar Mensagem Completa
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(revealedCredential.password);
                    toast.success("Senha copiada!");
                  }}
                  className="px-3.5 py-2 rounded-lg bg-[#404751] hover:bg-[#525b68] text-white text-xs font-bold cursor-pointer flex items-center gap-1.5"
                >
                  <KeyRound size={13} /> Copiar Só Senha
                </button>
              </div>
            </div>
          );
        })()}

        {/* Revealed Batch Credentials Banner */}
        {batchRevealedCredentials.length > 0 && (
          <div className="no-print mt-5 p-5 rounded-2xl bg-[#1a293f] text-white border-2 border-[#896f3d] space-y-4 shadow-lg">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-[#d4b475] font-mono font-bold uppercase text-[11px]">
                  LIBERAÇÃO EM LOTE CONCLUÍDA
                </div>
                <strong className="text-base text-white">
                  {batchRevealedCredentials.length} acesso(s) liberado(s) com senhas individuais
                </strong>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    exportGeneratedCredentialsCsv(
                      batchRevealedCredentials,
                      formSettings.primaryDomain
                    );
                    toast.success("Planilha CSV com todas as senhas baixada!");
                  }}
                  className="px-3.5 py-2 rounded-lg bg-[#896f3d] hover:bg-[#a08249] text-white text-xs font-bold cursor-pointer flex items-center gap-1.5"
                >
                  <Download size={14} /> Baixar CSV com Senhas
                </button>
                <button
                  type="button"
                  onClick={() => setBatchRevealedCredentials([])}
                  className="p-1.5 text-zinc-300 hover:text-white cursor-pointer"
                  aria-label="Fechar lote"
                >
                  <X size={17} />
                </button>
              </div>
            </div>

            <div className="overflow-x-auto bg-[#101a29] border border-[#404751] rounded-xl">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#404751] text-[#d4b475] font-mono text-[11px]">
                    <th className="p-2.5">Comprador</th>
                    <th className="p-2.5">E-mail</th>
                    <th className="p-2.5">Transação</th>
                    <th className="p-2.5">Senha Única</th>
                    <th className="p-2.5">E-mail (Resend)</th>
                    <th className="p-2.5 text-right">Envio Rápido</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#404751]/60">
                  {batchRevealedCredentials.map((item, idx) => {
                    const msg = buildAccessMessage({
                      buyerName: item.buyerName,
                      buyerEmail: item.email,
                      password: item.password,
                      portalDomain: formSettings.primaryDomain,
                    });
                    const badge = formatEmailDeliveryBadge(item.emailStatus);
                    return (
                      <tr key={`${item.email}-${idx}`}>
                        <td className="p-2.5 font-semibold text-white">{item.buyerName}</td>
                        <td className="p-2.5 text-zinc-300">{item.email}</td>
                        <td className="p-2.5 font-mono text-[11px] text-[#e5cfa3]">
                          {item.transactionId}
                        </td>
                        <td className="p-2.5">
                          <code className="bg-[#404751] px-2 py-0.5 rounded font-mono text-white font-bold">
                            {item.password}
                          </code>
                        </td>
                        <td className="p-2.5">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${badge.cls}`}>
                            {badge.label}
                          </span>
                        </td>
                        <td className="p-2.5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <a
                              href={buildWhatsAppShareUrl(item.phone, msg)}
                              target="_blank"
                              rel="noreferrer"
                              className="px-2.5 py-1 rounded bg-[#1f7a4c] hover:bg-[#19633d] text-white text-[11px] font-bold inline-flex items-center gap-1 no-underline"
                            >
                              <MessageCircle size={12} /> WhatsApp
                            </a>
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText(msg);
                                toast.success(`Mensagem de ${item.buyerName} copiada!`);
                              }}
                              className="px-2.5 py-1 rounded bg-[#404751] hover:bg-[#525b68] text-white text-[11px] font-bold cursor-pointer inline-flex items-center gap-1"
                            >
                              <Copy size={12} /> Copiar
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="no-print flex flex-wrap gap-2 mt-7 pb-4 border-b border-[#dce1e7]">
          <button
            type="button"
            onClick={() => setActiveTab("buyers")}
            className={`tab-pill ${activeTab === "buyers" ? "active" : ""}`}
          >
            Compradores & Acessos ({buyersQuery.data?.length ?? 0})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("diagnostics")}
            className={`tab-pill ${activeTab === "diagnostics" ? "active" : ""}`}
          >
            Diagnósticos & Prévias 360° ({leadsQuery.data?.length ?? 0})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("security")}
            className={`tab-pill ${activeTab === "security" ? "active" : ""}`}
          >
            Segurança IP / Dispositivos ({securityLogsQuery.data?.length ?? 0})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("growth")}
            className={`tab-pill ${activeTab === "growth" ? "active" : ""}`}
          >
            Bônus PDF, Upsell & Pixel
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("settings")}
            className={`tab-pill ${activeTab === "settings" ? "active" : ""}`}
          >
            Configurações, Hotmart & Resend
          </button>
        </div>

        {/* =========================================================
            TAB 1: BUYERS & LICENSES
           ========================================================= */}
        {activeTab === "buyers" && (
          <div className="mt-6 space-y-6">
            {/* Manual Release Center (No Webhook Required) */}
            <div className="bg-white border-2 border-[#896f3d]/55 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
              <input
                ref={batchFileInputRef}
                type="file"
                accept=".csv,.txt,text/csv,text/plain"
                className="hidden"
                onChange={handleBatchFileImport}
              />

              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#e6eaef]">
                <div>
                  <span className="section-kicker">
                    <KeyRound size={13} /> Liberação Direta sem Webhook
                  </span>
                  <h2 className="text-lg sm:text-xl font-extrabold text-[#1a293f] mt-1">
                    Central de Liberação Manual (Individual ou Lote Hotmart)
                  </h2>
                  <p className="text-xs text-[#404751] m-0 mt-1">
                    Cadastre compradores aprovados na Hotmart na hora. O sistema gera a senha exclusiva, mostra o link pronto para enviar no WhatsApp e opcionalmente dispara o e-mail pelo Resend.
                  </p>
                </div>

                <div className="flex items-center gap-2 bg-[#f8f9fb] p-1 rounded-xl border border-[#dce1e7]">
                  <button
                    type="button"
                    onClick={() => setManualMode("single")}
                    className={`px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                      manualMode === "single"
                        ? "bg-[#1a293f] text-white"
                        : "text-[#404751] hover:text-[#1a293f]"
                    }`}
                  >
                    Individual (1 Comprador)
                  </button>
                  <button
                    type="button"
                    onClick={() => setManualMode("batch")}
                    className={`px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                      manualMode === "batch"
                        ? "bg-[#1a293f] text-white"
                        : "text-[#404751] hover:text-[#1a293f]"
                    }`}
                  >
                    Em Lote / CSV da Hotmart
                  </button>
                </div>
              </div>

              {manualMode === "single" ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
                    <label className="field-label lg:col-span-1">
                      <span>Nome do comprador <b>*</b></span>
                      <input
                        value={manualName}
                        onChange={(e) => setManualName(e.target.value)}
                        placeholder="Nome completo"
                      />
                    </label>
                    <label className="field-label lg:col-span-1">
                      <span>E-mail da compra <b>*</b></span>
                      <input
                        type="email"
                        value={manualEmail}
                        onChange={(e) => setManualEmail(e.target.value)}
                        placeholder="comprador@email.com"
                      />
                    </label>
                    <label className="field-label lg:col-span-1">
                      <span>WhatsApp (opcional)</span>
                      <input
                        value={manualPhone}
                        onChange={(e) => setManualPhone(e.target.value)}
                        placeholder="(41) 99999-9999"
                      />
                    </label>
                    <label className="field-label lg:col-span-1">
                      <span>Transação Hotmart HP... (opcional)</span>
                      <input
                        value={manualTransactionId}
                        onChange={(e) => setManualTransactionId(e.target.value)}
                        placeholder="Ex.: HP1234567890"
                      />
                    </label>
                    <label className="field-label lg:col-span-1">
                      <span>Senha personalizada (opcional)</span>
                      <input
                        value={manualCustomPassword}
                        onChange={(e) => setManualCustomPassword(e.target.value)}
                        placeholder="Em branco = aleatória"
                      />
                    </label>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <label className="flex items-center gap-2 text-xs text-[#404751] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={manualSendEmails}
                        onChange={(e) => setManualSendEmails(e.target.checked)}
                        className="accent-[#896f3d]"
                      />
                      <span>
                        Enviar também e-mails de Boas-vindas + Senha pelo Resend (o cartão de WhatsApp e Cópia sempre aparece após liberar)
                      </span>
                    </label>

                    <button
                      type="button"
                      disabled={
                        !manualName.trim() ||
                        !manualEmail.trim() ||
                        createManualBuyer.isPending
                      }
                      onClick={() =>
                        createManualBuyer.mutate({
                          buyerName: manualName.trim(),
                          buyerEmail: manualEmail.trim(),
                          buyerPhone: manualPhone.trim() || undefined,
                          transactionId: manualTransactionId.trim() || undefined,
                          customPassword: manualCustomPassword.trim() || undefined,
                          sendEmails: manualSendEmails,
                        })
                      }
                      className="primary-btn whitespace-nowrap"
                    >
                      <KeyRound size={15} />
                      <span>
                        {createManualBuyer.isPending
                          ? "Liberando..."
                          : "Liberar Acesso & Gerar Senha"}
                      </span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-[#404751] m-0 leading-relaxed max-w-3xl">
                      Exporte o relatório de vendas da Hotmart em <strong>.CSV</strong> e importe aqui, ou cole uma lista abaixo no formato <code>Nome; E-mail; WhatsApp; Transação</code> (um comprador por linha). Cada comprador receberá sua própria senha aleatória.
                    </p>
                    <button
                      type="button"
                      onClick={() => batchFileInputRef.current?.click()}
                      className="secondary-btn !min-h-[38px] whitespace-nowrap"
                    >
                      <Upload size={14} /> Importar CSV da Hotmart
                    </button>
                  </div>

                  <textarea
                    rows={5}
                    value={batchText}
                    onChange={(e) => setBatchText(e.target.value)}
                    placeholder={`João Silva; joao@empresa.com; 41999998888; HP123456789\nMaria Oliveira; maria@empresa.com; 11988887777; HP987654321`}
                    className="w-full bg-[#f8f9fb] border border-[#cbd2db] rounded-xl p-3.5 font-mono text-xs text-[#1a293f] focus:outline-none focus:border-[#896f3d]"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-4">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#faf7f0] text-[#896f3d] border border-[#e2d5be]">
                        {parsedBatchItems.length} comprador(es) reconhecido(s)
                      </span>
                      <label className="flex items-center gap-2 text-xs text-[#404751] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={batchSendEmails}
                          onChange={(e) => setBatchSendEmails(e.target.checked)}
                          className="accent-[#896f3d]"
                        />
                        <span>Disparar e-mails pelo Resend para todos do lote</span>
                      </label>
                    </div>

                    <button
                      type="button"
                      disabled={
                        parsedBatchItems.length === 0 ||
                        createManualBuyersBatch.isPending
                      }
                      onClick={() =>
                        createManualBuyersBatch.mutate({
                          items: parsedBatchItems.slice(0, 100),
                          sendEmails: batchSendEmails,
                        })
                      }
                      className="primary-btn whitespace-nowrap"
                    >
                      <Users size={15} />
                      <span>
                        {createManualBuyersBatch.isPending
                          ? "Liberando lote..."
                          : `Liberar Todos em Lote (${Math.min(parsedBatchItems.length, 100)})`}
                      </span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="section-kicker">Controle Hotmart & Licenças</span>
                <h2 className="text-xl font-extrabold text-[#1a293f] mt-1">
                  Compradores e Travas de Acesso
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search
                    size={14}
                    className="text-[#646d7a] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  />
                  <input
                    type="text"
                    value={buyerSearch}
                    onChange={(e) => setBuyerSearch(e.target.value)}
                    placeholder="Buscar nome, e-mail ou pedido..."
                    className="bg-white border border-[#cbd2db] rounded-lg pl-8 pr-3 py-1.5 text-xs text-[#1a293f] w-60 focus:outline-none focus:border-[#896f3d]"
                  />
                </div>
                <button
                  type="button"
                  disabled={runAbandonedRecovery.isPending}
                  onClick={() => runAbandonedRecovery.mutate()}
                  className="secondary-btn !min-h-[36px]"
                >
                  <Mail size={13} />{" "}
                  {runAbandonedRecovery.isPending
                    ? "Processando..."
                    : "Disparar Recuperação 24h/48h Agora"}
                </button>
                <button
                  type="button"
                  className="subtle-btn"
                  onClick={() => refreshAll()}
                >
                  <RefreshCw size={14} /> Atualizar lista
                </button>
              </div>
            </div>

            {!buyersQuery.data?.length ? (
              <div className="empty-panel">
                <KeyRound size={20} />
                <div>
                  <b>Nenhum comprador registrado ainda.</b>
                  <p>
                    Use a Central de Liberação Manual acima para cadastrar compradores na hora ou aguarde compras aprovadas na Hotmart.
                  </p>
                </div>
              </div>
            ) : !filteredBuyers.length ? (
              <div className="empty-panel">
                <Search size={20} />
                <div>
                  <b>Nenhum comprador encontrado para "{buyerSearch}".</b>
                  <p>Limpe a busca para visualizar todas as licenças cadastradas.</p>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredBuyers.map((b) => {
                  const badge = STATUS_BADGE[b.accessStatus] || STATUS_BADGE.ACTIVE;
                  return (
                    <article
                      key={b.id}
                      className="bg-white border border-[#dce1e7] rounded-2xl p-4 sm:p-5 shadow-xs space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <strong className="text-base text-[#1a293f]">
                              {b.buyerName}
                            </strong>
                            <span
                              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-md border ${badge.cls}`}
                            >
                              {badge.label}
                            </span>
                            {b.resetRequestedAt && (
                              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-300">
                                ⚠ Solicitou Reinício
                              </span>
                            )}
                            {b.suspiciousAttempts > 0 && (
                              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-rose-100 text-rose-900 border border-rose-300">
                                🛡 {b.suspiciousAttempts} tentativa(s) bloqueada(s)
                              </span>
                            )}
                            {b.termsAcceptedVersion && (
                              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-900 border border-emerald-200">
                                ✓ LGPD {b.termsAcceptedVersion}
                              </span>
                            )}
                            {b.abandonedReminder48hSentAt && (
                              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-300">
                                Lembrete 48h enviado
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-[#404751] space-x-3">
                            <span>{b.buyerEmail}</span>
                            {b.buyerPhone && <span>· {b.buyerPhone}</span>}
                            <span className="font-mono text-[11px] text-[#896f3d]">
                              · Transação: {b.hotmartTransactionId}
                            </span>
                          </div>
                        </div>

                        <div className="text-right text-[11px] text-[#646d7a]">
                          <div>
                            Criado em{" "}
                            {new Date(b.createdAt).toLocaleString("pt-BR")}
                          </div>
                          <div>Reinícios aplicados: {b.resetCount}</div>
                        </div>
                      </div>

                      {b.resetRequestReason && (
                        <div className="p-3 rounded-xl bg-[#faf7f0] border border-[#e2d5be] text-xs text-[#1a293f]">
                          <strong>Motivo do pedido de reinício:</strong>{" "}
                          {b.resetRequestReason}
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] bg-[#f8f9fb] border border-[#e6eaef] rounded-xl p-3">
                        <div>
                          <span className="text-[#646d7a] block">IP Vinculado</span>
                          <strong className="font-mono text-[#1a293f]">
                            {b.boundIp || "Aguardando 1º login"}
                          </strong>
                        </div>
                        <div>
                          <span className="text-[#646d7a] block">Último Acesso</span>
                          <strong className="text-[#1a293f]">
                            {b.lastAccessAt
                              ? `${new Date(b.lastAccessAt).toLocaleString("pt-BR")} (${b.lastAccessIp})`
                              : "Nunca acessou"}
                          </strong>
                        </div>
                        <div>
                          <span className="text-[#646d7a] block">Etapa / Conclusão</span>
                          <strong className="text-[#1a293f]">
                            {b.completedAt
                              ? `Concluído em ${new Date(b.completedAt).toLocaleDateString("pt-BR")}`
                              : `Fase atual: ${b.currentPhase}`}
                          </strong>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => resetDiagnostic.mutate({ buyerAccessId: b.id })}
                          disabled={resetDiagnostic.isPending}
                          className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[#1a293f] text-white hover:bg-[#896f3d] cursor-pointer flex items-center gap-1.5"
                        >
                          <RotateCcw size={13} /> Reiniciar Diagnóstico
                        </button>
                        <button
                          type="button"
                          onClick={() => unlockIpDevice.mutate({ buyerAccessId: b.id })}
                          disabled={unlockIpDevice.isPending}
                          className="px-3 py-1.5 rounded-lg text-xs font-bold bg-white border border-[#cbd2db] text-[#1a293f] hover:border-[#896f3d] cursor-pointer flex items-center gap-1.5"
                        >
                          <Unlock size={13} /> Liberar Novo IP / Dispositivo
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            regeneratePassword.mutate({
                              buyerAccessId: b.id,
                              sendEmail: false,
                            })
                          }
                          disabled={regeneratePassword.isPending}
                          className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[#faf7f0] border border-[#896f3d] text-[#1a293f] hover:bg-[#f1e7d2] cursor-pointer flex items-center gap-1.5"
                        >
                          <MessageCircle size={13} className="text-[#896f3d]" /> Gerar Senha (WhatsApp / Copiar)
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            regeneratePassword.mutate({
                              buyerAccessId: b.id,
                              sendEmail: true,
                            })
                          }
                          disabled={regeneratePassword.isPending}
                          className="px-3 py-1.5 rounded-lg text-xs font-bold bg-white border border-[#cbd2db] text-[#1a293f] hover:border-[#896f3d] cursor-pointer flex items-center gap-1.5"
                        >
                          <KeyRound size={13} /> Nova Senha por E-mail
                        </button>
                        {b.accessStatus === "BLOCKED" ? (
                          <button
                            type="button"
                            onClick={() =>
                              setBuyerStatus.mutate({
                                buyerAccessId: b.id,
                                status: "ACTIVE",
                              })
                            }
                            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[#e8f4ee] text-[#1f5f3b] border border-[#b7dfc9] cursor-pointer flex items-center gap-1.5"
                          >
                            <CheckCircle2 size={13} /> Reativar Acesso
                          </button>
                        ) : (
                          b.accessStatus !== "REFUNDED" && (
                            <button
                              type="button"
                              onClick={() =>
                                setBuyerStatus.mutate({
                                  buyerAccessId: b.id,
                                  status: "BLOCKED",
                                })
                              }
                              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[#fbe9eb] text-[#8c1d2e] border border-[#eab8c0] cursor-pointer flex items-center gap-1.5"
                            >
                              <Ban size={13} /> Bloquear Acesso
                            </button>
                          )
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* =========================================================
            TAB 2: DIAGNOSTICS & ADMIN EDITORIAL PREVIEWS
           ========================================================= */}
        {activeTab === "diagnostics" && (
          <div className="mt-6 space-y-6">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={handleImportJson}
            />

            {/* Admin-only Editorial Review Presets */}
            <div className="no-print bg-white border border-[#dce1e7] rounded-2xl p-5 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="section-kicker">
                    <Eye size={13} /> Ferramenta Interna de Revisão
                  </span>
                  <h2 className="text-lg font-extrabold text-[#1a293f] mt-0.5">
                    Prévias dos Cadernos ID360 & Importação JSON
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="secondary-btn"
                >
                  <Upload size={14} /> Importar JSON
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {ID360_REVIEW_PRESETS.map((preset) => (
                  <div
                    key={preset.id}
                    className="rounded-xl p-4 bg-[#f8f9fb] border border-[#dce1e7] flex flex-col justify-between gap-3"
                  >
                    <div>
                      <span className="inline-block text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-[#1a293f] text-white mb-2">
                        {preset.badge}
                      </span>
                      <h3 className="text-sm font-bold text-[#1a293f]">
                        {preset.title}
                      </h3>
                      <p className="text-xs text-[#404751] mt-1 mb-0">
                        {preset.subtitle}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleApplyPreset(preset)}
                      className="w-full py-2 px-3 rounded-lg text-xs font-bold bg-[#1a293f] text-white hover:bg-[#896f3d] cursor-pointer"
                    >
                      Abrir Prévia →
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {previewData && previewPersonalReport && (
              <div className="space-y-4">
                <div className="no-print flex items-center justify-between bg-[#1a293f] text-white px-4 py-3 rounded-xl">
                  <span className="text-xs font-bold">
                    Visualizando: {previewData.title} — {previewData.participant}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPreviewData(null)}
                    className="text-xs text-[#d4b475] underline cursor-pointer bg-transparent"
                  >
                    Fechar Prévia
                  </button>
                </div>
                <ID360EditorialReports
                  mode={previewData.mode}
                  participantName={previewData.participant}
                  participantEmail={previewData.email}
                  participantWhatsapp={previewData.whatsapp}
                  dateStr={new Date().toLocaleDateString("pt-BR")}
                  personalReport={previewPersonalReport}
                  fullReport={previewFullReport ?? undefined}
                />
              </div>
            )}

            <div className="no-print">
              <div className="leads-heading !mt-2">
                <div>
                  <span className="section-kicker">
                    <Database size={14} /> Base Interna
                  </span>
                  <h2>Diagnósticos Concluídos</h2>
                </div>
                <button
                  type="button"
                  className="subtle-btn"
                  onClick={() => leadsQuery.refetch()}
                >
                  <RefreshCw size={14} /> Atualizar
                </button>
              </div>

              {!leadsQuery.data?.length ? (
                <div className="empty-panel">
                  <Database size={21} />
                  <div>
                    <b>Ainda não há diagnósticos finalizados.</b>
                    <p>Quando um comprador concluir as 128 afirmações, o registro completo aparecerá aqui.</p>
                  </div>
                </div>
              ) : (
                <div className="leads-list">
                  {leadsQuery.data.map((lead) => {
                    const isSelected = selectedLeadId === lead.id;
                    const parsedAnswers = parseJson(lead.answersJson);
                    const parsedDiagnosis = parseJson(lead.diagnosisJson);
                    const pessoalAnswers = parsedAnswers.pessoalAnswers as
                      | Record<string, number>
                      | undefined;
                    const profissionalAnswers = parsedAnswers.profissionalAnswers as
                      | Record<string, number>
                      | undefined;
                    const computedAnalysis =
                      isSelected && pessoalAnswers && profissionalAnswers
                        ? analyzeFull360(pessoalAnswers, profissionalAnswers)
                        : null;

                    return (
                      <article
                        className={`lead-card ${isSelected ? "expanded" : ""}`}
                        key={lead.id}
                      >
                        <button
                          type="button"
                          className="lead-summary"
                          onClick={() =>
                            setSelectedLeadId(isSelected ? null : lead.id)
                          }
                        >
                          <div className="lead-avatar">
                            {lead.name.slice(0, 1).toUpperCase()}
                          </div>
                          <div className="lead-main">
                            <strong>{lead.name}</strong>
                            <span>
                              {lead.email || "Sem e-mail"} · {lead.segment || "ID360"}
                            </span>
                          </div>
                          <div className="lead-tags">
                            <span className="lead-tag quente">
                              {lead.level || "Concluído"}
                            </span>
                            <span className="lead-tag">
                              {lead.maturity ?? 0}/100 índice
                            </span>
                          </div>
                          <div className="lead-date">
                            {new Date(lead.createdAt).toLocaleString("pt-BR")}
                          </div>
                          <ChevronDown
                            className={`lead-chevron ${isSelected ? "open" : ""}`}
                            size={17}
                          />
                        </button>
                        {isSelected && (
                          <div className="lead-detail">
                            <div className="lead-detail-head">
                              <div>
                                <span className="section-kicker">
                                  Registro #{lead.id}
                                </span>
                                <h2>{lead.name}</h2>
                              </div>
                              <div className="flex items-center gap-2">
                                {pessoalAnswers && profissionalAnswers && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const reflections =
                                        (parsedAnswers.reflections as {
                                          pessoal?: string;
                                          profissional?: string;
                                        }) || {};
                                      setPreviewData({
                                        participant: lead.name,
                                        email: lead.email ?? undefined,
                                        whatsapp: lead.whatsapp,
                                        answers: {
                                          pessoal: pessoalAnswers,
                                          profissional: profissionalAnswers,
                                        },
                                        reflections: {
                                          pessoal: reflections.pessoal || "",
                                          profissional: reflections.profissional || "",
                                        },
                                        mode: "full_360",
                                        title: `Diagnóstico #${lead.id}`,
                                      });
                                    }}
                                    className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[#1a293f] text-white cursor-pointer"
                                  >
                                    Abrir Cadernos PDF
                                  </button>
                                )}
                                <button
                                  type="button"
                                  className="close-btn"
                                  onClick={() => setSelectedLeadId(null)}
                                >
                                  <X size={17} />
                                </button>
                              </div>
                            </div>

                            {computedAnalysis && (
                              <div className="p-4 rounded-xl bg-white border border-[#cbd2db] my-4 text-xs space-y-2">
                                <strong className="text-[#1a293f] flex items-center gap-1.5 text-sm">
                                  <Sparkles size={15} className="text-[#896f3d]" />
                                  Índice Global ({computedAnalysis.globalIndex.toFixed(1)}/100) —{" "}
                                  {computedAnalysis.globalBandLabel}
                                </strong>
                                <p className="text-[#404751] leading-relaxed m-0">
                                  {computedAnalysis.crossBalanceNarrative}
                                </p>
                              </div>
                            )}

                            <div className="detail-grid">
                              <DetailGroup
                                title="Resumo"
                                entries={Object.entries({
                                  Nome: lead.name,
                                  Email: lead.email,
                                  WhatsApp: lead.whatsapp,
                                  Índice: `${lead.maturity ?? 0}/100`,
                                  Faixa: lead.level,
                                })}
                              />
                              <DetailGroup
                                title="Respostas"
                                entries={Object.entries(parsedAnswers)}
                              />
                              <DetailGroup
                                title="Diagnóstico"
                                entries={Object.entries(parsedDiagnosis)}
                              />
                            </div>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* =========================================================
            TAB 3: SECURITY AUDIT LOGS (IP & DEVICE TRACKING)
           ========================================================= */}
        {activeTab === "security" && (
          <div className="mt-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="section-kicker">Auditoria Anti-Compartilhamento</span>
                <h2 className="text-xl font-extrabold text-[#1a293f] mt-1">
                  Registros de IP, Dispositivos e Tentativas Bloqueadas
                </h2>
              </div>
              <button
                type="button"
                className="subtle-btn"
                onClick={() => securityLogsQuery.refetch()}
              >
                <RefreshCw size={14} /> Atualizar logs
              </button>
            </div>

            {!securityLogsQuery.data?.length ? (
              <div className="empty-panel">
                <Lock size={20} />
                <div>
                  <b>Nenhum evento de segurança registrado ainda.</b>
                  <p>Logins, vínculos de IP/dispositivo e tentativas bloqueadas aparecerão aqui.</p>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-[#dce1e7] rounded-2xl overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#f8f9fb] border-b border-[#dce1e7] text-[#404751]">
                        <th className="p-3 font-bold">Data/Hora</th>
                        <th className="p-3 font-bold">Evento</th>
                        <th className="p-3 font-bold">E-mail</th>
                        <th className="p-3 font-bold">IP Capturado</th>
                        <th className="p-3 font-bold">IP Autorizado</th>
                        <th className="p-3 font-bold">Dispositivo / Navegador</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#e6eaef]">
                      {securityLogsQuery.data.map((log) => (
                        <tr
                          key={log.id}
                          className={
                            log.severity === "CRITICAL"
                              ? "bg-[#fff5f6]"
                              : log.severity === "WARN"
                                ? "bg-[#fffdf5]"
                                : ""
                          }
                        >
                          <td className="p-3 whitespace-nowrap text-[#646d7a]">
                            {new Date(log.createdAt).toLocaleString("pt-BR")}
                          </td>
                          <td className="p-3 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold ${
                                log.severity === "CRITICAL"
                                  ? "bg-[#fbe9eb] text-[#8c1d2e]"
                                  : log.severity === "WARN"
                                    ? "bg-[#faf7f0] text-[#896f3d]"
                                    : "bg-[#eef1f5] text-[#1a293f]"
                              }`}
                            >
                              {log.severity === "CRITICAL" && (
                                <AlertTriangle size={11} />
                              )}
                              {log.eventType}
                            </span>
                          </td>
                          <td className="p-3 font-medium text-[#1a293f]">
                            {log.emailAttempted}
                          </td>
                          <td className="p-3 font-mono text-[#1a293f]">
                            {log.ipAddress}
                          </td>
                          <td className="p-3 font-mono text-[#646d7a]">
                            {log.expectedIp || "—"}
                          </td>
                          <td
                            className="p-3 max-w-[260px] truncate text-[#404751]"
                            title={log.userAgent || ""}
                          >
                            {log.userAgent || "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* =========================================================
            TAB 4: BONUS PDF VAULT, DYNAMIC UPSELL & META PIXEL/CAPI
           ========================================================= */}
        {activeTab === "growth" && (
          <div className="mt-6 space-y-6">
            {/* Bonus Books Upload */}
            <div className="bg-white border border-[#dce1e7] rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
              <div>
                <span className="section-kicker">
                  <BookOpen size={13} /> Entrega Privada Pós-Diagnóstico
                </span>
                <h2 className="text-lg font-extrabold text-[#1a293f] mt-1">
                  Livros Digitais Bônus (Links Expiram em 5 Minutos por IP)
                </h2>
                <p className="text-xs text-[#404751] m-0">
                  Faça o upload dos PDFs oficiais. Eles ficam armazenados em cofre privado e só são liberados para compradores que concluírem as 128 questões.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(bonusBooksAdminQuery.data || []).map((book) => (
                  <div
                    key={book.slug}
                    className="p-4 rounded-xl bg-[#f8f9fb] border border-[#dce1e7] space-y-3"
                  >
                    <div className="flex items-start gap-3">
                      <img
                        src={book.coverUrl}
                        alt={book.title}
                        className="w-16 h-20 object-cover rounded-lg border border-[#896f3d] shrink-0"
                      />
                      <div className="text-xs space-y-1">
                        <strong className="text-sm text-[#1a293f] block">
                          {book.title}
                        </strong>
                        {book.available ? (
                          <div className="text-emerald-800 font-semibold">
                            ✓ Arquivo ativo: {book.fileName} (
                            {Math.round((book.sizeBytes || 0) / 1024)} KB ·{" "}
                            {book.storageProvider})
                          </div>
                        ) : (
                          <div className="text-amber-800 font-semibold">
                            Aguardando upload do PDF
                          </div>
                        )}
                      </div>
                    </div>
                    <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#1a293f] hover:bg-[#896f3d] text-white text-xs font-bold cursor-pointer transition">
                      <Upload size={13} />
                      <span>
                        {uploadBonusBook.isPending
                          ? "Enviando PDF..."
                          : book.available
                            ? "Substituir PDF"
                            : "Enviar PDF"}
                      </span>
                      <input
                        type="file"
                        accept=".pdf,application/pdf"
                        className="hidden"
                        onChange={(e) =>
                          handleBonusPdfFile(
                            book.slug as "curando-almas-feridas" | "escada-invisivel",
                            e
                          )
                        }
                      />
                    </label>
                  </div>
                ))}
              </div>
            </div>

            {/* Dynamic Upsell & Pixel/GTM Config */}
            <div className="bg-white border border-[#dce1e7] rounded-2xl p-5 sm:p-6 shadow-xs space-y-5">
              <div>
                <span className="section-kicker">
                  <TrendingUp size={13} /> Conversão High-Ticket & Traqueamento
                </span>
                <h2 className="text-lg font-extrabold text-[#1a293f] mt-1">
                  Upsell Dinâmico no Resultado + Meta Pixel / CAPI / GTM
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="flex items-center gap-2 text-xs font-bold text-[#1a293f] md:col-span-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(formSettings.upsellEnabled)}
                    onChange={(e) =>
                      setFormSettings((s) => ({
                        ...s,
                        upsellEnabled: e.target.checked ? 1 : 0,
                      }))
                    }
                    className="accent-[#896f3d]"
                  />
                  <span>Exibir bloco de Upsell / Mentoria Dinâmica ao final do resultado 360°</span>
                </label>

                <label className="field-label">
                  <span>Título da Oferta de Mentoria / Devolutiva</span>
                  <input
                    value={formSettings.upsellTitle}
                    onChange={(e) =>
                      setFormSettings((s) => ({ ...s, upsellTitle: e.target.value }))
                    }
                  />
                </label>
                <label className="field-label">
                  <span>Texto do Botão CTA</span>
                  <input
                    value={formSettings.upsellButtonText}
                    onChange={(e) =>
                      setFormSettings((s) => ({
                        ...s,
                        upsellButtonText: e.target.value,
                      }))
                    }
                  />
                </label>
                <label className="field-label md:col-span-2">
                  <span>Descrição da Oferta</span>
                  <textarea
                    rows={2}
                    value={formSettings.upsellDescription}
                    onChange={(e) =>
                      setFormSettings((s) => ({
                        ...s,
                        upsellDescription: e.target.value,
                      }))
                    }
                  />
                </label>
                <label className="field-label md:col-span-2">
                  <span>URL de Destino do Upsell (vazio = abre WhatsApp automático com o gargalo do aluno)</span>
                  <input
                    value={formSettings.upsellUrl}
                    onChange={(e) =>
                      setFormSettings((s) => ({ ...s, upsellUrl: e.target.value }))
                    }
                    placeholder="https://patrickteixeira.com/mentoria (ou deixe vazio para WhatsApp)"
                  />
                </label>

                <label className="field-label md:col-span-2">
                  <span>URL do Vídeo de 2 Minutos no Topo da Landing Page (YouTube, Vimeo, PandaVideo ou MP4)</span>
                  <input
                    value={formSettings.heroVideoUrl}
                    onChange={(e) =>
                      setFormSettings((s) => ({
                        ...s,
                        heroVideoUrl: e.target.value,
                      }))
                    }
                    placeholder="https://www.youtube.com/watch?v=... (vazio = bloco de vídeo fica oculto na página)"
                  />
                </label>
                <label className="field-label md:col-span-2">
                  <span>Texto / Data de Encerramento da Oferta de R$ 47 (opcional)</span>
                  <input
                    value={formSettings.offerDeadlineText}
                    onChange={(e) =>
                      setFormSettings((s) => ({
                        ...s,
                        offerDeadlineText: e.target.value,
                      }))
                    }
                    placeholder="Ex.: Lote promocional válido até 14/12 às 23h59 · Vazio = data automática do domingo desta semana"
                  />
                </label>

                <label className="field-label">
                  <span>Meta Pixel ID (Client-side + CAPI)</span>
                  <input
                    value={formSettings.metaPixelId}
                    onChange={(e) =>
                      setFormSettings((s) => ({ ...s, metaPixelId: e.target.value }))
                    }
                    placeholder="Ex.: 123456789012345"
                  />
                </label>
                <label className="field-label">
                  <span>Google Tag Manager ID (GTM)</span>
                  <input
                    value={formSettings.gtmId}
                    onChange={(e) =>
                      setFormSettings((s) => ({ ...s, gtmId: e.target.value }))
                    }
                    placeholder="Ex.: GTM-XXXXXXX"
                  />
                </label>
                <label className="field-label md:col-span-2">
                  <span>Meta Conversions API Access Token (CAPI Server-Side na Hotmart)</span>
                  <input
                    type="password"
                    value={formSettings.metaCapiToken}
                    onChange={(e) =>
                      setFormSettings((s) => ({
                        ...s,
                        metaCapiToken: e.target.value,
                      }))
                    }
                    placeholder="Token secreto da API de Conversões da Meta"
                  />
                </label>
              </div>

              <div className="flex justify-end pt-2 border-t border-[#e6eaef]">
                <button
                  type="button"
                  disabled={updateSettings.isPending}
                  onClick={() => updateSettings.mutate(formSettings)}
                  className="primary-btn"
                >
                  <Save size={15} />{" "}
                  {updateSettings.isPending
                    ? "Salvando..."
                    : "Salvar Bônus, Upsell & Pixel"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* =========================================================
            TAB 5: SETTINGS, DOMAINS, HOTMART & RESEND
           ========================================================= */}
        {activeTab === "settings" && (
          <div className="mt-6 space-y-6">
            {/* Hotmart Webhook Box */}
            <div className="bg-[#1a293f] text-white rounded-2xl p-5 sm:p-6 border-2 border-[#896f3d] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-[11px] font-mono font-bold uppercase text-[#d4b475]">
                  INTEGRAÇÃO HOTMART (WEBHOOK 2.0)
                </div>
                {formSettings.hotmartHottok.trim() ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#e8f4ee] text-[#1f5f3b]">
                    <ShieldCheck size={13} /> Trava Hottok Ativa
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900">
                    <AlertTriangle size={13} /> Sem Hottok configurado
                  </span>
                )}
              </div>
              <h2 className="text-lg font-extrabold text-white m-0">
                URL de Webhook & Chave Secreta (HOTMART_HOTTOK)
              </h2>
              <p className="text-xs text-zinc-300 m-0 leading-relaxed">
                Cadastre esta URL no painel da Hotmart (Ferramentas → Webhook / API e Notificações) para os eventos <code>PURCHASE_APPROVED</code>, <code>PURCHASE_COMPLETE</code>, <code>PURCHASE_REFUNDED</code> e <code>PURCHASE_CHARGEBACK</code>.
              </p>
              <div className="flex flex-wrap items-center gap-2 bg-[#101a29] border border-[#404751] rounded-xl p-3">
                <code className="text-xs text-[#e5cfa3] font-mono flex-1 break-all">
                  {webhookUrl}
                </code>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(webhookUrl);
                    toast.success("URL do Webhook copiada!");
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#896f3d] text-white text-xs font-bold cursor-pointer flex items-center gap-1"
                >
                  <Copy size={13} /> Copiar URL
                </button>
              </div>

              <div className="pt-2 border-t border-[#404751] space-y-2">
                <label className="block text-xs font-bold text-[#e5cfa3]">
                  Chave Secreta Hotmart (HOTMART_HOTTOK — copiada em Ferramentas → Webhook na Hotmart)
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative flex-1 min-w-[240px]">
                    <input
                      type={showHottok ? "text" : "password"}
                      value={formSettings.hotmartHottok}
                      onChange={(e) =>
                        setFormSettings((s) => ({
                          ...s,
                          hotmartHottok: e.target.value,
                        }))
                      }
                      placeholder="Cole aqui sua chave Hottok da Hotmart..."
                      className="w-full bg-[#101a29] border border-[#404751] focus:border-[#896f3d] rounded-xl pl-3.5 pr-10 py-2.5 text-xs font-mono text-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowHottok((v) => !v)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white cursor-pointer"
                      aria-label={showHottok ? "Ocultar chave" : "Mostrar chave"}
                    >
                      {showHottok ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                  <button
                    type="button"
                    disabled={updateSettings.isPending}
                    onClick={() =>
                      updateSettings.mutate({
                        ...formSettings,
                        hotmartHottok: formSettings.hotmartHottok.trim(),
                      })
                    }
                    className="px-4 py-2.5 rounded-xl bg-[#896f3d] hover:bg-[#9e8147] text-white text-xs font-bold cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Save size={14} />{" "}
                    {updateSettings.isPending ? "Salvando..." : "Salvar Hottok"}
                  </button>
                </div>
                <p className="text-[11px] text-zinc-300 m-0">
                  Assim que salvar, qualquer requisição para <code>/api/webhooks/hotmart</code> sem essa chave exata será bloqueada (HTTP 401) e registrada na aba de Segurança.
                </p>
              </div>
            </div>

            {/* Domain, WhatsApp & Resend Senders Form */}
            <div className="bg-white border border-[#dce1e7] rounded-2xl p-5 sm:p-6 shadow-xs space-y-5">
              <div>
                <span className="section-kicker">Domínios, Atendimento & Resend</span>
                <h2 className="text-lg font-extrabold text-[#1a293f] mt-1">
                  Identidades de E-mail Separadas e Domínios
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="field-label">
                  <span>Domínio Principal da Landing Page</span>
                  <input
                    value={formSettings.rootDomain}
                    onChange={(e) =>
                      setFormSettings((s) => ({ ...s, rootDomain: e.target.value }))
                    }
                  />
                </label>
                <label className="field-label">
                  <span>Subdomínio do Sistema ID360</span>
                  <input
                    value={formSettings.primaryDomain}
                    onChange={(e) =>
                      setFormSettings((s) => ({
                        ...s,
                        primaryDomain: e.target.value,
                      }))
                    }
                  />
                </label>
                <label className="field-label">
                  <span>URL de Checkout Hotmart</span>
                  <input
                    value={formSettings.hotmartCheckoutUrl}
                    onChange={(e) =>
                      setFormSettings((s) => ({
                        ...s,
                        hotmartCheckoutUrl: e.target.value,
                      }))
                    }
                  />
                </label>
                <label className="field-label">
                  <span>WhatsApp de Atendimento (DDI + DDD + Número)</span>
                  <input
                    value={formSettings.whatsappNumber}
                    onChange={(e) =>
                      setFormSettings((s) => ({
                        ...s,
                        whatsappNumber: e.target.value,
                      }))
                    }
                    placeholder="5541999999999"
                  />
                </label>
                <label className="field-label">
                  <span>E-mail Oficial de Suporte (Recebe pedidos de reinício)</span>
                  <input
                    value={formSettings.supportEmail}
                    onChange={(e) =>
                      setFormSettings((s) => ({
                        ...s,
                        supportEmail: e.target.value,
                      }))
                    }
                  />
                </label>
                <label className="field-label">
                  <span>Remetente 0 — Confirmação de Compra (Resend)</span>
                  <input
                    value={formSettings.purchaseSenderEmail}
                    onChange={(e) =>
                      setFormSettings((s) => ({
                        ...s,
                        purchaseSenderEmail: e.target.value,
                      }))
                    }
                  />
                </label>
                <label className="field-label">
                  <span>Remetente 1 — Boas-vindas (Resend)</span>
                  <input
                    value={formSettings.welcomeSenderEmail}
                    onChange={(e) =>
                      setFormSettings((s) => ({
                        ...s,
                        welcomeSenderEmail: e.target.value,
                      }))
                    }
                  />
                </label>
                <label className="field-label">
                  <span>Remetente 2 — Credenciais e Senha (Resend)</span>
                  <input
                    value={formSettings.accessSenderEmail}
                    onChange={(e) =>
                      setFormSettings((s) => ({
                        ...s,
                        accessSenderEmail: e.target.value,
                      }))
                    }
                  />
                </label>
                <label className="field-label">
                  <span>Remetente 3 — Suporte e Reinícios (Resend)</span>
                  <input
                    value={formSettings.supportSenderEmail}
                    onChange={(e) =>
                      setFormSettings((s) => ({
                        ...s,
                        supportSenderEmail: e.target.value,
                      }))
                    }
                  />
                </label>
                <label className="field-label md:col-span-2">
                  <span>Remetente 4 — Alertas de Segurança IP/Dispositivo (Resend)</span>
                  <input
                    value={formSettings.securitySenderEmail}
                    onChange={(e) =>
                      setFormSettings((s) => ({
                        ...s,
                        securitySenderEmail: e.target.value,
                      }))
                    }
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#e6eaef]">
                <div className="flex items-center gap-2">
                  <input
                    type="email"
                    value={testEmailTo}
                    onChange={(e) => setTestEmailTo(e.target.value)}
                    placeholder="seu-email@teste.com"
                    className="border border-[#cbd2db] rounded-lg px-3 py-2 text-xs text-[#1a293f] w-56"
                  />
                  <button
                    type="button"
                    disabled={!testEmailTo || sendTestEmail.isPending}
                    onClick={() => sendTestEmail.mutate({ toEmail: testEmailTo })}
                    className="secondary-btn !min-h-[38px]"
                  >
                    <Send size={13} /> Testar Resend
                  </button>
                </div>

                <button
                  type="button"
                  disabled={updateSettings.isPending}
                  onClick={() => updateSettings.mutate(formSettings)}
                  className="primary-btn"
                >
                  <Save size={15} />{" "}
                  {updateSettings.isPending
                    ? "Salvando..."
                    : "Salvar Configurações"}
                </button>
              </div>
            </div>

            {/* Email Logs */}
            <div className="bg-white border border-[#dce1e7] rounded-2xl p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-[#1a293f] flex items-center gap-2 m-0">
                  <Mail size={16} className="text-[#896f3d]" /> Histórico de Disparos Resend
                </h3>
                <button
                  type="button"
                  onClick={() => emailLogsQuery.refetch()}
                  className="subtle-btn"
                >
                  <RefreshCw size={13} /> Atualizar
                </button>
              </div>

              {!emailLogsQuery.data?.length ? (
                <p className="text-xs text-[#646d7a] m-0">
                  Nenhum disparo registrado ainda.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#f8f9fb] border-b border-[#dce1e7] text-[#404751]">
                        <th className="p-2.5">Data</th>
                        <th className="p-2.5">Template</th>
                        <th className="p-2.5">Remetente</th>
                        <th className="p-2.5">Destinatário</th>
                        <th className="p-2.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#e6eaef]">
                      {emailLogsQuery.data.map((em) => (
                        <tr key={em.id}>
                          <td className="p-2.5 whitespace-nowrap text-[#646d7a]">
                            {new Date(em.createdAt).toLocaleString("pt-BR")}
                          </td>
                          <td className="p-2.5 font-mono text-[11px] font-bold">
                            {em.templateType}
                          </td>
                          <td className="p-2.5 text-[#404751]">{em.senderEmail}</td>
                          <td className="p-2.5 font-medium text-[#1a293f]">
                            {em.recipientEmail}
                          </td>
                          <td className="p-2.5">
                            <span
                              className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                                em.status === "SENT"
                                  ? "bg-[#e8f4ee] text-[#1f5f3b]"
                                  : em.status === "SIMULATED_NO_API_KEY"
                                    ? "bg-[#faf7f0] text-[#896f3d]"
                                    : "bg-[#fbe9eb] text-[#8c1d2e]"
                              }`}
                            >
                              {em.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Manual Buyer Creation Modal */}
      {showManualModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 no-print"
        >
          <div className="bg-white border border-[#dce1e7] rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#e6eaef] pb-3">
              <div>
                <span className="text-[11px] font-mono font-bold uppercase text-[#896f3d]">
                  LIBERAÇÃO MANUAL
                </span>
                <h3 className="text-lg font-extrabold text-[#1a293f] m-0">
                  Novo Acesso ID360
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowManualModal(false)}
                className="p-1 text-[#404751] hover:text-[#1a293f] cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3">
              <label className="field-label">
                <span>Nome do comprador <b>*</b></span>
                <input
                  value={manualName}
                  onChange={(e) => setManualName(e.target.value)}
                  placeholder="Nome completo"
                />
              </label>
              <label className="field-label">
                <span>E-mail <b>*</b></span>
                <input
                  type="email"
                  value={manualEmail}
                  onChange={(e) => setManualEmail(e.target.value)}
                  placeholder="comprador@email.com"
                />
              </label>
              <label className="field-label">
                <span>WhatsApp (opcional)</span>
                <input
                  value={manualPhone}
                  onChange={(e) => setManualPhone(e.target.value)}
                  placeholder="(00) 00000-0000"
                />
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="field-label">
                  <span>Transação Hotmart HP...</span>
                  <input
                    value={manualTransactionId}
                    onChange={(e) => setManualTransactionId(e.target.value)}
                    placeholder="Opcional"
                  />
                </label>
                <label className="field-label">
                  <span>Senha personalizada</span>
                  <input
                    value={manualCustomPassword}
                    onChange={(e) => setManualCustomPassword(e.target.value)}
                    placeholder="Em branco = aleatória"
                  />
                </label>
              </div>
              <label className="flex items-center gap-2 text-xs text-[#404751] cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={manualSendEmails}
                  onChange={(e) => setManualSendEmails(e.target.checked)}
                  className="accent-[#896f3d]"
                />
                <span>Enviar e-mails separados de Boas-vindas + Senha via Resend</span>
              </label>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowManualModal(false)}
                className="back-btn"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={
                  !manualName.trim() ||
                  !manualEmail.trim() ||
                  createManualBuyer.isPending
                }
                onClick={() =>
                  createManualBuyer.mutate({
                    buyerName: manualName.trim(),
                    buyerEmail: manualEmail.trim(),
                    buyerPhone: manualPhone.trim() || undefined,
                    transactionId: manualTransactionId.trim() || undefined,
                    customPassword: manualCustomPassword.trim() || undefined,
                    sendEmails: manualSendEmails,
                  })
                }
                className="primary-btn"
              >
                <KeyRound size={15} />
                <span>
                  {createManualBuyer.isPending ? "Gerando..." : "Gerar Senha e Liberar"}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="landing-footer internal-footer no-print">
        <span>Método ID360 · Painel Administrativo</span>
        <span>Neon Postgres + Neon Auth + Hotmart + Resend</span>
      </footer>
    </main>
  );
}

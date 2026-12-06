import { Resend } from "resend";
import { getAppSettings, insertEmailLog } from "./db";
import { ENV } from "./_core/env";

export type EmailTemplateType =
  | "PURCHASE_CONFIRMATION"
  | "WELCOME_ONBOARDING"
  | "ACCESS_CREDENTIALS"
  | "DIAGNOSTIC_COMPLETED"
  | "ABANDONED_REMINDER_24H"
  | "ABANDONED_REMINDER_48H"
  | "RESET_REQUEST_BUYER_ACK"
  | "RESET_REQUEST_SUPPORT_ALERT"
  | "DIAGNOSTIC_RESET_APPROVED"
  | "SECURITY_BLOCKED_ALERT"
  | "ADMIN_TEST_EMAIL";

interface SendEmailInput {
  buyerAccessId?: number | null;
  to: string;
  from: string;
  replyTo?: string;
  templateType: EmailTemplateType;
  subject: string;
  html: string;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function wrapExecutiveLayout(params: {
  kicker: string;
  title: string;
  bodyHtml: string;
  supportEmail: string;
  rootDomain: string;
}): string {
  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1.0" />
  <title>${escapeHtml(params.title)}</title>
</head>
<body style="margin:0;padding:0;background:#f4f6f8;font-family:'Plus Jakarta Sans',Inter,Arial,sans-serif;color:#1a293f;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f4f6f8;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #dce1e7;box-shadow:0 8px 30px rgba(26,41,63,0.08);">
          <tr>
            <td style="background:#1a293f;padding:28px 32px;border-bottom:3px solid #896f3d;">
              <div style="font-family:'JetBrains Mono',monospace;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#d4b475;font-weight:700;margin-bottom:6px;">
                ${escapeHtml(params.kicker)}
              </div>
              <h1 style="margin:0;font-size:22px;line-height:1.3;color:#ffffff;font-weight:800;">
                ${escapeHtml(params.title)}
              </h1>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;font-size:15px;line-height:1.65;color:#404751;">
              ${params.bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="background:#f8f9fb;padding:20px 32px;border-top:1px solid #e6eaef;font-size:12px;line-height:1.6;color:#646d7a;">
              <strong style="color:#1a293f;">MÉTODO ID360 · Auditoria Comportamental e Executiva</strong><br/>
              Suporte oficial: <a href="mailto:${escapeHtml(params.supportEmail)}" style="color:#896f3d;text-decoration:none;font-weight:600;">${escapeHtml(params.supportEmail)}</a> · <a href="${escapeHtml(params.rootDomain)}" style="color:#1a293f;text-decoration:none;">${escapeHtml(params.rootDomain)}</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

async function dispatchEmail(input: SendEmailInput): Promise<{
  status: "SENT" | "SIMULATED_NO_API_KEY" | "FAILED";
  resendMessageId?: string | null;
  errorMessage?: string | null;
}> {
  const apiKey = ENV.resendApiKey?.trim();
  if (!apiKey) {
    await insertEmailLog({
      buyerAccessId: input.buyerAccessId ?? null,
      recipientEmail: input.to,
      senderEmail: input.from,
      templateType: input.templateType,
      subject: input.subject,
      resendMessageId: null,
      status: "SIMULATED_NO_API_KEY",
      errorMessage: "RESEND_API_KEY não configurada no ambiente.",
    });
    return {
      status: "SIMULATED_NO_API_KEY",
      resendMessageId: null,
      errorMessage: "RESEND_API_KEY not configured",
    };
  }

  try {
    const resend = new Resend(apiKey);
    const { data, error } = await resend.emails.send({
      from: input.from,
      to: [input.to],
      replyTo: input.replyTo,
      subject: input.subject,
      html: input.html,
    });

    if (error) {
      await insertEmailLog({
        buyerAccessId: input.buyerAccessId ?? null,
        recipientEmail: input.to,
        senderEmail: input.from,
        templateType: input.templateType,
        subject: input.subject,
        resendMessageId: null,
        status: "FAILED",
        errorMessage: error.message,
      });
      return { status: "FAILED", errorMessage: error.message };
    }

    await insertEmailLog({
      buyerAccessId: input.buyerAccessId ?? null,
      recipientEmail: input.to,
      senderEmail: input.from,
      templateType: input.templateType,
      subject: input.subject,
      resendMessageId: data?.id ?? null,
      status: "SENT",
      errorMessage: null,
    });

    return { status: "SENT", resendMessageId: data?.id ?? null };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await insertEmailLog({
      buyerAccessId: input.buyerAccessId ?? null,
      recipientEmail: input.to,
      senderEmail: input.from,
      templateType: input.templateType,
      subject: input.subject,
      resendMessageId: null,
      status: "FAILED",
      errorMessage: message,
    });
    return { status: "FAILED", errorMessage: message };
  }
}

export async function sendWelcomeOnboardingEmail(params: {
  buyerAccessId: number;
  buyerName: string;
  buyerEmail: string;
  transactionId: string;
}) {
  const settings = await getAppSettings();
  const html = wrapExecutiveLayout({
    kicker: "BOAS-VINDAS · MÉTODO ID360",
    title: `Bem-vindo(a) ao Método ID360, ${params.buyerName}`,
    supportEmail: settings.supportEmail,
    rootDomain: settings.rootDomain,
    bodyHtml: `
      <p style="margin-top:0;">Sua inscrição na <strong>Auditoria Psicoemocional e Executiva ID360</strong> foi confirmada com sucesso (Pedido <code>${escapeHtml(params.transactionId)}</code>).</p>
      <p>Nos próximos minutos, você receberá um <strong>segundo e-mail separado</strong> com suas credenciais exclusivas de acesso à plataforma.</p>
      <div style="background:#faf7f0;border:1px solid #e2d5be;border-radius:12px;padding:18px 20px;margin:20px 0;">
        <div style="font-size:12px;font-weight:800;color:#896f3d;text-transform:uppercase;letter-spacing:1px;margin-bottom:8px;">Como extrair precisão máxima do seu diagnóstico</div>
        <ul style="margin:0;padding-left:18px;color:#1a293f;font-size:14px;">
          <li style="margin-bottom:6px;">Reserve <strong>18 a 25 minutos</strong> em local tranquilo e sem interrupções.</li>
          <li style="margin-bottom:6px;">Responda considerando o seu comportamento real nos últimos <strong>90 dias</strong>.</li>
          <li style="margin-bottom:6px;">Ao finalizar as duas etapas (64 vetores pessoais + 64 executivos), os seus <strong>3 Cadernos em PDF</strong> serão liberados imediatamente.</li>
        </ul>
      </div>
      <p style="margin-bottom:0;">Qualquer dúvida sobre seu atendimento ou sobre os livros bônus <em>Curando Almas Feridas</em> e <em>A Escada Invisível</em>, responda diretamente ou escreva para <a href="mailto:${escapeHtml(settings.supportEmail)}" style="color:#896f3d;font-weight:700;">${escapeHtml(settings.supportEmail)}</a>.</p>
    `,
  });

  return dispatchEmail({
    buyerAccessId: params.buyerAccessId,
    to: params.buyerEmail,
    from: settings.welcomeSenderEmail,
    replyTo: settings.supportEmail,
    templateType: "WELCOME_ONBOARDING",
    subject: "Boas-vindas ao Método ID360 — Sua jornada começa agora",
    html,
  });
}

export async function sendAccessCredentialsEmail(params: {
  buyerAccessId: number;
  buyerName: string;
  buyerEmail: string;
  plainPassword: string;
  isRegenerated?: boolean;
}) {
  const settings = await getAppSettings();
  const accessUrl = `${settings.primaryDomain.replace(/\/$/, "")}/acesso`;
  const html = wrapExecutiveLayout({
    kicker: "CREDENCIAIS EXCLUSIVAS · ACESSO ID360",
    title: params.isRegenerated
      ? "Sua nova senha exclusiva de acesso ao ID360"
      : "Seu acesso exclusivo ao Diagnóstico ID360 está liberado",
    supportEmail: settings.supportEmail,
    rootDomain: settings.rootDomain,
    bodyHtml: `
      <p style="margin-top:0;">Olá, <strong>${escapeHtml(params.buyerName)}</strong>. Utilize os dados individuais abaixo para acessar a área restrita do seu Diagnóstico ID360:</p>
      <div style="background:#1a293f;border:2px solid #896f3d;border-radius:12px;padding:22px;margin:20px 0;color:#ffffff;">
        <div style="font-size:12px;color:#d4b475;font-family:'JetBrains Mono',monospace;text-transform:uppercase;letter-spacing:1px;margin-bottom:10px;">Dados de Logon</div>
        <p style="margin:6px 0;font-size:14px;"><strong>Portal:</strong> <a href="${escapeHtml(accessUrl)}" style="color:#e5cfa3;">${escapeHtml(accessUrl)}</a></p>
        <p style="margin:6px 0;font-size:14px;"><strong>E-mail:</strong> ${escapeHtml(params.buyerEmail)}</p>
        <p style="margin:6px 0;font-size:16px;"><strong>Senha Única:</strong> <code style="background:#404751;padding:4px 10px;border-radius:6px;color:#ffffff;font-family:'JetBrains Mono',monospace;letter-spacing:1px;">${escapeHtml(params.plainPassword)}</code></p>
      </div>
      <div style="text-align:center;margin:24px 0;">
        <a href="${escapeHtml(accessUrl)}" style="display:inline-block;background:#896f3d;color:#ffffff;text-decoration:none;font-weight:700;font-size:14px;padding:14px 28px;border-radius:10px;">ACESSAR MEU DIAGNÓSTICO ID360 →</a>
      </div>
      <div style="background:#fbe9eb;border:1px solid #eab8c0;border-radius:10px;padding:14px 16px;font-size:13px;color:#8c1d2e;">
        <strong>Política de Segurança e Licença Individual:</strong><br/>
        • No seu primeiro login, o sistema vincula este acesso a <strong>1 único IP e 1 único dispositivo</strong> para impedir compartilhamento.<br/>
        • Após concluir as 128 afirmações, apenas o resultado e a exportação PDF ficarão disponíveis. Para reiniciar em caso de erro de preenchimento, acione o suporte (<a href="mailto:${escapeHtml(settings.supportEmail)}" style="color:#8c1d2e;font-weight:700;">${escapeHtml(settings.supportEmail)}</a>).
      </div>
    `,
  });

  return dispatchEmail({
    buyerAccessId: params.buyerAccessId,
    to: params.buyerEmail,
    from: settings.accessSenderEmail,
    replyTo: settings.supportEmail,
    templateType: "ACCESS_CREDENTIALS",
    subject: params.isRegenerated
      ? "Sua nova senha de acesso ao Diagnóstico ID360"
      : "Seu acesso exclusivo e senha única — Diagnóstico ID360",
    html,
  });
}

export async function sendDiagnosticCompletedEmail(params: {
  buyerAccessId: number;
  buyerName: string;
  buyerEmail: string;
  globalIndex: number;
  bandLabel: string;
}) {
  const settings = await getAppSettings();
  const accessUrl = `${settings.primaryDomain.replace(/\/$/, "")}/acesso`;
  const html = wrapExecutiveLayout({
    kicker: "DIAGNÓSTICO CONCLUÍDO · ID360",
    title: "Seu Dossiê 360° foi consolidado",
    supportEmail: settings.supportEmail,
    rootDomain: settings.rootDomain,
    bodyHtml: `
      <p style="margin-top:0;">Parabéns pela conclusão, <strong>${escapeHtml(params.buyerName)}</strong>. Todas as 128 afirmações foram processadas pelo Algoritmo de Impacto Cruzado.</p>
      <div style="background:#f8f9fb;border:1px solid #dce1e7;border-radius:12px;padding:18px 20px;margin:18px 0;">
        <div style="font-size:12px;color:#896f3d;font-weight:800;text-transform:uppercase;">Síntese do Resultado</div>
        <p style="margin:8px 0 0;font-size:16px;color:#1a293f;"><strong>Índice Global ID360:</strong> ${params.globalIndex.toFixed(1)} / 100 (${escapeHtml(params.bandLabel)})</p>
      </div>
      <p>Sempre que entrar novamente pelo seu dispositivo autorizado em <a href="${escapeHtml(accessUrl)}" style="color:#896f3d;font-weight:700;">${escapeHtml(accessUrl)}</a>, o sistema exibirá diretamente os seus <strong>3 Cadernos Analíticos</strong> e os botões de exportação em PDF.</p>
      <p style="margin-bottom:0;">Caso tenha respondido alguma etapa por engano e precise refazer o diagnóstico, entre em contato com nossa equipe pelo e-mail <a href="mailto:${escapeHtml(settings.supportEmail)}" style="color:#896f3d;font-weight:700;">${escapeHtml(settings.supportEmail)}</a> ou use o botão de solicitação na página de resultado.</p>
    `,
  });

  return dispatchEmail({
    buyerAccessId: params.buyerAccessId,
    to: params.buyerEmail,
    from: settings.accessSenderEmail,
    replyTo: settings.supportEmail,
    templateType: "DIAGNOSTIC_COMPLETED",
    subject: "Seu Dossiê ID360 está pronto — Acesse seu resultado",
    html,
  });
}

export async function sendResetRequestEmails(params: {
  buyerAccessId: number;
  buyerName: string;
  buyerEmail: string;
  reason: string;
}) {
  const settings = await getAppSettings();
  const adminUrl = `${settings.primaryDomain.replace(/\/$/, "")}/interno`;

  const buyerHtml = wrapExecutiveLayout({
    kicker: "ATENDIMENTO · SUPORTE ID360",
    title: "Recebemos sua solicitação de reinício do diagnóstico",
    supportEmail: settings.supportEmail,
    rootDomain: settings.rootDomain,
    bodyHtml: `
      <p style="margin-top:0;">Olá, <strong>${escapeHtml(params.buyerName)}</strong>. Registramos sua solicitação para reiniciar o questionário ID360.</p>
      <div style="background:#faf7f0;border:1px solid #e2d5be;border-radius:10px;padding:14px 16px;margin:16px 0;font-size:14px;">
        <strong>Motivo informado:</strong><br/>
        ${escapeHtml(params.reason)}
      </div>
      <p style="margin-bottom:0;">Nossa equipe de suporte analisará e liberará o novo preenchimento em breve pelo e-mail <a href="mailto:${escapeHtml(settings.supportEmail)}" style="color:#896f3d;font-weight:700;">${escapeHtml(settings.supportEmail)}</a>.</p>
    `,
  });

  const supportHtml = wrapExecutiveLayout({
    kicker: "SOLICITAÇÃO INTERNA · RESET ID360",
    title: `Pedido de reinício de diagnóstico #${params.buyerAccessId}`,
    supportEmail: settings.supportEmail,
    rootDomain: settings.rootDomain,
    bodyHtml: `
      <p style="margin-top:0;">Um participante solicitou o reinício manual do Diagnóstico ID360:</p>
      <ul>
        <li><strong>Nome:</strong> ${escapeHtml(params.buyerName)}</li>
        <li><strong>E-mail:</strong> ${escapeHtml(params.buyerEmail)}</li>
        <li><strong>Motivo:</strong> ${escapeHtml(params.reason)}</li>
      </ul>
      <div style="text-align:center;margin:22px 0;">
        <a href="${escapeHtml(adminUrl)}" style="display:inline-block;background:#1a293f;color:#ffffff;text-decoration:none;font-weight:700;font-size:13px;padding:12px 24px;border-radius:8px;">ABRIR PAINEL ADMINISTRATIVO →</a>
      </div>
    `,
  });

  const [buyerAck, supportAlert] = await Promise.all([
    dispatchEmail({
      buyerAccessId: params.buyerAccessId,
      to: params.buyerEmail,
      from: settings.supportSenderEmail,
      replyTo: settings.supportEmail,
      templateType: "RESET_REQUEST_BUYER_ACK",
      subject: "Solicitação de reinício recebida — Suporte ID360",
      html: buyerHtml,
    }),
    dispatchEmail({
      buyerAccessId: params.buyerAccessId,
      to: settings.supportEmail,
      from: settings.supportSenderEmail,
      replyTo: params.buyerEmail,
      templateType: "RESET_REQUEST_SUPPORT_ALERT",
      subject: `[Suporte ID360] Pedido de reinício: ${params.buyerName}`,
      html: supportHtml,
    }),
  ]);

  return { buyerAck, supportAlert };
}

export async function sendDiagnosticResetApprovedEmail(params: {
  buyerAccessId: number;
  buyerName: string;
  buyerEmail: string;
}) {
  const settings = await getAppSettings();
  const accessUrl = `${settings.primaryDomain.replace(/\/$/, "")}/acesso`;
  const html = wrapExecutiveLayout({
    kicker: "SUPORTE ID360 · LIBERAÇÃO CONCLUÍDA",
    title: "Seu Diagnóstico ID360 foi reiniciado",
    supportEmail: settings.supportEmail,
    rootDomain: settings.rootDomain,
    bodyHtml: `
      <p style="margin-top:0;">Olá, <strong>${escapeHtml(params.buyerName)}</strong>. Conforme solicitado ao suporte, o seu questionário do Método ID360 foi reiniciado.</p>
      <p>Você já pode acessar normalmente com seu e-mail e senha em <a href="${escapeHtml(accessUrl)}" style="color:#896f3d;font-weight:700;">${escapeHtml(accessUrl)}</a> para responder novamente às 128 afirmações.</p>
    `,
  });

  return dispatchEmail({
    buyerAccessId: params.buyerAccessId,
    to: params.buyerEmail,
    from: settings.supportSenderEmail,
    replyTo: settings.supportEmail,
    templateType: "DIAGNOSTIC_RESET_APPROVED",
    subject: "Seu Diagnóstico ID360 foi reiniciado pelo suporte",
    html,
  });
}

export async function sendSecurityBlockedAlertEmail(params: {
  buyerAccessId: number;
  buyerName: string;
  buyerEmail: string;
  attemptedIp: string;
  boundIp: string;
  reasonLabel: string;
}) {
  const settings = await getAppSettings();
  const html = wrapExecutiveLayout({
    kicker: "ALERTA DE SEGURANÇA · ID360",
    title: "Tentativa de acesso em outro IP ou dispositivo bloqueada",
    supportEmail: settings.supportEmail,
    rootDomain: settings.rootDomain,
    bodyHtml: `
      <p style="margin-top:0;">Olá, <strong>${escapeHtml(params.buyerName)}</strong>. Detectamos uma tentativa de acesso ao seu Diagnóstico ID360 que divergiu do IP ou dispositivo autorizado:</p>
      <div style="background:#fbe9eb;border:1px solid #eab8c0;border-radius:10px;padding:14px 16px;margin:16px 0;font-size:13px;color:#8c1d2e;">
        <strong>Motivo do bloqueio:</strong> ${escapeHtml(params.reasonLabel)}<br/>
        <strong>IP autorizado:</strong> <code>${escapeHtml(params.boundIp)}</code><br/>
        <strong>IP da tentativa:</strong> <code>${escapeHtml(params.attemptedIp)}</code>
      </div>
      <p style="margin-bottom:0;">Se foi você tentando acessar de uma nova rede ou aparelho legítimo, responda para <a href="mailto:${escapeHtml(settings.supportEmail)}" style="color:#896f3d;font-weight:700;">${escapeHtml(settings.supportEmail)}</a> solicitando a liberação do novo dispositivo.</p>
    `,
  });

  return dispatchEmail({
    buyerAccessId: params.buyerAccessId,
    to: params.buyerEmail,
    from: settings.securitySenderEmail,
    replyTo: settings.supportEmail,
    templateType: "SECURITY_BLOCKED_ALERT",
    subject: "Alerta de Segurança ID360 — Acesso bloqueado em outro IP/dispositivo",
    html,
  });
}

export async function sendPurchaseConfirmationEmail(params: {
  buyerAccessId: number;
  buyerName: string;
  buyerEmail: string;
  transactionId: string;
  productName: string;
}) {
  const settings = await getAppSettings();
  const accessUrl = `${settings.primaryDomain.replace(/\/$/, "")}/acesso`;
  const html = wrapExecutiveLayout({
    kicker: "CONFIRMAÇÃO DE COMPRA · COMPROVANTE ID360",
    title: `Pedido confirmado — ${params.productName}`,
    supportEmail: settings.supportEmail,
    rootDomain: settings.rootDomain,
    bodyHtml: `
      <p style="margin-top:0;">Olá, <strong>${escapeHtml(params.buyerName)}</strong>. Confirmamos o pagamento do seu acesso ao <strong>Método ID360</strong> pela Hotmart.</p>
      <div style="background:#f8f9fb;border:1px solid #dce1e7;border-radius:12px;padding:18px 20px;margin:18px 0;font-size:14px;">
        <div style="font-size:11px;font-weight:800;color:#896f3d;text-transform:uppercase;letter-spacing:1px;margin-bottom:8px;">Resumo da Aquisição</div>
        <p style="margin:4px 0;"><strong>Produto:</strong> ${escapeHtml(params.productName)}</p>
        <p style="margin:4px 0;"><strong>Transação Hotmart:</strong> <code>${escapeHtml(params.transactionId)}</code></p>
        <p style="margin:4px 0;"><strong>Titular:</strong> ${escapeHtml(params.buyerEmail)}</p>
        <p style="margin:4px 0;"><strong>Garantia Incondicional:</strong> 7 dias corridos</p>
      </div>
      <p><strong>O que está incluso na sua licença:</strong></p>
      <ul style="padding-left:18px;font-size:14px;">
        <li>Auditoria completa com 128 vetores (64 pessoais + 64 executivos)</li>
        <li>3 Cadernos Analíticos e Roteiro Tático 30-60-90 dias em PDF</li>
        <li>2 Livros Digitais Bônus liberados na área exclusiva após concluir o diagnóstico</li>
      </ul>
      <p style="margin-bottom:0;">Sua senha exclusiva e seu e-mail de boas-vindas são enviados separadamente para sua caixa de entrada. Portal de acesso: <a href="${escapeHtml(accessUrl)}" style="color:#896f3d;font-weight:700;">${escapeHtml(accessUrl)}</a>.</p>
    `,
  });

  return dispatchEmail({
    buyerAccessId: params.buyerAccessId,
    to: params.buyerEmail,
    from: settings.purchaseSenderEmail,
    replyTo: settings.supportEmail,
    templateType: "PURCHASE_CONFIRMATION",
    subject: `Comprovante de Compra ID360 — Pedido ${params.transactionId}`,
    html,
  });
}

export async function sendAbandonedDiagnosticReminderEmail(params: {
  buyerAccessId: number;
  buyerName: string;
  buyerEmail: string;
  stage: "24h" | "48h";
  answeredCount: number;
}) {
  const settings = await getAppSettings();
  const accessUrl = `${settings.primaryDomain.replace(/\/$/, "")}/acesso`;
  const templateType =
    params.stage === "48h" ? "ABANDONED_REMINDER_48H" : "ABANDONED_REMINDER_24H";

  const progressText =
    params.answeredCount > 0
      ? `Você já respondeu <strong>${params.answeredCount} de 128 afirmações</strong> e seu progresso está salvo com segurança.`
      : `Seu acesso exclusivo já está liberado e aguardando seu primeiro logon para mapear os 128 vetores.`;

  const html = wrapExecutiveLayout({
    kicker:
      params.stage === "48h"
        ? "LEMBRETE FINAL · MÉTODO ID360"
        : "SUA AUDITORIA ID360 ESTÁ SALVA",
    title:
      params.stage === "48h"
        ? `${params.buyerName}, falta pouco para liberar seu Dossiê 360° e seus 2 Bônus`
        : `Continue de onde parou no Diagnóstico ID360, ${params.buyerName}`,
    supportEmail: settings.supportEmail,
    rootDomain: settings.rootDomain,
    bodyHtml: `
      <p style="margin-top:0;">Olá, <strong>${escapeHtml(params.buyerName)}</strong>.</p>
      <p>${progressText}</p>
      <p>Assim que finalizar as duas etapas (pessoal e liderança), o sistema libera na hora seus <strong>3 Cadernos em PDF</strong>, seu plano de ação <strong>30-60-90 dias</strong> e os downloads exclusivos dos livros digitais <em>Curando Almas Feridas</em> e <em>A Escada Invisível</em>.</p>
      <div style="text-align:center;margin:24px 0;">
        <a href="${escapeHtml(accessUrl)}" style="display:inline-block;background:#896f3d;color:#ffffff;text-decoration:none;font-weight:700;font-size:14px;padding:14px 28px;border-radius:10px;">RETOMAR MEU DIAGNÓSTICO AGORA →</a>
      </div>
      <p style="margin-bottom:0;font-size:13px;color:#646d7a;">Lembre-se de acessar a partir do mesmo IP e dispositivo vinculados à sua licença. Precisa de ajuda? Fale com <a href="mailto:${escapeHtml(settings.supportEmail)}" style="color:#896f3d;font-weight:700;">${escapeHtml(settings.supportEmail)}</a>.</p>
    `,
  });

  return dispatchEmail({
    buyerAccessId: params.buyerAccessId,
    to: params.buyerEmail,
    from: settings.welcomeSenderEmail,
    replyTo: settings.supportEmail,
    templateType,
    subject:
      params.stage === "48h"
        ? "Não deixe seu Dossiê ID360 e seus 2 bônus parados — Retome agora"
        : "Seu progresso no Diagnóstico ID360 está salvo — Conclua em minutos",
    html,
  });
}

export async function sendAdminTestEmail(toEmail: string) {
  const settings = await getAppSettings();
  const html = wrapExecutiveLayout({
    kicker: "TESTE DE INFRAESTRUTURA · RESEND",
    title: "Conexão de E-mail Método ID360 configurada",
    supportEmail: settings.supportEmail,
    rootDomain: settings.rootDomain,
    bodyHtml: `
      <p style="margin-top:0;">Este é um disparo de teste realizado pelo Painel Administrativo do <strong>Método ID360</strong>.</p>
      <ul>
        <li><strong>Remetente Compra/Comercial:</strong> ${escapeHtml(settings.purchaseSenderEmail)}</li>
        <li><strong>Remetente Boas-vindas:</strong> ${escapeHtml(settings.welcomeSenderEmail)}</li>
        <li><strong>Remetente Credenciais:</strong> ${escapeHtml(settings.accessSenderEmail)}</li>
        <li><strong>Remetente Suporte:</strong> ${escapeHtml(settings.supportSenderEmail)}</li>
        <li><strong>Remetente Segurança:</strong> ${escapeHtml(settings.securitySenderEmail)}</li>
      </ul>
    `,
  });

  return dispatchEmail({
    buyerAccessId: null,
    to: toEmail,
    from: settings.supportSenderEmail,
    replyTo: settings.supportEmail,
    templateType: "ADMIN_TEST_EMAIL",
    subject: "[Teste] Integração Resend — Método ID360",
    html,
  });
}

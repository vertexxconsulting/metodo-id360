import crypto from "node:crypto";
import { getAppSettings } from "./db";
import { ENV } from "./_core/env";

function sha256Hex(value: string): string {
  return crypto.createHash("sha256").update(value).digest("hex");
}

export async function sendMetaCapiPurchaseEvent(params: {
  transactionId: string;
  buyerEmail: string;
  buyerPhone?: string | null;
  buyerName?: string | null;
  clientIp?: string;
  userAgent?: string;
  valueBRL?: number;
}): Promise<{
  status: "SENT" | "SKIPPED_NOT_CONFIGURED" | "FAILED";
  error?: string;
}> {
  const settings = await getAppSettings();
  const pixelId = (settings.metaPixelId || ENV.metaPixelId || "").trim();
  const accessToken = (settings.metaCapiToken || ENV.metaCapiToken || "").trim();

  if (!pixelId || !accessToken) {
    return { status: "SKIPPED_NOT_CONFIGURED" };
  }

  try {
    const cleanEmail = params.buyerEmail.trim().toLowerCase();
    const cleanPhone = (params.buyerPhone || "").replace(/\D/g, "");
    const nameParts = (params.buyerName || "").trim().toLowerCase().split(/\s+/);
    const firstName = nameParts[0] || "";
    const lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1]! : "";

    const userData: Record<string, unknown> = {
      em: [sha256Hex(cleanEmail)],
    };
    if (cleanPhone) userData.ph = [sha256Hex(cleanPhone)];
    if (firstName) userData.fn = [sha256Hex(firstName)];
    if (lastName) userData.ln = [sha256Hex(lastName)];
    if (params.clientIp) userData.client_ip_address = params.clientIp;
    if (params.userAgent) userData.client_user_agent = params.userAgent;

    const payload = {
      data: [
        {
          event_name: "Purchase",
          event_time: Math.floor(Date.now() / 1000),
          event_id: params.transactionId,
          action_source: "website",
          event_source_url: `${settings.primaryDomain.replace(/\/$/, "")}/obrigado`,
          user_data: userData,
          custom_data: {
            currency: "BRL",
            value: params.valueBRL ?? 47.0,
            order_id: params.transactionId,
            content_name: "Diagnóstico Comportamental ID360",
            content_type: "product",
          },
        },
      ],
    };

    const res = await fetch(
      `https://graph.facebook.com/v21.0/${encodeURIComponent(pixelId)}/events?access_token=${encodeURIComponent(accessToken)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );

    if (!res.ok) {
      const errText = await res.text().catch(() => res.statusText);
      return { status: "FAILED", error: errText };
    }

    return { status: "SENT" };
  } catch (err) {
    return {
      status: "FAILED",
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

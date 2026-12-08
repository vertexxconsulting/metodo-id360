import type { Express, Request, Response } from "express";
import {
  createBuyerAccess,
  getAppSettings,
  getBuyerAccessByTransactionId,
  insertSecurityAuditLog,
  updateBuyerAccessById,
} from "./db";
import {
  sendAccessCredentialsEmail,
  sendPurchaseConfirmationEmail,
  sendWelcomeOnboardingEmail,
} from "./email";
import { sendMetaCapiPurchaseEvent } from "./metaCapi";
import {
  extractClientIp,
  extractUserAgent,
  generateRandomAccessPassword,
  hashPassword,
  timingSafeStringEqual,
} from "./security";
import { ENV } from "./_core/env";

interface ParsedHotmartPayload {
  event: string;
  transactionId: string;
  subscriberCode: string | null;
  productName: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string | null;
  buyerDocument: string | null;
  hottok: string;
}

function parseHotmartBody(body: Record<string, unknown>): ParsedHotmartPayload | null {
  const data = (body.data && typeof body.data === "object"
    ? (body.data as Record<string, unknown>)
    : body) as Record<string, unknown>;

  const buyer = (data.buyer && typeof data.buyer === "object"
    ? (data.buyer as Record<string, unknown>)
    : {}) as Record<string, unknown>;

  const purchase = (data.purchase && typeof data.purchase === "object"
    ? (data.purchase as Record<string, unknown>)
    : {}) as Record<string, unknown>;

  const product = (data.product && typeof data.product === "object"
    ? (data.product as Record<string, unknown>)
    : {}) as Record<string, unknown>;

  const subscription = (data.subscription && typeof data.subscription === "object"
    ? (data.subscription as Record<string, unknown>)
    : {}) as Record<string, unknown>;

  const subscriber = (subscription.subscriber && typeof subscription.subscriber === "object"
    ? (subscription.subscriber as Record<string, unknown>)
    : {}) as Record<string, unknown>;

  const event = String(body.event || purchase.status || body.status || "")
    .trim()
    .toUpperCase();

  const buyerEmail = String(buyer.email || data.email || body.email || "")
    .trim()
    .toLowerCase();

  const rawTransactionId = String(
    purchase.transaction ||
      body.transaction ||
      body.trans ||
      body.xcod ||
      body.id ||
      ""
  ).trim();
  const transactionId =
    rawTransactionId ||
    (event && buyerEmail ? `HOTMART-TEST-${Date.now()}` : "");

  const fullNameFromParts = [body.first_name, body.last_name]
    .filter((v) => typeof v === "string" && v.trim())
    .map((v) => String(v).trim())
    .join(" ");

  const buyerName = String(
    buyer.name ||
      data.name ||
      body.name ||
      fullNameFromParts ||
      buyerEmail.split("@")[0] ||
      "Participante ID360"
  ).trim();

  if (!event || !transactionId || !buyerEmail) {
    return null;
  }

  const localPhone =
    body.phone_local_code && body.phone_number
      ? `${String(body.phone_local_code).trim()}${String(body.phone_number).trim()}`
      : "";
  const phoneRaw =
    buyer.checkout_phone ||
    buyer.phone ||
    localPhone ||
    body.phone ||
    body.phone_number ||
    "";
  const docRaw = buyer.document || body.doc || "";
  const productName = String(product.name || body.prod_name || "Diagnóstico ID360").trim();
  const subscriberCode = subscriber.code
    ? String(subscriber.code)
    : body.subscriber_code
      ? String(body.subscriber_code)
      : null;
  const hottok = String(body.hottok || data.hottok || "");

  return {
    event,
    transactionId,
    subscriberCode,
    productName,
    buyerName,
    buyerEmail,
    buyerPhone: phoneRaw ? String(phoneRaw).trim() : null,
    buyerDocument: docRaw ? String(docRaw).trim() : null,
    hottok,
  };
}

const APPROVAL_EVENTS = new Set([
  "PURCHASE_APPROVED",
  "PURCHASE_COMPLETE",
  "APPROVED",
  "COMPLETED",
]);
const REVOCATION_EVENTS = new Set([
  "PURCHASE_REFUNDED",
  "PURCHASE_CANCELED",
  "PURCHASE_CHARGEBACK",
  "PURCHASE_PROTEST",
  "REFUNDED",
  "CANCELED",
  "CHARGEBACK",
]);

export function registerHotmartWebhookRoute(app: Express) {
  app.get("/api/webhooks/hotmart", (_req: Request, res: Response) => {
    res.status(200).json({
      ok: true,
      status: "online",
      endpoint: "/api/webhooks/hotmart",
      versions: ["2.0", "1.0"],
    });
  });

  app.post("/api/webhooks/hotmart", async (req: Request, res: Response) => {
    const ipAddress = extractClientIp(req);
    const userAgent = extractUserAgent(req);
    const body = (req.body && typeof req.body === "object" ? req.body : {}) as Record<
      string,
      unknown
    >;

    const parsed = parseHotmartBody(body);
    const headerHottok = String(req.headers["x-hotmart-hottok"] || "");
    const providedHottok = (
      headerHottok ||
      parsed?.hottok ||
      String(body.hottok || "")
    ).trim();

    const settings = await getAppSettings();
    const expectedHottok = (
      settings.hotmartHottok ||
      ENV.hotmartHottok ||
      ""
    ).trim();

    if (expectedHottok) {
      if (
        !providedHottok ||
        !timingSafeStringEqual(providedHottok, expectedHottok)
      ) {
        await insertSecurityAuditLog({
          buyerAccessId: null,
          emailAttempted: parsed?.buyerEmail || "unknown",
          eventType: "HOTMART_INVALID_HOTTOK",
          severity: "CRITICAL",
          ipAddress,
          userAgent,
          detailsJson: JSON.stringify({ event: parsed?.event || String(body.event || "unknown") }),
        });
        res.status(401).json({ ok: false, error: "Invalid Hotmart hottok" });
        return;
      }
    }

    if (!parsed) {
      if (body.event || body.status || providedHottok) {
        await insertSecurityAuditLog({
          buyerAccessId: null,
          emailAttempted: "hotmart-test-ping",
          eventType: "HOTMART_TEST_PING",
          severity: "INFO",
          ipAddress,
          userAgent,
          detailsJson: JSON.stringify({
            event: body.event || body.status || "PING",
            hasHottok: Boolean(providedHottok),
          }),
        });
        res.status(200).json({ ok: true, receivedTestPing: true });
        return;
      }
      res.status(400).json({
        ok: false,
        error: "Invalid Hotmart payload: event, transaction and buyer email are required",
      });
      return;
    }

    try {
      const existing = await getBuyerAccessByTransactionId(parsed.transactionId);

      if (APPROVAL_EVENTS.has(parsed.event)) {
        if (existing && existing.accessStatus !== "REFUNDED") {
          res.status(200).json({
            ok: true,
            idempotent: true,
            buyerAccessId: existing.id,
          });
          return;
        }

        const plainPassword = generateRandomAccessPassword();
        const passwordHash = hashPassword(plainPassword);

        let buyerRecord = existing;
        if (existing) {
          buyerRecord = await updateBuyerAccessById(existing.id, {
            hotmartEvent: parsed.event,
            buyerName: parsed.buyerName,
            buyerEmail: parsed.buyerEmail,
            buyerPhone: parsed.buyerPhone,
            passwordHash,
            passwordGeneratedAt: new Date(),
            accessStatus: "ACTIVE",
          });
        } else {
          buyerRecord = await createBuyerAccess({
            hotmartTransactionId: parsed.transactionId,
            hotmartSubscriberCode: parsed.subscriberCode,
            hotmartEvent: parsed.event,
            productName: parsed.productName,
            buyerName: parsed.buyerName,
            buyerEmail: parsed.buyerEmail,
            buyerPhone: parsed.buyerPhone,
            buyerDocument: parsed.buyerDocument,
            passwordHash,
            accessStatus: "ACTIVE",
            currentPhase: "0",
          });
        }

        await insertSecurityAuditLog({
          buyerAccessId: buyerRecord.id,
          emailAttempted: buyerRecord.buyerEmail,
          eventType: "HOTMART_WEBHOOK_RECEIVED",
          severity: "INFO",
          ipAddress,
          userAgent,
          detailsJson: JSON.stringify({
            event: parsed.event,
            transactionId: parsed.transactionId,
            productName: parsed.productName,
          }),
        });

        // Dispatch separated Purchase Confirmation, Welcome & Access Credentials emails + Meta CAPI
        const [purchaseResult, welcomeResult, credentialsResult, capiResult] =
          await Promise.all([
            sendPurchaseConfirmationEmail({
              buyerAccessId: buyerRecord.id,
              buyerName: buyerRecord.buyerName,
              buyerEmail: buyerRecord.buyerEmail,
              transactionId: parsed.transactionId,
              productName: parsed.productName,
            }),
            sendWelcomeOnboardingEmail({
              buyerAccessId: buyerRecord.id,
              buyerName: buyerRecord.buyerName,
              buyerEmail: buyerRecord.buyerEmail,
              transactionId: parsed.transactionId,
            }),
            sendAccessCredentialsEmail({
              buyerAccessId: buyerRecord.id,
              buyerName: buyerRecord.buyerName,
              buyerEmail: buyerRecord.buyerEmail,
              plainPassword,
            }),
            sendMetaCapiPurchaseEvent({
              transactionId: parsed.transactionId,
              buyerEmail: buyerRecord.buyerEmail,
              buyerPhone: buyerRecord.buyerPhone,
              buyerName: buyerRecord.buyerName,
              clientIp: ipAddress,
              userAgent,
              valueBRL: 47.0,
            }),
          ]);

        res.status(200).json({
          ok: true,
          buyerAccessId: buyerRecord.id,
          emails: {
            purchaseConfirmation: purchaseResult.status,
            welcome: welcomeResult.status,
            credentials: credentialsResult.status,
          },
          metaCapi: capiResult.status,
        });
        return;
      }

      if (REVOCATION_EVENTS.has(parsed.event)) {
        if (!existing) {
          res.status(200).json({ ok: true, ignored: "Transaction not found" });
          return;
        }

        await updateBuyerAccessById(existing.id, {
          hotmartEvent: parsed.event,
          accessStatus: "REFUNDED",
          activeSessionTokenHash: null,
        });

        await insertSecurityAuditLog({
          buyerAccessId: existing.id,
          emailAttempted: existing.buyerEmail,
          eventType: "ACCESS_STATUS_CHANGED",
          severity: "WARN",
          ipAddress,
          userAgent,
          detailsJson: JSON.stringify({
            event: parsed.event,
            newStatus: "REFUNDED",
            transactionId: parsed.transactionId,
          }),
        });

        res.status(200).json({ ok: true, revoked: true, buyerAccessId: existing.id });
        return;
      }

      await insertSecurityAuditLog({
        buyerAccessId: existing?.id ?? null,
        emailAttempted: parsed.buyerEmail,
        eventType: "HOTMART_EVENT_IGNORED",
        severity: "INFO",
        ipAddress,
        userAgent,
        detailsJson: JSON.stringify({
          event: parsed.event,
          transactionId: parsed.transactionId,
        }),
      });

      res.status(200).json({ ok: true, ignoredEvent: parsed.event });
    } catch (error) {
      console.error("[HotmartWebhook] Processing error:", error);
      res.status(500).json({ ok: false, error: "Webhook processing failed" });
    }
  });
}

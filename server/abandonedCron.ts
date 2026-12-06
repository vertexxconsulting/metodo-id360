import type { Express, Request, Response } from "express";
import {
  findIncompleteBuyerAccessesForRecovery,
  insertSecurityAuditLog,
  updateBuyerAccessById,
} from "./db";
import { sendAbandonedDiagnosticReminderEmail } from "./email";
import { extractClientIp, extractUserAgent, timingSafeStringEqual } from "./security";
import { ENV } from "./_core/env";
import { sdk } from "./_core/sdk";

export async function processAbandonedDiagnosticReminders(): Promise<{
  scanned: number;
  sent24h: number;
  sent48h: number;
}> {
  const candidates = await findIncompleteBuyerAccessesForRecovery();
  const nowMs = Date.now();
  const HOURS_24_MS = 24 * 60 * 60 * 1000;
  const HOURS_48_MS = 48 * 60 * 60 * 1000;

  let sent24h = 0;
  let sent48h = 0;

  for (const buyer of candidates) {
    const refTimeMs = (buyer.lastAccessAt || buyer.createdAt).getTime();
    const elapsedMs = nowMs - refTimeMs;

    let answeredCount = 0;
    if (buyer.draftAnswersJson) {
      try {
        const parsed = JSON.parse(buyer.draftAnswersJson) as {
          pessoalAnswers?: Record<string, unknown>;
          profissionalAnswers?: Record<string, unknown>;
        };
        answeredCount =
          Object.keys(parsed.pessoalAnswers || {}).length +
          Object.keys(parsed.profissionalAnswers || {}).length;
      } catch {
        answeredCount = 0;
      }
    }

    if (elapsedMs >= HOURS_48_MS && !buyer.abandonedReminder48hSentAt) {
      const res = await sendAbandonedDiagnosticReminderEmail({
        buyerAccessId: buyer.id,
        buyerName: buyer.buyerName,
        buyerEmail: buyer.buyerEmail,
        stage: "48h",
        answeredCount,
      });
      if (res.status !== "FAILED") {
        await updateBuyerAccessById(buyer.id, {
          abandonedReminder48hSentAt: new Date(),
          ...(buyer.abandonedReminder24hSentAt
            ? {}
            : { abandonedReminder24hSentAt: new Date() }),
        });
        sent48h++;
      }
      continue;
    }

    if (elapsedMs >= HOURS_24_MS && !buyer.abandonedReminder24hSentAt) {
      const res = await sendAbandonedDiagnosticReminderEmail({
        buyerAccessId: buyer.id,
        buyerName: buyer.buyerName,
        buyerEmail: buyer.buyerEmail,
        stage: "24h",
        answeredCount,
      });
      if (res.status !== "FAILED") {
        await updateBuyerAccessById(buyer.id, {
          abandonedReminder24hSentAt: new Date(),
        });
        sent24h++;
      }
    }
  }

  return { scanned: candidates.length, sent24h, sent48h };
}

export function registerAbandonedCronRoute(app: Express) {
  const handler = async (req: Request, res: Response) => {
    const authHeader = String(req.headers.authorization || "");
    const bearer = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";

    let authorized = false;
    if (ENV.cronSecret && bearer) {
      authorized = timingSafeStringEqual(bearer, ENV.cronSecret);
    }

    if (!authorized) {
      try {
        const adminUser = await sdk.authenticateRequest(req);
        if (adminUser.role === "admin") authorized = true;
      } catch {
        authorized = false;
      }
    }

    if (!authorized) {
      res.status(401).json({ ok: false, error: "Unauthorized cron execution" });
      return;
    }

    try {
      const result = await processAbandonedDiagnosticReminders();
      await insertSecurityAuditLog({
        buyerAccessId: null,
        emailAttempted: "system-cron",
        eventType: "ABANDONED_RECOVERY_CRON_RUN",
        severity: "INFO",
        ipAddress: extractClientIp(req),
        userAgent: extractUserAgent(req),
        detailsJson: JSON.stringify(result),
      });
      res.status(200).json({ ok: true, ...result });
    } catch (err) {
      console.error("[AbandonedCron] Error:", err);
      res.status(500).json({ ok: false, error: "Abandoned reminder cron failed" });
    }
  };

  app.get("/api/cron/abandoned-reminders", handler);
  app.post("/api/cron/abandoned-reminders", handler);
}

import { neon } from "@neondatabase/serverless";
import { and, asc, count, desc, eq, inArray, isNull, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-http";
import {
  appSettings,
  bonusAssets,
  buyerAccesses,
  emailLogs,
  InsertBuyerAccess,
  InsertEmailLog,
  InsertLead,
  InsertSecurityAuditLog,
  InsertUser,
  leads,
  securityAuditLogs,
  users,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;
let _sqlClient: ReturnType<typeof neon> | null = null;

export function getSqlClient() {
  if (!_sqlClient && ENV.databaseUrl) {
    _sqlClient = neon(ENV.databaseUrl);
  }
  return _sqlClient;
}

export async function getDb() {
  if (!_db && ENV.databaseUrl) {
    const sqlClient = getSqlClient();
    if (sqlClient) {
      _db = drizzle(sqlClient);
    }
  }
  return _db;
}

function requireDb(db: Awaited<ReturnType<typeof getDb>>) {
  if (!db) {
    throw new Error(
      "DATABASE_URL is not configured. Run `neon deploy` or set DATABASE_URL in .env.local."
    );
  }
  return db;
}

// ============================================================================
// Users & Neon Auth RBAC
// ============================================================================

export async function upsertUser(user: InsertUser) {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) return undefined;

  const values: InsertUser = {
    openId: user.openId,
    neonAuthUserId: user.neonAuthUserId ?? null,
    name: user.name ?? null,
    email: user.email ? user.email.toLowerCase().trim() : null,
    loginMethod: user.loginMethod ?? null,
    lastSignedIn: user.lastSignedIn ?? new Date(),
  };

  const updateSet: Record<string, unknown> = {
    updatedAt: new Date(),
    lastSignedIn: values.lastSignedIn,
  };

  if (user.name !== undefined) updateSet.name = user.name ?? null;
  if (user.email !== undefined) {
    updateSet.email = user.email ? user.email.toLowerCase().trim() : null;
  }
  if (user.loginMethod !== undefined) updateSet.loginMethod = user.loginMethod ?? null;
  if (user.neonAuthUserId !== undefined) updateSet.neonAuthUserId = user.neonAuthUserId ?? null;
  if (user.role !== undefined) {
    values.role = user.role;
    updateSet.role = user.role;
  }

  await db
    .insert(users)
    .values(values)
    .onConflictDoUpdate({
      target: users.openId,
      set: updateSet,
    });

  return getUserByOpenId(user.openId);
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select()
    .from(users)
    .where(eq(users.openId, openId))
    .limit(1);
  return result[0];
}

export async function getUserByEmail(email: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select()
    .from(users)
    .where(eq(users.email, email.toLowerCase().trim()))
    .limit(1);
  return result[0];
}

export async function countAdminUsers(): Promise<number> {
  const db = await getDb();
  if (!db) return 0;
  const rows = await db
    .select({ value: count() })
    .from(users)
    .where(eq(users.role, "admin"));
  return Number(rows[0]?.value ?? 0);
}

export async function getNeonAuthUserById(neonUserId: string): Promise<{
  id: string;
  email: string;
  name: string;
  role: string | null;
} | null> {
  const sqlClient = getSqlClient();
  if (!sqlClient) return null;
  try {
    const rows = (await sqlClient`
      SELECT id::text, email, name, role
      FROM neon_auth."user"
      WHERE id::text = ${neonUserId}
      LIMIT 1
    `) as Array<{ id: string; email: string; name: string; role: string | null }>;
    return rows[0] ?? null;
  } catch (err) {
    console.warn("[NeonAuth] Could not query neon_auth.user:", err);
    return null;
  }
}

export async function getNeonAuthUserByEmail(email: string): Promise<{
  id: string;
  email: string;
  name: string;
  role: string | null;
} | null> {
  const sqlClient = getSqlClient();
  if (!sqlClient) return null;
  try {
    const normalized = email.toLowerCase().trim();
    const rows = (await sqlClient`
      SELECT id::text, email, name, role
      FROM neon_auth."user"
      WHERE LOWER(email) = ${normalized}
      LIMIT 1
    `) as Array<{ id: string; email: string; name: string; role: string | null }>;
    return rows[0] ?? null;
  } catch (err) {
    console.warn("[NeonAuth] Could not query neon_auth.user by email:", err);
    return null;
  }
}

export async function promoteNeonAuthUserToAdmin(neonUserId: string) {
  const sqlClient = getSqlClient();
  if (!sqlClient) return;
  try {
    await sqlClient`
      UPDATE neon_auth."user"
      SET role = 'admin', "updatedAt" = CURRENT_TIMESTAMP
      WHERE id::text = ${neonUserId}
    `;
  } catch (err) {
    console.warn("[NeonAuth] Could not update neon_auth.user role:", err);
  }
}

// ============================================================================
// App Settings
// ============================================================================

const DEFAULT_SETTINGS = {
  id: 1,
  whatsappNumber: "",
  supportEmail: ENV.supportEmail,
  purchaseSenderEmail: ENV.resendFromPurchase,
  welcomeSenderEmail: ENV.resendFromWelcome,
  accessSenderEmail: ENV.resendFromAccess,
  supportSenderEmail: ENV.resendFromSupport,
  securitySenderEmail: ENV.resendFromSecurity,
  hotmartCheckoutUrl: ENV.hotmartCheckoutUrl,
  primaryDomain: ENV.primaryDomain,
  rootDomain: ENV.rootDomain,
  upsellEnabled: 1,
  upsellTitle: "Mentoria & Devolutiva Executiva Individual com Patrick Teixeira",
  upsellDescription:
    "Transforme o seu diagnóstico em execução acompanhada: destrave seus pontos de atrito pessoal e escale sua liderança nos próximos 90 dias.",
  upsellButtonText: "APLICAR PARA DEVOLUTIVA INDIVIDUAL",
  upsellUrl: "",
  metaPixelId: ENV.metaPixelId,
  metaCapiToken: ENV.metaCapiToken,
  gtmId: ENV.gtmId,
  heroVideoUrl: "",
  offerDeadlineText: "",
  hotmartHottok: ENV.hotmartHottok,
  updatedAt: new Date(),
};

export async function getAppSettings() {
  try {
    const db = await getDb();
    if (db) {
      const result = await db
        .select()
        .from(appSettings)
        .orderBy(asc(appSettings.id))
        .limit(1);
      if (result[0]) return result[0];
      const inserted = await db
        .insert(appSettings)
        .values({
          whatsappNumber: "",
          supportEmail: ENV.supportEmail,
          purchaseSenderEmail: ENV.resendFromPurchase,
          welcomeSenderEmail: ENV.resendFromWelcome,
          accessSenderEmail: ENV.resendFromAccess,
          supportSenderEmail: ENV.resendFromSupport,
          securitySenderEmail: ENV.resendFromSecurity,
          hotmartCheckoutUrl: ENV.hotmartCheckoutUrl,
          primaryDomain: ENV.primaryDomain,
          rootDomain: ENV.rootDomain,
          upsellEnabled: 1,
          upsellTitle: DEFAULT_SETTINGS.upsellTitle,
          upsellDescription: DEFAULT_SETTINGS.upsellDescription,
          upsellButtonText: DEFAULT_SETTINGS.upsellButtonText,
          upsellUrl: "",
          metaPixelId: ENV.metaPixelId,
          metaCapiToken: ENV.metaCapiToken,
          gtmId: ENV.gtmId,
          heroVideoUrl: "",
          offerDeadlineText: "",
          hotmartHottok: ENV.hotmartHottok,
        })
        .returning();
      if (inserted[0]) return inserted[0];
    }
  } catch (err) {
    console.warn("[Database] Failed to read appSettings, using env defaults:", err);
  }
  return DEFAULT_SETTINGS;
}

export async function updateAppSettings(patch: {
  whatsappNumber?: string;
  supportEmail?: string;
  purchaseSenderEmail?: string;
  welcomeSenderEmail?: string;
  accessSenderEmail?: string;
  supportSenderEmail?: string;
  securitySenderEmail?: string;
  hotmartCheckoutUrl?: string;
  primaryDomain?: string;
  rootDomain?: string;
  upsellEnabled?: number;
  upsellTitle?: string;
  upsellDescription?: string;
  upsellButtonText?: string;
  upsellUrl?: string;
  metaPixelId?: string;
  metaCapiToken?: string;
  gtmId?: string;
  heroVideoUrl?: string;
  offerDeadlineText?: string;
  hotmartHottok?: string;
}) {
  const db = requireDb(await getDb());
  const current = await getAppSettings();
  const nextValues = {
    whatsappNumber: patch.whatsappNumber ?? current.whatsappNumber,
    supportEmail: patch.supportEmail ?? current.supportEmail,
    purchaseSenderEmail: patch.purchaseSenderEmail ?? current.purchaseSenderEmail,
    welcomeSenderEmail: patch.welcomeSenderEmail ?? current.welcomeSenderEmail,
    accessSenderEmail: patch.accessSenderEmail ?? current.accessSenderEmail,
    supportSenderEmail: patch.supportSenderEmail ?? current.supportSenderEmail,
    securitySenderEmail: patch.securitySenderEmail ?? current.securitySenderEmail,
    hotmartCheckoutUrl: patch.hotmartCheckoutUrl ?? current.hotmartCheckoutUrl,
    primaryDomain: patch.primaryDomain ?? current.primaryDomain,
    rootDomain: patch.rootDomain ?? current.rootDomain,
    upsellEnabled: patch.upsellEnabled ?? current.upsellEnabled,
    upsellTitle: patch.upsellTitle ?? current.upsellTitle,
    upsellDescription: patch.upsellDescription ?? current.upsellDescription,
    upsellButtonText: patch.upsellButtonText ?? current.upsellButtonText,
    upsellUrl: patch.upsellUrl ?? current.upsellUrl,
    metaPixelId: patch.metaPixelId ?? current.metaPixelId,
    metaCapiToken: patch.metaCapiToken ?? current.metaCapiToken,
    gtmId: patch.gtmId ?? current.gtmId,
    heroVideoUrl: patch.heroVideoUrl ?? current.heroVideoUrl,
    offerDeadlineText: patch.offerDeadlineText ?? current.offerDeadlineText,
    hotmartHottok: patch.hotmartHottok ?? current.hotmartHottok,
    updatedAt: new Date(),
  };

  const existing = await db
    .select({ id: appSettings.id })
    .from(appSettings)
    .orderBy(asc(appSettings.id))
    .limit(1);

  if (existing[0]) {
    await db
      .update(appSettings)
      .set(nextValues)
      .where(eq(appSettings.id, existing[0].id));
  } else {
    await db.insert(appSettings).values(nextValues);
  }
  return getAppSettings();
}

export async function saveAppSettings(whatsappNumber: string) {
  return updateAppSettings({ whatsappNumber });
}

// ============================================================================
// Buyer Accesses (Hotmart + IP/Device Lock + Completion Lock + LGPD + Recovery)
// ============================================================================

export async function getBuyerAccessById(id: number) {
  const db = requireDb(await getDb());
  const rows = await db
    .select()
    .from(buyerAccesses)
    .where(eq(buyerAccesses.id, id))
    .limit(1);
  return rows[0];
}

export async function getBuyerAccessByTransactionId(transactionId: string) {
  const db = requireDb(await getDb());
  const rows = await db
    .select()
    .from(buyerAccesses)
    .where(eq(buyerAccesses.hotmartTransactionId, transactionId))
    .limit(1);
  return rows[0];
}

export async function getBuyerAccessesByEmail(email: string) {
  const db = requireDb(await getDb());
  return db
    .select()
    .from(buyerAccesses)
    .where(eq(buyerAccesses.buyerEmail, email.toLowerCase().trim()))
    .orderBy(desc(buyerAccesses.createdAt));
}

export async function createBuyerAccess(input: InsertBuyerAccess) {
  const db = requireDb(await getDb());
  const [created] = await db
    .insert(buyerAccesses)
    .values({
      ...input,
      buyerEmail: input.buyerEmail.toLowerCase().trim(),
    })
    .returning();
  return created;
}

export async function updateBuyerAccessById(
  id: number,
  patch: Partial<InsertBuyerAccess>
) {
  const db = requireDb(await getDb());
  const [updated] = await db
    .update(buyerAccesses)
    .set({
      ...patch,
      updatedAt: new Date(),
    })
    .where(eq(buyerAccesses.id, id))
    .returning();
  return updated;
}

export async function incrementSuspiciousAttempts(id: number) {
  const db = requireDb(await getDb());
  await db
    .update(buyerAccesses)
    .set({
      suspiciousAttempts: sql`${buyerAccesses.suspiciousAttempts} + 1`,
      updatedAt: new Date(),
    })
    .where(eq(buyerAccesses.id, id));
}

export async function listBuyerAccesses(limitCount = 250) {
  const db = requireDb(await getDb());
  return db
    .select()
    .from(buyerAccesses)
    .orderBy(desc(buyerAccesses.createdAt))
    .limit(limitCount);
}

export async function findIncompleteBuyerAccessesForRecovery() {
  const db = requireDb(await getDb());
  return db
    .select({
      id: buyerAccesses.id,
      buyerName: buyerAccesses.buyerName,
      buyerEmail: buyerAccesses.buyerEmail,
      accessStatus: buyerAccesses.accessStatus,
      currentPhase: buyerAccesses.currentPhase,
      draftAnswersJson: buyerAccesses.draftAnswersJson,
      createdAt: buyerAccesses.createdAt,
      lastAccessAt: buyerAccesses.lastAccessAt,
      abandonedReminder24hSentAt: buyerAccesses.abandonedReminder24hSentAt,
      abandonedReminder48hSentAt: buyerAccesses.abandonedReminder48hSentAt,
    })
    .from(buyerAccesses)
    .where(
      and(
        inArray(buyerAccesses.accessStatus, ["ACTIVE", "IN_PROGRESS"]),
        isNull(buyerAccesses.completedAt)
      )
    )
    .orderBy(desc(buyerAccesses.createdAt))
    .limit(500);
}

// ============================================================================
// Bonus Assets (Metadata-first to minimize Neon egress)
// ============================================================================

export async function listBonusAssetsMetadata() {
  const db = requireDb(await getDb());
  return db
    .select({
      id: bonusAssets.id,
      slug: bonusAssets.slug,
      title: bonusAssets.title,
      fileName: bonusAssets.fileName,
      mimeType: bonusAssets.mimeType,
      sizeBytes: bonusAssets.sizeBytes,
      storageProvider: bonusAssets.storageProvider,
      s3Key: bonusAssets.s3Key,
      updatedAt: bonusAssets.updatedAt,
    })
    .from(bonusAssets);
}

export async function getBonusAssetWithPayload(slug: string) {
  const db = requireDb(await getDb());
  const rows = await db
    .select()
    .from(bonusAssets)
    .where(eq(bonusAssets.slug, slug))
    .limit(1);
  return rows[0];
}

export async function upsertBonusAsset(input: {
  slug: string;
  title: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  storageProvider: "s3" | "postgres";
  s3Key?: string | null;
  contentBase64?: string | null;
}) {
  const db = requireDb(await getDb());
  const [saved] = await db
    .insert(bonusAssets)
    .values({
      slug: input.slug,
      title: input.title,
      fileName: input.fileName,
      mimeType: input.mimeType,
      sizeBytes: input.sizeBytes,
      storageProvider: input.storageProvider,
      s3Key: input.s3Key ?? null,
      contentBase64: input.contentBase64 ?? null,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: bonusAssets.slug,
      set: {
        title: input.title,
        fileName: input.fileName,
        mimeType: input.mimeType,
        sizeBytes: input.sizeBytes,
        storageProvider: input.storageProvider,
        s3Key: input.s3Key ?? null,
        contentBase64: input.contentBase64 ?? null,
        updatedAt: new Date(),
      },
    })
    .returning({
      id: bonusAssets.id,
      slug: bonusAssets.slug,
      title: bonusAssets.title,
      fileName: bonusAssets.fileName,
      mimeType: bonusAssets.mimeType,
      sizeBytes: bonusAssets.sizeBytes,
      storageProvider: bonusAssets.storageProvider,
      s3Key: bonusAssets.s3Key,
      updatedAt: bonusAssets.updatedAt,
    });

  return saved;
}

// ============================================================================
// Security Audit Logs
// ============================================================================

export async function insertSecurityAuditLog(entry: InsertSecurityAuditLog) {
  try {
    const db = await getDb();
    if (!db) return null;
    const [created] = await db
      .insert(securityAuditLogs)
      .values(entry)
      .returning();
    return created;
  } catch (err) {
    console.warn("[SecurityAudit] Failed to insert audit log:", err);
    return null;
  }
}

export async function listSecurityAuditLogs(limitCount = 300) {
  const db = requireDb(await getDb());
  return db
    .select()
    .from(securityAuditLogs)
    .orderBy(desc(securityAuditLogs.createdAt))
    .limit(limitCount);
}

// ============================================================================
// Email Logs (Resend)
// ============================================================================

export async function insertEmailLog(entry: InsertEmailLog) {
  try {
    const db = await getDb();
    if (!db) return null;
    const [created] = await db.insert(emailLogs).values(entry).returning();
    return created;
  } catch (err) {
    console.warn("[EmailLog] Failed to insert email log:", err);
    return null;
  }
}

export async function listEmailLogs(limitCount = 200) {
  const db = requireDb(await getDb());
  return db
    .select()
    .from(emailLogs)
    .orderBy(desc(emailLogs.createdAt))
    .limit(limitCount);
}

// ============================================================================
// Leads (Diagnostics History)
// ============================================================================

export async function insertLead(lead: InsertLead) {
  const db = requireDb(await getDb());
  const result = await db
    .insert(leads)
    .values(lead)
    .returning({ id: leads.id });
  return { id: Number(result[0].id) };
}

export async function listLeads() {
  const db = requireDb(await getDb());
  return db
    .select()
    .from(leads)
    .orderBy(desc(leads.createdAt))
    .limit(250);
}

export async function getAdminOverviewStats() {
  const db = requireDb(await getDb());
  const [
    totalBuyersRows,
    completedBuyersRows,
    pendingResetRows,
    blockedAttemptsRows,
    emailsSentRows,
    leadsCountRows,
  ] = await Promise.all([
    db.select({ value: count() }).from(buyerAccesses),
    db
      .select({ value: count() })
      .from(buyerAccesses)
      .where(eq(buyerAccesses.accessStatus, "COMPLETED")),
    db
      .select({ value: count() })
      .from(buyerAccesses)
      .where(sql`${buyerAccesses.resetRequestedAt} IS NOT NULL`),
    db
      .select({ value: count() })
      .from(securityAuditLogs)
      .where(eq(securityAuditLogs.severity, "CRITICAL")),
    db.select({ value: count() }).from(emailLogs),
    db.select({ value: count() }).from(leads),
  ]);

  return {
    totalBuyers: Number(totalBuyersRows[0]?.value ?? 0),
    completedDiagnostics: Number(completedBuyersRows[0]?.value ?? 0),
    pendingResetRequests: Number(pendingResetRows[0]?.value ?? 0),
    criticalSecurityAlerts: Number(blockedAttemptsRows[0]?.value ?? 0),
    totalEmailsLogged: Number(emailsSentRows[0]?.value ?? 0),
    totalLeads: Number(leadsCountRows[0]?.value ?? 0),
  };
}

import { neon } from "@neondatabase/serverless";
import { count, desc, eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-http";
import {
  appSettings,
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
  welcomeSenderEmail: ENV.resendFromWelcome,
  accessSenderEmail: ENV.resendFromAccess,
  supportSenderEmail: ENV.resendFromSupport,
  securitySenderEmail: ENV.resendFromSecurity,
  hotmartCheckoutUrl: ENV.hotmartCheckoutUrl,
  primaryDomain: ENV.primaryDomain,
  rootDomain: ENV.rootDomain,
  updatedAt: new Date(),
};

export async function getAppSettings() {
  try {
    const db = await getDb();
    if (db) {
      const result = await db.select().from(appSettings).limit(1);
      if (result[0]) return result[0];
      const inserted = await db
        .insert(appSettings)
        .values({
          whatsappNumber: "",
          supportEmail: ENV.supportEmail,
          welcomeSenderEmail: ENV.resendFromWelcome,
          accessSenderEmail: ENV.resendFromAccess,
          supportSenderEmail: ENV.resendFromSupport,
          securitySenderEmail: ENV.resendFromSecurity,
          hotmartCheckoutUrl: ENV.hotmartCheckoutUrl,
          primaryDomain: ENV.primaryDomain,
          rootDomain: ENV.rootDomain,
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
  welcomeSenderEmail?: string;
  accessSenderEmail?: string;
  supportSenderEmail?: string;
  securitySenderEmail?: string;
  hotmartCheckoutUrl?: string;
  primaryDomain?: string;
  rootDomain?: string;
}) {
  const db = requireDb(await getDb());
  const current = await getAppSettings();
  const nextValues = {
    whatsappNumber: patch.whatsappNumber ?? current.whatsappNumber,
    supportEmail: patch.supportEmail ?? current.supportEmail,
    welcomeSenderEmail: patch.welcomeSenderEmail ?? current.welcomeSenderEmail,
    accessSenderEmail: patch.accessSenderEmail ?? current.accessSenderEmail,
    supportSenderEmail: patch.supportSenderEmail ?? current.supportSenderEmail,
    securitySenderEmail: patch.securitySenderEmail ?? current.securitySenderEmail,
    hotmartCheckoutUrl: patch.hotmartCheckoutUrl ?? current.hotmartCheckoutUrl,
    primaryDomain: patch.primaryDomain ?? current.primaryDomain,
    rootDomain: patch.rootDomain ?? current.rootDomain,
    updatedAt: new Date(),
  };

  const existing = await db
    .select({ id: appSettings.id })
    .from(appSettings)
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
// Buyer Accesses (Hotmart + IP/Device Lock + Completion Lock)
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

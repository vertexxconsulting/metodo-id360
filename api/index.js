var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// drizzle/schema.ts
import {
  integer,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
  varchar
} from "drizzle-orm/pg-core";
var roleEnum, accessStatusEnum, users, appSettings, buyerAccesses, bonusAssets, securityAuditLogs, emailLogs, leads;
var init_schema = __esm({
  "drizzle/schema.ts"() {
    "use strict";
    roleEnum = pgEnum("role", ["user", "admin"]);
    accessStatusEnum = pgEnum("access_status", [
      "ACTIVE",
      "IN_PROGRESS",
      "COMPLETED",
      "BLOCKED",
      "REFUNDED"
    ]);
    users = pgTable("users", {
      id: serial("id").primaryKey(),
      openId: varchar("openId", { length: 64 }).notNull().unique(),
      neonAuthUserId: varchar("neonAuthUserId", { length: 64 }).unique(),
      name: text("name"),
      email: varchar("email", { length: 320 }),
      loginMethod: varchar("loginMethod", { length: 64 }),
      role: roleEnum("role").default("user").notNull(),
      createdAt: timestamp("createdAt").defaultNow().notNull(),
      updatedAt: timestamp("updatedAt").defaultNow().notNull(),
      lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull()
    });
    appSettings = pgTable("appSettings", {
      id: serial("id").primaryKey(),
      whatsappNumber: varchar("whatsappNumber", { length: 32 }).notNull().default(""),
      supportEmail: varchar("supportEmail", { length: 320 }).notNull().default("suporte@patrickteixeira.com"),
      purchaseSenderEmail: varchar("purchaseSenderEmail", { length: 320 }).notNull().default("Comercial ID360 <comercial@patrickteixeira.com>"),
      welcomeSenderEmail: varchar("welcomeSenderEmail", { length: 320 }).notNull().default("M\xE9todo ID360 <boasvindas@patrickteixeira.com>"),
      accessSenderEmail: varchar("accessSenderEmail", { length: 320 }).notNull().default("Acesso ID360 <acesso@patrickteixeira.com>"),
      supportSenderEmail: varchar("supportSenderEmail", { length: 320 }).notNull().default("Suporte ID360 <suporte@patrickteixeira.com>"),
      securitySenderEmail: varchar("securitySenderEmail", { length: 320 }).notNull().default("Seguran\xE7a ID360 <seguranca@patrickteixeira.com>"),
      hotmartCheckoutUrl: text("hotmartCheckoutUrl").notNull().default("https://pay.hotmart.com/P108819690P"),
      primaryDomain: varchar("primaryDomain", { length: 255 }).notNull().default("https://id360.patrickteixeira.com"),
      rootDomain: varchar("rootDomain", { length: 255 }).notNull().default("https://patrickteixeira.com"),
      upsellEnabled: integer("upsellEnabled").default(1).notNull(),
      upsellTitle: varchar("upsellTitle", { length: 240 }).notNull().default("Mentoria & Devolutiva Executiva Individual com Patrick Teixeira"),
      upsellDescription: text("upsellDescription").notNull().default(
        "Transforme o seu diagn\xF3stico em execu\xE7\xE3o acompanhada: destrave seus pontos de atrito pessoal e escale sua lideran\xE7a nos pr\xF3ximos 90 dias."
      ),
      upsellButtonText: varchar("upsellButtonText", { length: 120 }).notNull().default("APLICAR PARA DEVOLUTIVA INDIVIDUAL"),
      upsellUrl: text("upsellUrl").notNull().default(""),
      metaPixelId: varchar("metaPixelId", { length: 64 }).notNull().default(""),
      metaCapiToken: text("metaCapiToken").notNull().default(""),
      gtmId: varchar("gtmId", { length: 64 }).notNull().default(""),
      heroVideoUrl: text("heroVideoUrl").notNull().default(""),
      offerDeadlineText: varchar("offerDeadlineText", { length: 240 }).notNull().default(""),
      hotmartHottok: text("hotmartHottok").notNull().default(""),
      updatedAt: timestamp("updatedAt").defaultNow().notNull()
    });
    buyerAccesses = pgTable("buyerAccesses", {
      id: serial("id").primaryKey(),
      hotmartTransactionId: varchar("hotmartTransactionId", { length: 128 }).notNull().unique(),
      hotmartSubscriberCode: varchar("hotmartSubscriberCode", { length: 128 }),
      hotmartEvent: varchar("hotmartEvent", { length: 64 }).notNull(),
      productName: varchar("productName", { length: 200 }).notNull().default("Diagn\xF3stico ID360"),
      buyerName: varchar("buyerName", { length: 200 }).notNull(),
      buyerEmail: varchar("buyerEmail", { length: 320 }).notNull(),
      buyerPhone: varchar("buyerPhone", { length: 64 }),
      buyerDocument: varchar("buyerDocument", { length: 64 }),
      passwordHash: text("passwordHash").notNull(),
      passwordGeneratedAt: timestamp("passwordGeneratedAt").defaultNow().notNull(),
      accessStatus: accessStatusEnum("accessStatus").default("ACTIVE").notNull(),
      boundIp: varchar("boundIp", { length: 64 }),
      boundDeviceHash: varchar("boundDeviceHash", { length: 128 }),
      boundUserAgent: text("boundUserAgent"),
      boundAt: timestamp("boundAt"),
      activeSessionTokenHash: varchar("activeSessionTokenHash", { length: 128 }),
      lastAccessIp: varchar("lastAccessIp", { length: 64 }),
      lastAccessAt: timestamp("lastAccessAt"),
      suspiciousAttempts: integer("suspiciousAttempts").default(0).notNull(),
      currentPhase: varchar("currentPhase", { length: 16 }).default("0").notNull(),
      draftAnswersJson: text("draftAnswersJson"),
      finalAnswersJson: text("finalAnswersJson"),
      finalDiagnosisJson: text("finalDiagnosisJson"),
      completedAt: timestamp("completedAt"),
      resetRequestedAt: timestamp("resetRequestedAt"),
      resetRequestReason: text("resetRequestReason"),
      resetCount: integer("resetCount").default(0).notNull(),
      lastResetByAdminAt: timestamp("lastResetByAdminAt"),
      termsAcceptedVersion: varchar("termsAcceptedVersion", { length: 32 }),
      termsAcceptedAt: timestamp("termsAcceptedAt"),
      termsAcceptedIp: varchar("termsAcceptedIp", { length: 64 }),
      termsAcceptedUserAgent: text("termsAcceptedUserAgent"),
      abandonedReminder24hSentAt: timestamp("abandonedReminder24hSentAt"),
      abandonedReminder48hSentAt: timestamp("abandonedReminder48hSentAt"),
      createdAt: timestamp("createdAt").defaultNow().notNull(),
      updatedAt: timestamp("updatedAt").defaultNow().notNull()
    });
    bonusAssets = pgTable("bonusAssets", {
      id: serial("id").primaryKey(),
      slug: varchar("slug", { length: 64 }).notNull().unique(),
      title: varchar("title", { length: 200 }).notNull(),
      fileName: varchar("fileName", { length: 240 }).notNull(),
      mimeType: varchar("mimeType", { length: 100 }).notNull().default("application/pdf"),
      sizeBytes: integer("sizeBytes").notNull(),
      storageProvider: varchar("storageProvider", { length: 32 }).notNull().default("postgres"),
      s3Key: varchar("s3Key", { length: 500 }),
      contentBase64: text("contentBase64"),
      updatedAt: timestamp("updatedAt").defaultNow().notNull()
    });
    securityAuditLogs = pgTable("securityAuditLogs", {
      id: serial("id").primaryKey(),
      buyerAccessId: integer("buyerAccessId"),
      emailAttempted: varchar("emailAttempted", { length: 320 }).notNull(),
      eventType: varchar("eventType", { length: 64 }).notNull(),
      severity: varchar("severity", { length: 16 }).notNull(),
      ipAddress: varchar("ipAddress", { length: 64 }).notNull(),
      expectedIp: varchar("expectedIp", { length: 64 }),
      userAgent: text("userAgent"),
      deviceHash: varchar("deviceHash", { length: 128 }),
      expectedDeviceHash: varchar("expectedDeviceHash", { length: 128 }),
      detailsJson: text("detailsJson"),
      createdAt: timestamp("createdAt").defaultNow().notNull()
    });
    emailLogs = pgTable("emailLogs", {
      id: serial("id").primaryKey(),
      buyerAccessId: integer("buyerAccessId"),
      recipientEmail: varchar("recipientEmail", { length: 320 }).notNull(),
      senderEmail: varchar("senderEmail", { length: 320 }).notNull(),
      templateType: varchar("templateType", { length: 64 }).notNull(),
      subject: varchar("subject", { length: 300 }).notNull(),
      resendMessageId: varchar("resendMessageId", { length: 128 }),
      status: varchar("status", { length: 32 }).notNull(),
      errorMessage: text("errorMessage"),
      createdAt: timestamp("createdAt").defaultNow().notNull()
    });
    leads = pgTable("leads", {
      id: serial("id").primaryKey(),
      buyerAccessId: integer("buyerAccessId"),
      name: varchar("name", { length: 160 }).notNull(),
      company: varchar("company", { length: 200 }).notNull(),
      segment: varchar("segment", { length: 160 }),
      role: varchar("role", { length: 120 }),
      whatsapp: varchar("whatsapp", { length: 40 }).notNull(),
      email: varchar("email", { length: 320 }),
      objective: text("objective"),
      challenge: text("challenge"),
      maturity: integer("maturity"),
      level: varchar("level", { length: 40 }),
      temperature: varchar("temperature", { length: 40 }),
      priority: varchar("priority", { length: 40 }),
      recommendation: varchar("recommendation", { length: 200 }),
      answersJson: text("answersJson").notNull(),
      diagnosisJson: text("diagnosisJson").notNull(),
      createdAt: timestamp("createdAt").defaultNow().notNull()
    });
  }
});

// server/_core/env.ts
import dotenv from "dotenv";
function parseList(raw, fallback) {
  if (!raw || !raw.trim()) return fallback;
  return raw.split(",").map((item) => item.trim().toLowerCase()).filter(Boolean);
}
var DEFAULT_ADMIN_OWNERS, ENV;
var init_env = __esm({
  "server/_core/env.ts"() {
    "use strict";
    dotenv.config({ path: ".env.local" });
    dotenv.config();
    DEFAULT_ADMIN_OWNERS = [
      "cassia.andinho@gmail.com",
      "contato@patrickteixeira.com",
      "admin@patrickteixeira.com"
    ];
    ENV = {
      appId: process.env.VITE_APP_ID ?? "metodo-id360",
      cookieSecret: process.env.JWT_SECRET ?? process.env.NEON_AUTH_COOKIE_SECRET ?? "id360-dev-fallback-secret-change-in-production",
      cronSecret: process.env.CRON_SECRET ?? "",
      databaseUrl: process.env.DATABASE_URL ?? process.env.POSTGRES_URL ?? "",
      databaseUrlUnpooled: process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL ?? process.env.POSTGRES_URL ?? "",
      neonAuthBaseUrl: process.env.NEON_AUTH_BASE_URL ?? "https://ep-frosty-tooth-b64pu0j7.neonauth.c-2.sa-east-1.aws.neon.tech/neondb/auth",
      neonAuthJwksUrl: process.env.NEON_AUTH_JWKS_URL ?? "https://ep-frosty-tooth-b64pu0j7.neonauth.c-2.sa-east-1.aws.neon.tech/neondb/auth/.well-known/jwks.json",
      adminOwnerEmails: parseList(process.env.ADMIN_OWNER_EMAILS, DEFAULT_ADMIN_OWNERS),
      primaryDomain: process.env.VITE_PRIMARY_DOMAIN ?? "https://id360.patrickteixeira.com",
      rootDomain: process.env.VITE_ROOT_DOMAIN ?? "https://patrickteixeira.com",
      adminSubdomain: process.env.VITE_SUBDOMAIN_ADMIN ?? "https://metodo.patrickteixeira.com",
      hotmartCheckoutUrl: process.env.HOTMART_CHECKOUT_URL ?? "https://pay.hotmart.com/P108819690P",
      hotmartHottok: process.env.HOTMART_HOTTOK ?? "",
      resendApiKey: process.env.RESEND_API_KEY ?? "",
      supportEmail: process.env.SUPPORT_EMAIL ?? "suporte@patrickteixeira.com",
      resendFromPurchase: process.env.RESEND_FROM_PURCHASE ?? "Comercial ID360 <comercial@patrickteixeira.com>",
      resendFromWelcome: process.env.RESEND_FROM_WELCOME ?? "M\xE9todo ID360 <boasvindas@patrickteixeira.com>",
      resendFromAccess: process.env.RESEND_FROM_ACCESS ?? "Acesso ID360 <acesso@patrickteixeira.com>",
      resendFromSupport: process.env.RESEND_FROM_SUPPORT ?? "Suporte ID360 <suporte@patrickteixeira.com>",
      resendFromSecurity: process.env.RESEND_FROM_SECURITY ?? "Seguran\xE7a ID360 <seguranca@patrickteixeira.com>",
      awsEndpointUrlS3: process.env.AWS_ENDPOINT_URL_S3 ?? "",
      awsAccessKeyId: process.env.AWS_ACCESS_KEY_ID ?? "",
      awsSecretAccessKey: process.env.AWS_SECRET_ACCESS_KEY ?? "",
      awsRegion: process.env.AWS_REGION ?? "us-east-1",
      bonusS3Bucket: process.env.BONUS_S3_BUCKET ?? "",
      metaPixelId: process.env.META_PIXEL_ID ?? "",
      metaCapiToken: process.env.META_CAPI_TOKEN ?? "",
      gtmId: process.env.GTM_ID ?? "",
      oAuthServerUrl: process.env.OAUTH_SERVER_URL ?? "",
      ownerOpenId: process.env.OWNER_OPEN_ID ?? "",
      isProduction: process.env.NODE_ENV === "production",
      forgeApiUrl: process.env.BUILT_IN_FORGE_API_URL ?? "",
      forgeApiKey: process.env.BUILT_IN_FORGE_API_KEY ?? ""
    };
  }
});

// server/db.ts
var db_exports = {};
__export(db_exports, {
  countAdminUsers: () => countAdminUsers,
  createBuyerAccess: () => createBuyerAccess,
  findIncompleteBuyerAccessesForRecovery: () => findIncompleteBuyerAccessesForRecovery,
  getAdminOverviewStats: () => getAdminOverviewStats,
  getAppSettings: () => getAppSettings,
  getBonusAssetWithPayload: () => getBonusAssetWithPayload,
  getBuyerAccessById: () => getBuyerAccessById,
  getBuyerAccessByTransactionId: () => getBuyerAccessByTransactionId,
  getBuyerAccessesByEmail: () => getBuyerAccessesByEmail,
  getDb: () => getDb,
  getNeonAuthUserByEmail: () => getNeonAuthUserByEmail,
  getNeonAuthUserById: () => getNeonAuthUserById,
  getSqlClient: () => getSqlClient,
  getUserByEmail: () => getUserByEmail,
  getUserByOpenId: () => getUserByOpenId,
  incrementSuspiciousAttempts: () => incrementSuspiciousAttempts,
  insertEmailLog: () => insertEmailLog,
  insertLead: () => insertLead,
  insertSecurityAuditLog: () => insertSecurityAuditLog,
  listBonusAssetsMetadata: () => listBonusAssetsMetadata,
  listBuyerAccesses: () => listBuyerAccesses,
  listEmailLogs: () => listEmailLogs,
  listLeads: () => listLeads,
  listSecurityAuditLogs: () => listSecurityAuditLogs,
  promoteNeonAuthUserToAdmin: () => promoteNeonAuthUserToAdmin,
  saveAppSettings: () => saveAppSettings,
  updateAppSettings: () => updateAppSettings,
  updateBuyerAccessById: () => updateBuyerAccessById,
  upsertBonusAsset: () => upsertBonusAsset,
  upsertUser: () => upsertUser
});
import { neon } from "@neondatabase/serverless";
import { and, asc, count, desc, eq, inArray, isNull, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-http";
function getSqlClient() {
  if (!_sqlClient && ENV.databaseUrl) {
    _sqlClient = neon(ENV.databaseUrl);
  }
  return _sqlClient;
}
async function getDb() {
  if (!_db && ENV.databaseUrl) {
    const sqlClient = getSqlClient();
    if (sqlClient) {
      _db = drizzle(sqlClient);
    }
  }
  return _db;
}
function requireDb(db) {
  if (!db) {
    throw new Error(
      "DATABASE_URL is not configured. Run `neon deploy` or set DATABASE_URL in .env.local."
    );
  }
  return db;
}
async function upsertUser(user) {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) return void 0;
  const values = {
    openId: user.openId,
    neonAuthUserId: user.neonAuthUserId ?? null,
    name: user.name ?? null,
    email: user.email ? user.email.toLowerCase().trim() : null,
    loginMethod: user.loginMethod ?? null,
    lastSignedIn: user.lastSignedIn ?? /* @__PURE__ */ new Date()
  };
  const updateSet = {
    updatedAt: /* @__PURE__ */ new Date(),
    lastSignedIn: values.lastSignedIn
  };
  if (user.name !== void 0) updateSet.name = user.name ?? null;
  if (user.email !== void 0) {
    updateSet.email = user.email ? user.email.toLowerCase().trim() : null;
  }
  if (user.loginMethod !== void 0) updateSet.loginMethod = user.loginMethod ?? null;
  if (user.neonAuthUserId !== void 0) updateSet.neonAuthUserId = user.neonAuthUserId ?? null;
  if (user.role !== void 0) {
    values.role = user.role;
    updateSet.role = user.role;
  }
  await db.insert(users).values(values).onConflictDoUpdate({
    target: users.openId,
    set: updateSet
  });
  return getUserByOpenId(user.openId);
}
async function getUserByOpenId(openId) {
  const db = await getDb();
  if (!db) return void 0;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result[0];
}
async function getUserByEmail(email) {
  const db = await getDb();
  if (!db) return void 0;
  const result = await db.select().from(users).where(eq(users.email, email.toLowerCase().trim())).limit(1);
  return result[0];
}
async function countAdminUsers() {
  const db = await getDb();
  if (!db) return 0;
  const rows = await db.select({ value: count() }).from(users).where(eq(users.role, "admin"));
  return Number(rows[0]?.value ?? 0);
}
async function getNeonAuthUserById(neonUserId) {
  const sqlClient = getSqlClient();
  if (!sqlClient) return null;
  try {
    const rows = await sqlClient`
      SELECT id::text, email, name, role
      FROM neon_auth."user"
      WHERE id::text = ${neonUserId}
      LIMIT 1
    `;
    return rows[0] ?? null;
  } catch (err) {
    console.warn("[NeonAuth] Could not query neon_auth.user:", err);
    return null;
  }
}
async function getNeonAuthUserByEmail(email) {
  const sqlClient = getSqlClient();
  if (!sqlClient) return null;
  try {
    const normalized = email.toLowerCase().trim();
    const rows = await sqlClient`
      SELECT id::text, email, name, role
      FROM neon_auth."user"
      WHERE LOWER(email) = ${normalized}
      LIMIT 1
    `;
    return rows[0] ?? null;
  } catch (err) {
    console.warn("[NeonAuth] Could not query neon_auth.user by email:", err);
    return null;
  }
}
async function promoteNeonAuthUserToAdmin(neonUserId) {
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
async function getAppSettings() {
  try {
    const db = await getDb();
    if (db) {
      const result = await db.select().from(appSettings).orderBy(asc(appSettings.id)).limit(1);
      if (result[0]) return result[0];
      const inserted = await db.insert(appSettings).values({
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
        hotmartHottok: ENV.hotmartHottok
      }).returning();
      if (inserted[0]) return inserted[0];
    }
  } catch (err) {
    console.warn("[Database] Failed to read appSettings, using env defaults:", err);
  }
  return DEFAULT_SETTINGS;
}
async function updateAppSettings(patch) {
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
    updatedAt: /* @__PURE__ */ new Date()
  };
  const existing = await db.select({ id: appSettings.id }).from(appSettings).orderBy(asc(appSettings.id)).limit(1);
  if (existing[0]) {
    await db.update(appSettings).set(nextValues).where(eq(appSettings.id, existing[0].id));
  } else {
    await db.insert(appSettings).values(nextValues);
  }
  return getAppSettings();
}
async function saveAppSettings(whatsappNumber) {
  return updateAppSettings({ whatsappNumber });
}
async function getBuyerAccessById(id) {
  const db = requireDb(await getDb());
  const rows = await db.select().from(buyerAccesses).where(eq(buyerAccesses.id, id)).limit(1);
  return rows[0];
}
async function getBuyerAccessByTransactionId(transactionId) {
  const db = requireDb(await getDb());
  const rows = await db.select().from(buyerAccesses).where(eq(buyerAccesses.hotmartTransactionId, transactionId)).limit(1);
  return rows[0];
}
async function getBuyerAccessesByEmail(email) {
  const db = requireDb(await getDb());
  return db.select().from(buyerAccesses).where(eq(buyerAccesses.buyerEmail, email.toLowerCase().trim())).orderBy(desc(buyerAccesses.createdAt));
}
async function createBuyerAccess(input) {
  const db = requireDb(await getDb());
  const [created] = await db.insert(buyerAccesses).values({
    ...input,
    buyerEmail: input.buyerEmail.toLowerCase().trim()
  }).returning();
  return created;
}
async function updateBuyerAccessById(id, patch) {
  const db = requireDb(await getDb());
  const [updated] = await db.update(buyerAccesses).set({
    ...patch,
    updatedAt: /* @__PURE__ */ new Date()
  }).where(eq(buyerAccesses.id, id)).returning();
  return updated;
}
async function incrementSuspiciousAttempts(id) {
  const db = requireDb(await getDb());
  await db.update(buyerAccesses).set({
    suspiciousAttempts: sql`${buyerAccesses.suspiciousAttempts} + 1`,
    updatedAt: /* @__PURE__ */ new Date()
  }).where(eq(buyerAccesses.id, id));
}
async function listBuyerAccesses(limitCount = 250) {
  const db = requireDb(await getDb());
  return db.select().from(buyerAccesses).orderBy(desc(buyerAccesses.createdAt)).limit(limitCount);
}
async function findIncompleteBuyerAccessesForRecovery() {
  const db = requireDb(await getDb());
  return db.select({
    id: buyerAccesses.id,
    buyerName: buyerAccesses.buyerName,
    buyerEmail: buyerAccesses.buyerEmail,
    accessStatus: buyerAccesses.accessStatus,
    currentPhase: buyerAccesses.currentPhase,
    draftAnswersJson: buyerAccesses.draftAnswersJson,
    createdAt: buyerAccesses.createdAt,
    lastAccessAt: buyerAccesses.lastAccessAt,
    abandonedReminder24hSentAt: buyerAccesses.abandonedReminder24hSentAt,
    abandonedReminder48hSentAt: buyerAccesses.abandonedReminder48hSentAt
  }).from(buyerAccesses).where(
    and(
      inArray(buyerAccesses.accessStatus, ["ACTIVE", "IN_PROGRESS"]),
      isNull(buyerAccesses.completedAt)
    )
  ).orderBy(desc(buyerAccesses.createdAt)).limit(500);
}
async function listBonusAssetsMetadata() {
  const db = requireDb(await getDb());
  return db.select({
    id: bonusAssets.id,
    slug: bonusAssets.slug,
    title: bonusAssets.title,
    fileName: bonusAssets.fileName,
    mimeType: bonusAssets.mimeType,
    sizeBytes: bonusAssets.sizeBytes,
    storageProvider: bonusAssets.storageProvider,
    s3Key: bonusAssets.s3Key,
    updatedAt: bonusAssets.updatedAt
  }).from(bonusAssets);
}
async function getBonusAssetWithPayload(slug) {
  const db = requireDb(await getDb());
  const rows = await db.select().from(bonusAssets).where(eq(bonusAssets.slug, slug)).limit(1);
  return rows[0];
}
async function upsertBonusAsset(input) {
  const db = requireDb(await getDb());
  const [saved] = await db.insert(bonusAssets).values({
    slug: input.slug,
    title: input.title,
    fileName: input.fileName,
    mimeType: input.mimeType,
    sizeBytes: input.sizeBytes,
    storageProvider: input.storageProvider,
    s3Key: input.s3Key ?? null,
    contentBase64: input.contentBase64 ?? null,
    updatedAt: /* @__PURE__ */ new Date()
  }).onConflictDoUpdate({
    target: bonusAssets.slug,
    set: {
      title: input.title,
      fileName: input.fileName,
      mimeType: input.mimeType,
      sizeBytes: input.sizeBytes,
      storageProvider: input.storageProvider,
      s3Key: input.s3Key ?? null,
      contentBase64: input.contentBase64 ?? null,
      updatedAt: /* @__PURE__ */ new Date()
    }
  }).returning({
    id: bonusAssets.id,
    slug: bonusAssets.slug,
    title: bonusAssets.title,
    fileName: bonusAssets.fileName,
    mimeType: bonusAssets.mimeType,
    sizeBytes: bonusAssets.sizeBytes,
    storageProvider: bonusAssets.storageProvider,
    s3Key: bonusAssets.s3Key,
    updatedAt: bonusAssets.updatedAt
  });
  return saved;
}
async function insertSecurityAuditLog(entry) {
  try {
    const db = await getDb();
    if (!db) return null;
    const [created] = await db.insert(securityAuditLogs).values(entry).returning();
    return created;
  } catch (err) {
    console.warn("[SecurityAudit] Failed to insert audit log:", err);
    return null;
  }
}
async function listSecurityAuditLogs(limitCount = 300) {
  const db = requireDb(await getDb());
  return db.select().from(securityAuditLogs).orderBy(desc(securityAuditLogs.createdAt)).limit(limitCount);
}
async function insertEmailLog(entry) {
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
async function listEmailLogs(limitCount = 200) {
  const db = requireDb(await getDb());
  return db.select().from(emailLogs).orderBy(desc(emailLogs.createdAt)).limit(limitCount);
}
async function insertLead(lead) {
  const db = requireDb(await getDb());
  const result = await db.insert(leads).values(lead).returning({ id: leads.id });
  return { id: Number(result[0].id) };
}
async function listLeads() {
  const db = requireDb(await getDb());
  return db.select().from(leads).orderBy(desc(leads.createdAt)).limit(250);
}
async function getAdminOverviewStats() {
  const db = requireDb(await getDb());
  const [
    totalBuyersRows,
    completedBuyersRows,
    pendingResetRows,
    blockedAttemptsRows,
    emailsSentRows,
    leadsCountRows
  ] = await Promise.all([
    db.select({ value: count() }).from(buyerAccesses),
    db.select({ value: count() }).from(buyerAccesses).where(eq(buyerAccesses.accessStatus, "COMPLETED")),
    db.select({ value: count() }).from(buyerAccesses).where(sql`${buyerAccesses.resetRequestedAt} IS NOT NULL`),
    db.select({ value: count() }).from(securityAuditLogs).where(eq(securityAuditLogs.severity, "CRITICAL")),
    db.select({ value: count() }).from(emailLogs),
    db.select({ value: count() }).from(leads)
  ]);
  return {
    totalBuyers: Number(totalBuyersRows[0]?.value ?? 0),
    completedDiagnostics: Number(completedBuyersRows[0]?.value ?? 0),
    pendingResetRequests: Number(pendingResetRows[0]?.value ?? 0),
    criticalSecurityAlerts: Number(blockedAttemptsRows[0]?.value ?? 0),
    totalEmailsLogged: Number(emailsSentRows[0]?.value ?? 0),
    totalLeads: Number(leadsCountRows[0]?.value ?? 0)
  };
}
var _db, _sqlClient, DEFAULT_SETTINGS;
var init_db = __esm({
  "server/db.ts"() {
    "use strict";
    init_schema();
    init_env();
    _db = null;
    _sqlClient = null;
    DEFAULT_SETTINGS = {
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
      upsellDescription: "Transforme o seu diagn\xF3stico em execu\xE7\xE3o acompanhada: destrave seus pontos de atrito pessoal e escale sua lideran\xE7a nos pr\xF3ximos 90 dias.",
      upsellButtonText: "APLICAR PARA DEVOLUTIVA INDIVIDUAL",
      upsellUrl: "",
      metaPixelId: ENV.metaPixelId,
      metaCapiToken: ENV.metaCapiToken,
      gtmId: ENV.gtmId,
      heroVideoUrl: "",
      offerDeadlineText: "",
      hotmartHottok: ENV.hotmartHottok,
      updatedAt: /* @__PURE__ */ new Date()
    };
  }
});

// server/_core/index.ts
import dotenv2 from "dotenv";
import express from "express";
import fs from "fs";
import { createServer } from "http";
import net from "net";
import path from "path";
import { fileURLToPath } from "node:url";

// shared/domains.ts
var PLATFORM_DOMAINS = {
  root: "https://patrickteixeira.com",
  www: "https://www.patrickteixeira.com",
  id360: "https://id360.patrickteixeira.com",
  metodo: "https://metodo.patrickteixeira.com",
  acesso: "https://acesso.patrickteixeira.com"
};
var ALLOWED_CORS_ORIGINS = [
  PLATFORM_DOMAINS.root,
  PLATFORM_DOMAINS.www,
  PLATFORM_DOMAINS.id360,
  PLATFORM_DOMAINS.metodo,
  PLATFORM_DOMAINS.acesso
];
var COOKIE_NAMES = {
  adminSession: "id360_admin_session",
  buyerSession: "id360_buyer_session"
};
function getCookieDomainForHost(hostname) {
  if (!hostname) return void 0;
  const cleanHost = hostname.split(":")[0]?.toLowerCase() ?? "";
  if (cleanHost === "patrickteixeira.com" || cleanHost.endsWith(".patrickteixeira.com")) {
    return ".patrickteixeira.com";
  }
  return void 0;
}

// server/abandonedCron.ts
init_db();

// server/email.ts
init_db();
init_env();
import { Resend } from "resend";
function escapeHtml(text2) {
  return text2.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function wrapExecutiveLayout(params) {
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
              <strong style="color:#1a293f;">M\xC9TODO ID360 \xB7 Auditoria Comportamental e Executiva</strong><br/>
              Suporte oficial: <a href="mailto:${escapeHtml(params.supportEmail)}" style="color:#896f3d;text-decoration:none;font-weight:600;">${escapeHtml(params.supportEmail)}</a> \xB7 <a href="${escapeHtml(params.rootDomain)}" style="color:#1a293f;text-decoration:none;">${escapeHtml(params.rootDomain)}</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
async function dispatchEmail(input) {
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
      errorMessage: "RESEND_API_KEY n\xE3o configurada no ambiente."
    });
    return {
      status: "SIMULATED_NO_API_KEY",
      resendMessageId: null,
      errorMessage: "RESEND_API_KEY not configured"
    };
  }
  try {
    const resend = new Resend(apiKey);
    const { data, error } = await resend.emails.send({
      from: input.from,
      to: [input.to],
      replyTo: input.replyTo,
      subject: input.subject,
      html: input.html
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
        errorMessage: error.message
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
      errorMessage: null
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
      errorMessage: message
    });
    return { status: "FAILED", errorMessage: message };
  }
}
async function sendWelcomeOnboardingEmail(params) {
  const settings = await getAppSettings();
  const html = wrapExecutiveLayout({
    kicker: "BOAS-VINDAS \xB7 M\xC9TODO ID360",
    title: `Bem-vindo(a) ao M\xE9todo ID360, ${params.buyerName}`,
    supportEmail: settings.supportEmail,
    rootDomain: settings.rootDomain,
    bodyHtml: `
      <p style="margin-top:0;">Sua inscri\xE7\xE3o na <strong>Auditoria Psicoemocional e Executiva ID360</strong> foi confirmada com sucesso (Pedido <code>${escapeHtml(params.transactionId)}</code>).</p>
      <p>Nos pr\xF3ximos minutos, voc\xEA receber\xE1 um <strong>segundo e-mail separado</strong> com suas credenciais exclusivas de acesso \xE0 plataforma.</p>
      <div style="background:#faf7f0;border:1px solid #e2d5be;border-radius:12px;padding:18px 20px;margin:20px 0;">
        <div style="font-size:12px;font-weight:800;color:#896f3d;text-transform:uppercase;letter-spacing:1px;margin-bottom:8px;">Como extrair precis\xE3o m\xE1xima do seu diagn\xF3stico</div>
        <ul style="margin:0;padding-left:18px;color:#1a293f;font-size:14px;">
          <li style="margin-bottom:6px;">Reserve <strong>18 a 25 minutos</strong> em local tranquilo e sem interrup\xE7\xF5es.</li>
          <li style="margin-bottom:6px;">Responda considerando o seu comportamento real nos \xFAltimos <strong>90 dias</strong>.</li>
          <li style="margin-bottom:6px;">Ao finalizar as duas etapas (64 vetores pessoais + 64 executivos), os seus <strong>3 Cadernos em PDF</strong> ser\xE3o liberados imediatamente.</li>
        </ul>
      </div>
      <p style="margin-bottom:0;">Qualquer d\xFAvida sobre seu atendimento ou sobre os livros b\xF4nus <em>Curando Almas Feridas</em> e <em>A Escada Invis\xEDvel</em>, responda diretamente ou escreva para <a href="mailto:${escapeHtml(settings.supportEmail)}" style="color:#896f3d;font-weight:700;">${escapeHtml(settings.supportEmail)}</a>.</p>
    `
  });
  return dispatchEmail({
    buyerAccessId: params.buyerAccessId,
    to: params.buyerEmail,
    from: settings.welcomeSenderEmail,
    replyTo: settings.supportEmail,
    templateType: "WELCOME_ONBOARDING",
    subject: "Boas-vindas ao M\xE9todo ID360 \u2014 Sua jornada come\xE7a agora",
    html
  });
}
async function sendAccessCredentialsEmail(params) {
  const settings = await getAppSettings();
  const accessUrl = `${settings.primaryDomain.replace(/\/$/, "")}/acesso`;
  const html = wrapExecutiveLayout({
    kicker: "CREDENCIAIS EXCLUSIVAS \xB7 ACESSO ID360",
    title: params.isRegenerated ? "Sua nova senha exclusiva de acesso ao ID360" : "Seu acesso exclusivo ao Diagn\xF3stico ID360 est\xE1 liberado",
    supportEmail: settings.supportEmail,
    rootDomain: settings.rootDomain,
    bodyHtml: `
      <p style="margin-top:0;">Ol\xE1, <strong>${escapeHtml(params.buyerName)}</strong>. Utilize os dados individuais abaixo para acessar a \xE1rea restrita do seu Diagn\xF3stico ID360:</p>
      <div style="background:#1a293f;border:2px solid #896f3d;border-radius:12px;padding:22px;margin:20px 0;color:#ffffff;">
        <div style="font-size:12px;color:#d4b475;font-family:'JetBrains Mono',monospace;text-transform:uppercase;letter-spacing:1px;margin-bottom:10px;">Dados de Logon</div>
        <p style="margin:6px 0;font-size:14px;"><strong>Portal:</strong> <a href="${escapeHtml(accessUrl)}" style="color:#e5cfa3;">${escapeHtml(accessUrl)}</a></p>
        <p style="margin:6px 0;font-size:14px;"><strong>E-mail:</strong> ${escapeHtml(params.buyerEmail)}</p>
        <p style="margin:6px 0;font-size:16px;"><strong>Senha \xDAnica:</strong> <code style="background:#404751;padding:4px 10px;border-radius:6px;color:#ffffff;font-family:'JetBrains Mono',monospace;letter-spacing:1px;">${escapeHtml(params.plainPassword)}</code></p>
      </div>
      <div style="text-align:center;margin:24px 0;">
        <a href="${escapeHtml(accessUrl)}" style="display:inline-block;background:#896f3d;color:#ffffff;text-decoration:none;font-weight:700;font-size:14px;padding:14px 28px;border-radius:10px;">ACESSAR MEU DIAGN\xD3STICO ID360 \u2192</a>
      </div>
      <div style="background:#fbe9eb;border:1px solid #eab8c0;border-radius:10px;padding:14px 16px;font-size:13px;color:#8c1d2e;">
        <strong>Pol\xEDtica de Seguran\xE7a e Licen\xE7a Individual:</strong><br/>
        \u2022 No seu primeiro login, o sistema vincula este acesso a <strong>1 \xFAnico IP e 1 \xFAnico dispositivo</strong> para impedir compartilhamento.<br/>
        \u2022 Ap\xF3s concluir as 128 afirma\xE7\xF5es, apenas o resultado e a exporta\xE7\xE3o PDF ficar\xE3o dispon\xEDveis. Para reiniciar em caso de erro de preenchimento, acione o suporte (<a href="mailto:${escapeHtml(settings.supportEmail)}" style="color:#8c1d2e;font-weight:700;">${escapeHtml(settings.supportEmail)}</a>).
      </div>
    `
  });
  return dispatchEmail({
    buyerAccessId: params.buyerAccessId,
    to: params.buyerEmail,
    from: settings.accessSenderEmail,
    replyTo: settings.supportEmail,
    templateType: "ACCESS_CREDENTIALS",
    subject: params.isRegenerated ? "Sua nova senha de acesso ao Diagn\xF3stico ID360" : "Seu acesso exclusivo e senha \xFAnica \u2014 Diagn\xF3stico ID360",
    html
  });
}
async function sendDiagnosticCompletedEmail(params) {
  const settings = await getAppSettings();
  const accessUrl = `${settings.primaryDomain.replace(/\/$/, "")}/acesso`;
  const html = wrapExecutiveLayout({
    kicker: "DIAGN\xD3STICO CONCLU\xCDDO \xB7 ID360",
    title: "Seu Dossi\xEA 360\xB0 foi consolidado",
    supportEmail: settings.supportEmail,
    rootDomain: settings.rootDomain,
    bodyHtml: `
      <p style="margin-top:0;">Parab\xE9ns pela conclus\xE3o, <strong>${escapeHtml(params.buyerName)}</strong>. Todas as 128 afirma\xE7\xF5es foram processadas pelo Algoritmo de Impacto Cruzado.</p>
      <div style="background:#f8f9fb;border:1px solid #dce1e7;border-radius:12px;padding:18px 20px;margin:18px 0;">
        <div style="font-size:12px;color:#896f3d;font-weight:800;text-transform:uppercase;">S\xEDntese do Resultado</div>
        <p style="margin:8px 0 0;font-size:16px;color:#1a293f;"><strong>\xCDndice Global ID360:</strong> ${params.globalIndex.toFixed(1)} / 100 (${escapeHtml(params.bandLabel)})</p>
      </div>
      <p>Sempre que entrar novamente pelo seu dispositivo autorizado em <a href="${escapeHtml(accessUrl)}" style="color:#896f3d;font-weight:700;">${escapeHtml(accessUrl)}</a>, o sistema exibir\xE1 diretamente os seus <strong>3 Cadernos Anal\xEDticos</strong> e os bot\xF5es de exporta\xE7\xE3o em PDF.</p>
      <p style="margin-bottom:0;">Caso tenha respondido alguma etapa por engano e precise refazer o diagn\xF3stico, entre em contato com nossa equipe pelo e-mail <a href="mailto:${escapeHtml(settings.supportEmail)}" style="color:#896f3d;font-weight:700;">${escapeHtml(settings.supportEmail)}</a> ou use o bot\xE3o de solicita\xE7\xE3o na p\xE1gina de resultado.</p>
    `
  });
  return dispatchEmail({
    buyerAccessId: params.buyerAccessId,
    to: params.buyerEmail,
    from: settings.accessSenderEmail,
    replyTo: settings.supportEmail,
    templateType: "DIAGNOSTIC_COMPLETED",
    subject: "Seu Dossi\xEA ID360 est\xE1 pronto \u2014 Acesse seu resultado",
    html
  });
}
async function sendResetRequestEmails(params) {
  const settings = await getAppSettings();
  const adminUrl = `${settings.primaryDomain.replace(/\/$/, "")}/interno`;
  const buyerHtml = wrapExecutiveLayout({
    kicker: "ATENDIMENTO \xB7 SUPORTE ID360",
    title: "Recebemos sua solicita\xE7\xE3o de rein\xEDcio do diagn\xF3stico",
    supportEmail: settings.supportEmail,
    rootDomain: settings.rootDomain,
    bodyHtml: `
      <p style="margin-top:0;">Ol\xE1, <strong>${escapeHtml(params.buyerName)}</strong>. Registramos sua solicita\xE7\xE3o para reiniciar o question\xE1rio ID360.</p>
      <div style="background:#faf7f0;border:1px solid #e2d5be;border-radius:10px;padding:14px 16px;margin:16px 0;font-size:14px;">
        <strong>Motivo informado:</strong><br/>
        ${escapeHtml(params.reason)}
      </div>
      <p style="margin-bottom:0;">Nossa equipe de suporte analisar\xE1 e liberar\xE1 o novo preenchimento em breve pelo e-mail <a href="mailto:${escapeHtml(settings.supportEmail)}" style="color:#896f3d;font-weight:700;">${escapeHtml(settings.supportEmail)}</a>.</p>
    `
  });
  const supportHtml = wrapExecutiveLayout({
    kicker: "SOLICITA\xC7\xC3O INTERNA \xB7 RESET ID360",
    title: `Pedido de rein\xEDcio de diagn\xF3stico #${params.buyerAccessId}`,
    supportEmail: settings.supportEmail,
    rootDomain: settings.rootDomain,
    bodyHtml: `
      <p style="margin-top:0;">Um participante solicitou o rein\xEDcio manual do Diagn\xF3stico ID360:</p>
      <ul>
        <li><strong>Nome:</strong> ${escapeHtml(params.buyerName)}</li>
        <li><strong>E-mail:</strong> ${escapeHtml(params.buyerEmail)}</li>
        <li><strong>Motivo:</strong> ${escapeHtml(params.reason)}</li>
      </ul>
      <div style="text-align:center;margin:22px 0;">
        <a href="${escapeHtml(adminUrl)}" style="display:inline-block;background:#1a293f;color:#ffffff;text-decoration:none;font-weight:700;font-size:13px;padding:12px 24px;border-radius:8px;">ABRIR PAINEL ADMINISTRATIVO \u2192</a>
      </div>
    `
  });
  const [buyerAck, supportAlert] = await Promise.all([
    dispatchEmail({
      buyerAccessId: params.buyerAccessId,
      to: params.buyerEmail,
      from: settings.supportSenderEmail,
      replyTo: settings.supportEmail,
      templateType: "RESET_REQUEST_BUYER_ACK",
      subject: "Solicita\xE7\xE3o de rein\xEDcio recebida \u2014 Suporte ID360",
      html: buyerHtml
    }),
    dispatchEmail({
      buyerAccessId: params.buyerAccessId,
      to: settings.supportEmail,
      from: settings.supportSenderEmail,
      replyTo: params.buyerEmail,
      templateType: "RESET_REQUEST_SUPPORT_ALERT",
      subject: `[Suporte ID360] Pedido de rein\xEDcio: ${params.buyerName}`,
      html: supportHtml
    })
  ]);
  return { buyerAck, supportAlert };
}
async function sendDiagnosticResetApprovedEmail(params) {
  const settings = await getAppSettings();
  const accessUrl = `${settings.primaryDomain.replace(/\/$/, "")}/acesso`;
  const html = wrapExecutiveLayout({
    kicker: "SUPORTE ID360 \xB7 LIBERA\xC7\xC3O CONCLU\xCDDA",
    title: "Seu Diagn\xF3stico ID360 foi reiniciado",
    supportEmail: settings.supportEmail,
    rootDomain: settings.rootDomain,
    bodyHtml: `
      <p style="margin-top:0;">Ol\xE1, <strong>${escapeHtml(params.buyerName)}</strong>. Conforme solicitado ao suporte, o seu question\xE1rio do M\xE9todo ID360 foi reiniciado.</p>
      <p>Voc\xEA j\xE1 pode acessar normalmente com seu e-mail e senha em <a href="${escapeHtml(accessUrl)}" style="color:#896f3d;font-weight:700;">${escapeHtml(accessUrl)}</a> para responder novamente \xE0s 128 afirma\xE7\xF5es.</p>
    `
  });
  return dispatchEmail({
    buyerAccessId: params.buyerAccessId,
    to: params.buyerEmail,
    from: settings.supportSenderEmail,
    replyTo: settings.supportEmail,
    templateType: "DIAGNOSTIC_RESET_APPROVED",
    subject: "Seu Diagn\xF3stico ID360 foi reiniciado pelo suporte",
    html
  });
}
async function sendSecurityBlockedAlertEmail(params) {
  const settings = await getAppSettings();
  const html = wrapExecutiveLayout({
    kicker: "ALERTA DE SEGURAN\xC7A \xB7 ID360",
    title: "Tentativa de acesso em outro IP ou dispositivo bloqueada",
    supportEmail: settings.supportEmail,
    rootDomain: settings.rootDomain,
    bodyHtml: `
      <p style="margin-top:0;">Ol\xE1, <strong>${escapeHtml(params.buyerName)}</strong>. Detectamos uma tentativa de acesso ao seu Diagn\xF3stico ID360 que divergiu do IP ou dispositivo autorizado:</p>
      <div style="background:#fbe9eb;border:1px solid #eab8c0;border-radius:10px;padding:14px 16px;margin:16px 0;font-size:13px;color:#8c1d2e;">
        <strong>Motivo do bloqueio:</strong> ${escapeHtml(params.reasonLabel)}<br/>
        <strong>IP autorizado:</strong> <code>${escapeHtml(params.boundIp)}</code><br/>
        <strong>IP da tentativa:</strong> <code>${escapeHtml(params.attemptedIp)}</code>
      </div>
      <p style="margin-bottom:0;">Se foi voc\xEA tentando acessar de uma nova rede ou aparelho leg\xEDtimo, responda para <a href="mailto:${escapeHtml(settings.supportEmail)}" style="color:#896f3d;font-weight:700;">${escapeHtml(settings.supportEmail)}</a> solicitando a libera\xE7\xE3o do novo dispositivo.</p>
    `
  });
  return dispatchEmail({
    buyerAccessId: params.buyerAccessId,
    to: params.buyerEmail,
    from: settings.securitySenderEmail,
    replyTo: settings.supportEmail,
    templateType: "SECURITY_BLOCKED_ALERT",
    subject: "Alerta de Seguran\xE7a ID360 \u2014 Acesso bloqueado em outro IP/dispositivo",
    html
  });
}
async function sendPurchaseConfirmationEmail(params) {
  const settings = await getAppSettings();
  const accessUrl = `${settings.primaryDomain.replace(/\/$/, "")}/acesso`;
  const html = wrapExecutiveLayout({
    kicker: "CONFIRMA\xC7\xC3O DE COMPRA \xB7 COMPROVANTE ID360",
    title: `Pedido confirmado \u2014 ${params.productName}`,
    supportEmail: settings.supportEmail,
    rootDomain: settings.rootDomain,
    bodyHtml: `
      <p style="margin-top:0;">Ol\xE1, <strong>${escapeHtml(params.buyerName)}</strong>. Confirmamos o pagamento do seu acesso ao <strong>M\xE9todo ID360</strong> pela Hotmart.</p>
      <div style="background:#f8f9fb;border:1px solid #dce1e7;border-radius:12px;padding:18px 20px;margin:18px 0;font-size:14px;">
        <div style="font-size:11px;font-weight:800;color:#896f3d;text-transform:uppercase;letter-spacing:1px;margin-bottom:8px;">Resumo da Aquisi\xE7\xE3o</div>
        <p style="margin:4px 0;"><strong>Produto:</strong> ${escapeHtml(params.productName)}</p>
        <p style="margin:4px 0;"><strong>Transa\xE7\xE3o Hotmart:</strong> <code>${escapeHtml(params.transactionId)}</code></p>
        <p style="margin:4px 0;"><strong>Titular:</strong> ${escapeHtml(params.buyerEmail)}</p>
        <p style="margin:4px 0;"><strong>Garantia Incondicional:</strong> 7 dias corridos</p>
      </div>
      <p><strong>O que est\xE1 incluso na sua licen\xE7a:</strong></p>
      <ul style="padding-left:18px;font-size:14px;">
        <li>Auditoria completa com 128 vetores (64 pessoais + 64 executivos)</li>
        <li>3 Cadernos Anal\xEDticos e Roteiro T\xE1tico 30-60-90 dias em PDF</li>
        <li>2 Livros Digitais B\xF4nus liberados na \xE1rea exclusiva ap\xF3s concluir o diagn\xF3stico</li>
      </ul>
      <p style="margin-bottom:0;">Sua senha exclusiva e seu e-mail de boas-vindas s\xE3o enviados separadamente para sua caixa de entrada. Portal de acesso: <a href="${escapeHtml(accessUrl)}" style="color:#896f3d;font-weight:700;">${escapeHtml(accessUrl)}</a>.</p>
    `
  });
  return dispatchEmail({
    buyerAccessId: params.buyerAccessId,
    to: params.buyerEmail,
    from: settings.purchaseSenderEmail,
    replyTo: settings.supportEmail,
    templateType: "PURCHASE_CONFIRMATION",
    subject: `Comprovante de Compra ID360 \u2014 Pedido ${params.transactionId}`,
    html
  });
}
async function sendAbandonedDiagnosticReminderEmail(params) {
  const settings = await getAppSettings();
  const accessUrl = `${settings.primaryDomain.replace(/\/$/, "")}/acesso`;
  const templateType = params.stage === "48h" ? "ABANDONED_REMINDER_48H" : "ABANDONED_REMINDER_24H";
  const progressText = params.answeredCount > 0 ? `Voc\xEA j\xE1 respondeu <strong>${params.answeredCount} de 128 afirma\xE7\xF5es</strong> e seu progresso est\xE1 salvo com seguran\xE7a.` : `Seu acesso exclusivo j\xE1 est\xE1 liberado e aguardando seu primeiro logon para mapear os 128 vetores.`;
  const html = wrapExecutiveLayout({
    kicker: params.stage === "48h" ? "LEMBRETE FINAL \xB7 M\xC9TODO ID360" : "SUA AUDITORIA ID360 EST\xC1 SALVA",
    title: params.stage === "48h" ? `${params.buyerName}, falta pouco para liberar seu Dossi\xEA 360\xB0 e seus 2 B\xF4nus` : `Continue de onde parou no Diagn\xF3stico ID360, ${params.buyerName}`,
    supportEmail: settings.supportEmail,
    rootDomain: settings.rootDomain,
    bodyHtml: `
      <p style="margin-top:0;">Ol\xE1, <strong>${escapeHtml(params.buyerName)}</strong>.</p>
      <p>${progressText}</p>
      <p>Assim que finalizar as duas etapas (pessoal e lideran\xE7a), o sistema libera na hora seus <strong>3 Cadernos em PDF</strong>, seu plano de a\xE7\xE3o <strong>30-60-90 dias</strong> e os downloads exclusivos dos livros digitais <em>Curando Almas Feridas</em> e <em>A Escada Invis\xEDvel</em>.</p>
      <div style="text-align:center;margin:24px 0;">
        <a href="${escapeHtml(accessUrl)}" style="display:inline-block;background:#896f3d;color:#ffffff;text-decoration:none;font-weight:700;font-size:14px;padding:14px 28px;border-radius:10px;">RETOMAR MEU DIAGN\xD3STICO AGORA \u2192</a>
      </div>
      <p style="margin-bottom:0;font-size:13px;color:#646d7a;">Lembre-se de acessar a partir do mesmo IP e dispositivo vinculados \xE0 sua licen\xE7a. Precisa de ajuda? Fale com <a href="mailto:${escapeHtml(settings.supportEmail)}" style="color:#896f3d;font-weight:700;">${escapeHtml(settings.supportEmail)}</a>.</p>
    `
  });
  return dispatchEmail({
    buyerAccessId: params.buyerAccessId,
    to: params.buyerEmail,
    from: settings.welcomeSenderEmail,
    replyTo: settings.supportEmail,
    templateType,
    subject: params.stage === "48h" ? "N\xE3o deixe seu Dossi\xEA ID360 e seus 2 b\xF4nus parados \u2014 Retome agora" : "Seu progresso no Diagn\xF3stico ID360 est\xE1 salvo \u2014 Conclua em minutos",
    html
  });
}
async function sendAdminTestEmail(toEmail) {
  const settings = await getAppSettings();
  const html = wrapExecutiveLayout({
    kicker: "TESTE DE INFRAESTRUTURA \xB7 RESEND",
    title: "Conex\xE3o de E-mail M\xE9todo ID360 configurada",
    supportEmail: settings.supportEmail,
    rootDomain: settings.rootDomain,
    bodyHtml: `
      <p style="margin-top:0;">Este \xE9 um disparo de teste realizado pelo Painel Administrativo do <strong>M\xE9todo ID360</strong>.</p>
      <ul>
        <li><strong>Remetente Compra/Comercial:</strong> ${escapeHtml(settings.purchaseSenderEmail)}</li>
        <li><strong>Remetente Boas-vindas:</strong> ${escapeHtml(settings.welcomeSenderEmail)}</li>
        <li><strong>Remetente Credenciais:</strong> ${escapeHtml(settings.accessSenderEmail)}</li>
        <li><strong>Remetente Suporte:</strong> ${escapeHtml(settings.supportSenderEmail)}</li>
        <li><strong>Remetente Seguran\xE7a:</strong> ${escapeHtml(settings.securitySenderEmail)}</li>
      </ul>
    `
  });
  return dispatchEmail({
    buyerAccessId: null,
    to: toEmail,
    from: settings.supportSenderEmail,
    replyTo: settings.supportEmail,
    templateType: "ADMIN_TEST_EMAIL",
    subject: "[Teste] Integra\xE7\xE3o Resend \u2014 M\xE9todo ID360",
    html
  });
}

// server/security.ts
import crypto from "node:crypto";
import { jwtVerify, SignJWT } from "jose";
init_env();
var PASSWORD_CHARSET_UPPER = "ABCDEFGHJKLMNPQRSTUVWXYZ";
var PASSWORD_CHARSET_LOWER = "abcdefghijkmnopqrstuvwxyz";
var PASSWORD_CHARSET_DIGITS = "23456789";
var PASSWORD_CHARSET_SYMBOLS = "@#$%!";
function generateRandomAccessPassword() {
  const pick = (pool) => pool[crypto.randomInt(0, pool.length)];
  const chars = [
    pick(PASSWORD_CHARSET_UPPER),
    pick(PASSWORD_CHARSET_UPPER),
    pick(PASSWORD_CHARSET_LOWER),
    pick(PASSWORD_CHARSET_LOWER),
    pick(PASSWORD_CHARSET_DIGITS),
    pick(PASSWORD_CHARSET_DIGITS),
    pick(PASSWORD_CHARSET_SYMBOLS),
    pick(PASSWORD_CHARSET_UPPER + PASSWORD_CHARSET_LOWER + PASSWORD_CHARSET_DIGITS),
    pick(PASSWORD_CHARSET_UPPER + PASSWORD_CHARSET_LOWER + PASSWORD_CHARSET_DIGITS),
    pick(PASSWORD_CHARSET_UPPER + PASSWORD_CHARSET_LOWER + PASSWORD_CHARSET_DIGITS)
  ];
  for (let i = chars.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    const tmp = chars[i];
    chars[i] = chars[j];
    chars[j] = tmp;
  }
  return `ID360-${chars.join("")}`;
}
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}
function verifyPassword(password, storedHash) {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, originalHex] = parts;
  if (!salt || !originalHex) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const original = Buffer.from(originalHex, "hex");
    if (derived.length !== original.length) return false;
    return crypto.timingSafeEqual(derived, original);
  } catch {
    return false;
  }
}
function normalizeIp(raw) {
  if (!raw) return "0.0.0.0";
  let ip = raw.split(",")[0]?.trim() ?? "";
  if (ip.startsWith("::ffff:")) {
    ip = ip.slice(7);
  }
  if (ip === "::1") return "127.0.0.1";
  if (/^\d{1,3}(\.\d{1,3}){3}:\d+$/.test(ip)) {
    ip = ip.split(":")[0] ?? ip;
  }
  return ip || "0.0.0.0";
}
function extractClientIp(req) {
  const vercelFwd = req.headers["x-vercel-forwarded-for"];
  if (typeof vercelFwd === "string" && vercelFwd.trim()) {
    return normalizeIp(vercelFwd);
  }
  const cfIp = req.headers["cf-connecting-ip"];
  if (typeof cfIp === "string" && cfIp.trim()) {
    return normalizeIp(cfIp);
  }
  const xff = req.headers["x-forwarded-for"];
  if (typeof xff === "string" && xff.trim()) {
    return normalizeIp(xff);
  }
  if (Array.isArray(xff) && xff[0]) {
    return normalizeIp(xff[0]);
  }
  const realIp = req.headers["x-real-ip"];
  if (typeof realIp === "string" && realIp.trim()) {
    return normalizeIp(realIp);
  }
  return normalizeIp(req.ip || req.socket?.remoteAddress);
}
function extractUserAgent(req) {
  const ua = req.headers["user-agent"];
  return typeof ua === "string" ? ua.slice(0, 500) : "unknown";
}
function extractDeviceIdHeader(req) {
  const raw = req.headers["x-id360-device"];
  if (typeof raw === "string" && raw.trim()) {
    return raw.trim().slice(0, 128);
  }
  return "";
}
function summarizeUaFamily(ua) {
  const lower = ua.toLowerCase();
  const os = lower.includes("windows") ? "win" : lower.includes("android") ? "android" : lower.includes("iphone") || lower.includes("ipad") || lower.includes("ios") ? "ios" : lower.includes("mac os") ? "mac" : lower.includes("linux") ? "linux" : "other";
  const browser = lower.includes("edg/") ? "edge" : lower.includes("chrome/") ? "chrome" : lower.includes("firefox/") ? "firefox" : lower.includes("safari/") ? "safari" : "other";
  return `${os}:${browser}`;
}
function computeDeviceHash(req, explicitDeviceId) {
  const deviceId = (explicitDeviceId || extractDeviceIdHeader(req) || "no-device-token").trim();
  const uaFamily = summarizeUaFamily(extractUserAgent(req));
  return crypto.createHmac("sha256", ENV.cookieSecret).update(`${deviceId}|${uaFamily}`).digest("hex");
}
function hashSessionToken(nonce) {
  return crypto.createHmac("sha256", ENV.cookieSecret).update(nonce).digest("hex");
}
function getJwtSecretKey() {
  return new TextEncoder().encode(ENV.cookieSecret);
}
async function signBuyerSessionJwt(payload, expiresInDays = 30) {
  const exp = Math.floor(Date.now() / 1e3) + expiresInDays * 24 * 60 * 60;
  return new SignJWT(payload).setProtectedHeader({ alg: "HS256", typ: "JWT" }).setExpirationTime(exp).sign(getJwtSecretKey());
}
async function verifyBuyerSessionJwt(token) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getJwtSecretKey(), {
      algorithms: ["HS256"]
    });
    const buyerAccessId = Number(payload.buyerAccessId);
    const sessionNonce = String(payload.sessionNonce ?? "");
    const boundIp = String(payload.boundIp ?? "");
    const boundDeviceHash = String(payload.boundDeviceHash ?? "");
    if (!buyerAccessId || !sessionNonce || !boundIp || !boundDeviceHash) {
      return null;
    }
    return { buyerAccessId, sessionNonce, boundIp, boundDeviceHash };
  } catch {
    return null;
  }
}
function isSecureHttpRequest(req) {
  if (req.protocol === "https") return true;
  const proto = req.headers["x-forwarded-proto"];
  if (typeof proto === "string") {
    return proto.split(",").some((p) => p.trim().toLowerCase() === "https");
  }
  return false;
}
function buildAuthCookieOptions(req) {
  const hostHeader = (typeof req.headers["x-forwarded-host"] === "string" ? req.headers["x-forwarded-host"] : req.headers.host) || req.hostname;
  const domain = getCookieDomainForHost(hostHeader);
  const secure = isSecureHttpRequest(req);
  return {
    httpOnly: true,
    path: "/",
    sameSite: "lax",
    secure,
    ...domain ? { domain } : {}
  };
}
function timingSafeStringEqual(a, b) {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

// server/abandonedCron.ts
init_env();

// shared/const.ts
var COOKIE_NAME = "app_session_id";
var ONE_YEAR_MS = 1e3 * 60 * 60 * 24 * 365;
var UNAUTHED_ERR_MSG = "Please login (10001)";
var NOT_ADMIN_ERR_MSG = "You do not have required permission (10002)";

// shared/_core/errors.ts
var HttpError = class extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    this.name = "HttpError";
  }
};
var ForbiddenError = (msg) => new HttpError(403, msg);

// server/_core/sdk.ts
init_db();
init_env();
import { parse as parseCookieHeader } from "cookie";
import { createRemoteJWKSet, jwtVerify as jwtVerify2, SignJWT as SignJWT2 } from "jose";
var isNonEmptyString = (value) => typeof value === "string" && value.length > 0;
var _jwks = null;
function getNeonAuthJwks() {
  if (!_jwks && ENV.neonAuthJwksUrl) {
    _jwks = createRemoteJWKSet(new URL(ENV.neonAuthJwksUrl));
  }
  return _jwks;
}
var SDKServer = class {
  parseCookies(cookieHeader) {
    if (!cookieHeader) {
      return /* @__PURE__ */ new Map();
    }
    const parsed = parseCookieHeader(cookieHeader);
    return new Map(Object.entries(parsed));
  }
  getSessionSecret() {
    return new TextEncoder().encode(ENV.cookieSecret);
  }
  async verifyNeonAuthJwt(jwtToken) {
    const jwks = getNeonAuthJwks();
    if (!jwks || !jwtToken) return null;
    try {
      const { payload } = await jwtVerify2(jwtToken, jwks);
      const sub = String(payload.sub || "");
      let email = typeof payload.email === "string" ? payload.email.toLowerCase().trim() : "";
      let name = typeof payload.name === "string" ? payload.name : "";
      let role = typeof payload.role === "string" ? payload.role : void 0;
      if (sub && !email) {
        const neonUser = await getNeonAuthUserById(sub);
        if (neonUser) {
          email = neonUser.email.toLowerCase().trim();
          name = name || neonUser.name;
          role = role || neonUser.role || void 0;
        }
      }
      if (!sub || !email) return null;
      return { sub, email, name: name || email.split("@")[0] || "Admin", role };
    } catch (error) {
      console.warn("[NeonAuth] JWT verification failed:", String(error));
      return null;
    }
  }
  async resolveAndSyncNeonAdminUser(params) {
    const normalizedEmail = params.email.toLowerCase().trim();
    const neonRecord = await getNeonAuthUserById(params.neonAuthUserId);
    const existingAppUser = await getUserByOpenId(`neon_${params.neonAuthUserId}`) || await getUserByEmail(normalizedEmail);
    let role = "user";
    if (ENV.adminOwnerEmails.includes(normalizedEmail) || neonRecord?.role === "admin" || existingAppUser?.role === "admin") {
      role = "admin";
    } else if (params.allowFirstAdminBootstrap) {
      const adminCount = await countAdminUsers();
      if (adminCount === 0) {
        role = "admin";
      }
    }
    if (role === "admin" && neonRecord?.role !== "admin") {
      await promoteNeonAuthUserToAdmin(params.neonAuthUserId);
    }
    const synced = await upsertUser({
      openId: existingAppUser?.openId ?? `neon_${params.neonAuthUserId}`,
      neonAuthUserId: params.neonAuthUserId,
      name: params.name || neonRecord?.name || normalizedEmail.split("@")[0] || "Administrador",
      email: normalizedEmail,
      loginMethod: "neon_auth",
      role,
      lastSignedIn: /* @__PURE__ */ new Date()
    });
    if (!synced) {
      throw ForbiddenError("Failed to synchronize user with database");
    }
    return synced;
  }
  async createSessionToken(openId, options = {}) {
    const issuedAt = Date.now();
    const expiresInMs = options.expiresInMs ?? ONE_YEAR_MS;
    const expirationSeconds = Math.floor((issuedAt + expiresInMs) / 1e3);
    const secretKey = this.getSessionSecret();
    return new SignJWT2({
      openId,
      neonAuthUserId: options.neonAuthUserId ?? "",
      email: options.email ?? "",
      name: options.name ?? "",
      role: options.role ?? "user"
    }).setProtectedHeader({ alg: "HS256", typ: "JWT" }).setExpirationTime(expirationSeconds).sign(secretKey);
  }
  async verifySession(cookieValue) {
    if (!cookieValue) return null;
    try {
      const secretKey = this.getSessionSecret();
      const { payload } = await jwtVerify2(cookieValue, secretKey, {
        algorithms: ["HS256"]
      });
      const openId = payload.openId;
      const email = payload.email;
      const name = payload.name;
      const role = payload.role === "admin" ? "admin" : "user";
      const neonAuthUserId = typeof payload.neonAuthUserId === "string" ? payload.neonAuthUserId : void 0;
      if (!isNonEmptyString(openId)) {
        return null;
      }
      return {
        openId,
        neonAuthUserId,
        email: typeof email === "string" ? email : "",
        name: typeof name === "string" ? name : "",
        role
      };
    } catch {
      return null;
    }
  }
  async authenticateRequest(req) {
    const cookies = this.parseCookies(req.headers.cookie);
    const sessionToken = cookies.get(COOKIE_NAMES.adminSession) || cookies.get(COOKIE_NAME);
    if (sessionToken) {
      const session = await this.verifySession(sessionToken);
      if (session) {
        const user = await getUserByOpenId(session.openId);
        if (user) {
          return user;
        }
      }
    }
    const authHeader = req.headers.authorization;
    if (typeof authHeader === "string" && authHeader.startsWith("Bearer ")) {
      const bearer = authHeader.slice(7).trim();
      const neonClaims = await this.verifyNeonAuthJwt(bearer);
      if (neonClaims) {
        return this.resolveAndSyncNeonAdminUser({
          neonAuthUserId: neonClaims.sub,
          email: neonClaims.email,
          name: neonClaims.name,
          allowFirstAdminBootstrap: false
        });
      }
    }
    throw ForbiddenError("Authentication required");
  }
};
var sdk = new SDKServer();

// server/abandonedCron.ts
async function processAbandonedDiagnosticReminders() {
  const candidates = await findIncompleteBuyerAccessesForRecovery();
  const nowMs = Date.now();
  const HOURS_24_MS = 24 * 60 * 60 * 1e3;
  const HOURS_48_MS = 48 * 60 * 60 * 1e3;
  let sent24h = 0;
  let sent48h = 0;
  for (const buyer of candidates) {
    const refTimeMs = (buyer.lastAccessAt || buyer.createdAt).getTime();
    const elapsedMs = nowMs - refTimeMs;
    let answeredCount = 0;
    if (buyer.draftAnswersJson) {
      try {
        const parsed = JSON.parse(buyer.draftAnswersJson);
        answeredCount = Object.keys(parsed.pessoalAnswers || {}).length + Object.keys(parsed.profissionalAnswers || {}).length;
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
        answeredCount
      });
      if (res.status !== "FAILED") {
        await updateBuyerAccessById(buyer.id, {
          abandonedReminder48hSentAt: /* @__PURE__ */ new Date(),
          ...buyer.abandonedReminder24hSentAt ? {} : { abandonedReminder24hSentAt: /* @__PURE__ */ new Date() }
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
        answeredCount
      });
      if (res.status !== "FAILED") {
        await updateBuyerAccessById(buyer.id, {
          abandonedReminder24hSentAt: /* @__PURE__ */ new Date()
        });
        sent24h++;
      }
    }
  }
  return { scanned: candidates.length, sent24h, sent48h };
}
function registerAbandonedCronRoute(app2) {
  const handler2 = async (req, res) => {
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
        detailsJson: JSON.stringify(result)
      });
      res.status(200).json({ ok: true, ...result });
    } catch (err) {
      console.error("[AbandonedCron] Error:", err);
      res.status(500).json({ ok: false, error: "Abandoned reminder cron failed" });
    }
  };
  app2.get("/api/cron/abandoned-reminders", handler2);
  app2.post("/api/cron/abandoned-reminders", handler2);
}

// server/bonusStorage.ts
import { GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { jwtVerify as jwtVerify3, SignJWT as SignJWT3 } from "jose";

// shared/legal.ts
var CURRENT_TERMS_LGPD_VERSION = "v1.0-2026-12";
var BONUS_BOOK_CATALOG = [
  {
    slug: "curando-almas-feridas",
    title: 'Livro Digital "Curando Almas Feridas"',
    subtitle: "A Raiz Pessoal da Sabotagem",
    description: "Rejei\xE7\xE3o, culpa, car\xEAncia de valida\xE7\xE3o e traumas que se disfar\xE7am de perfeccionismo, centraliza\xE7\xE3o e incapacidade de dizer n\xE3o.",
    coverUrl: "/assets/aistudio/WhatsApp_Image_2026-12-04_at_18.03.24_675fe1e1.jpeg"
  },
  {
    slug: "escada-invisivel",
    title: 'Livro Digital "A Escada Invis\xEDvel"',
    subtitle: "O Manual T\xE1tico de Carreira e Poder",
    description: "As regras n\xE3o escritas do jogo do poder, posicionamento estrat\xE9gico, leitura corporativa e negocia\xE7\xE3o de alto valor.",
    coverUrl: "/assets/aistudio/WhatsApp_Image_2026-12-04_at_18.04_ebb1d7c3.jpeg"
  }
];
var TERMS_OF_USE_FULL_TEXT = `TERMOS DE USO \u2014 PLATAFORMA M\xC9TODO ID360 (${CURRENT_TERMS_LGPD_VERSION})

1. LICEN\xC7A INDIVIDUAL E INTRANSFER\xCDVEL
O acesso adquirido por meio da Hotmart concede ao comprador titular uma licen\xE7a pessoal, individual e intransfer\xEDvel para realizar o Diagn\xF3stico Comportamental ID360 (128 vetores) e acessar seus Cadernos Anal\xEDticos e b\xF4nus digitais.

2. TRAVA DE SEGURAN\xC7A (1 IP E 1 DISPOSITIVO)
Para proteger a propriedade intelectual do M\xE9todo ID360 contra rateios e compartilhamentos indevidos, o primeiro logon vincula a licen\xE7a exclusivamente a um \xFAnico endere\xE7o IP e a um \xFAnico dispositivo/navegador. Tentativas de acesso em redes ou aparelhos divergentes s\xE3o bloqueadas e registradas nos logs internos de seguran\xE7a. Trocas leg\xEDtimas de rede ou aparelho devem ser solicitadas ao suporte oficial.

3. FINALIZA\xC7\xC3O \xDANICA E REIN\xCDCIO MEDIANTE SUPORTE
Ap\xF3s a conclus\xE3o e envio das 128 afirma\xE7\xF5es (64 pessoais e 64 profissionais), o question\xE1rio \xE9 consolidado e bloqueado para preservar a integridade psicom\xE9trica do Dossi\xEA 360\xB0. Apenas os resultados e a exporta\xE7\xE3o em PDF permanecem dispon\xEDveis. Caso o titular responda incorretamente e necessite refazer, dever\xE1 solicitar o rein\xEDcio \xE0 equipe de suporte.

4. MARCA D'\xC1GUA E PROPRIEDADE INTELECTUAL
Os relat\xF3rios em PDF gerados pela plataforma carregam identifica\xE7\xE3o rastre\xE1vel do titular (nome, e-mail e IP autorizado). \xC9 proibida a reprodu\xE7\xE3o comercial, revenda ou distribui\xE7\xE3o p\xFAblica do question\xE1rio, algoritmo ou dos livros b\xF4nus sem autoriza\xE7\xE3o expressa de Patrick Teixeira.`;
var LGPD_PRIVACY_POLICY_FULL_TEXT = `POL\xCDTICA DE PRIVACIDADE & TRATAMENTO DE DADOS \u2014 LGPD (${CURRENT_TERMS_LGPD_VERSION})

1. CONTROLADOR E FINALIDADE
Em conformidade com a Lei Geral de Prote\xE7\xE3o de Dados (Lei n\xBA 13.709/2018), os dados cadastrais (nome, e-mail, telefone) e as respostas comportamentais fornecidas nas 128 afirma\xE7\xF5es do Diagn\xF3stico ID360 s\xE3o tratados exclusivamente para:
(a) processamento do Algoritmo de Correla\xE7\xE3o Cruzada e emiss\xE3o dos 3 Cadernos Anal\xEDticos;
(b) autentica\xE7\xE3o segura, preven\xE7\xE3o a fraudes e auditoria de IP/dispositivo;
(c) atendimento de suporte, lembretes de conclus\xE3o e envio de credenciais/materiais adquiridos.

2. SIGILO E N\xC3O COMPARTILHAMENTO
Suas respostas pessoais e profissionais s\xE3o tratadas com sigilo estrito e armazenadas em banco criptografado em tr\xE2nsito e em repouso. Em hip\xF3tese alguma seus dados \xEDntimos ou pontua\xE7\xF5es s\xE3o vendidos ou compartilhados com terceiros ou empregadores sem sua autoriza\xE7\xE3o expressa.

3. DIREITOS DO TITULAR
Voc\xEA pode solicitar confirma\xE7\xE3o de tratamento, exporta\xE7\xE3o de seus dados (JSON/PDF), corre\xE7\xE3o ou elimina\xE7\xE3o definitiva de sua conta entrando em contato com o suporte oficial indicado na plataforma.`;

// server/bonusStorage.ts
init_db();
init_env();
var SIGNED_TTL_SECONDS = 300;
function isS3Configured() {
  return Boolean(
    ENV.awsEndpointUrlS3 && ENV.awsAccessKeyId && ENV.awsSecretAccessKey && ENV.bonusS3Bucket
  );
}
function createS3Client() {
  return new S3Client({
    endpoint: ENV.awsEndpointUrlS3,
    region: ENV.awsRegion || "us-east-1",
    forcePathStyle: true,
    credentials: {
      accessKeyId: ENV.awsAccessKeyId,
      secretAccessKey: ENV.awsSecretAccessKey
    }
  });
}
function getSigningSecret() {
  return new TextEncoder().encode(ENV.cookieSecret);
}
async function storeBonusPdf(params) {
  const catalogItem = BONUS_BOOK_CATALOG.find((b) => b.slug === params.slug);
  const title = catalogItem?.title ?? params.slug;
  const safeFileName = params.fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
  if (isS3Configured()) {
    const s3 = createS3Client();
    const s3Key = `bonus-books/${params.slug}/${Date.now()}-${safeFileName}`;
    await s3.send(
      new PutObjectCommand({
        Bucket: ENV.bonusS3Bucket,
        Key: s3Key,
        Body: params.pdfBuffer,
        ContentType: "application/pdf"
      })
    );
    return upsertBonusAsset({
      slug: params.slug,
      title,
      fileName: safeFileName,
      mimeType: "application/pdf",
      sizeBytes: params.pdfBuffer.length,
      storageProvider: "s3",
      s3Key,
      contentBase64: null
    });
  }
  return upsertBonusAsset({
    slug: params.slug,
    title,
    fileName: safeFileName,
    mimeType: "application/pdf",
    sizeBytes: params.pdfBuffer.length,
    storageProvider: "postgres",
    s3Key: null,
    contentBase64: params.pdfBuffer.toString("base64")
  });
}
async function createFiveMinuteBonusDownloadUrl(params) {
  const asset = await getBonusAssetWithPayload(params.slug);
  if (!asset) {
    throw new Error("Livro b\xF4nus ainda n\xE3o foi carregado no sistema.");
  }
  if (asset.storageProvider === "s3" && asset.s3Key && isS3Configured()) {
    const s3 = createS3Client();
    const signed = await getSignedUrl(
      s3,
      new GetObjectCommand({
        Bucket: ENV.bonusS3Bucket,
        Key: asset.s3Key,
        ResponseContentDisposition: `attachment; filename="${asset.fileName}"`
      }),
      { expiresIn: SIGNED_TTL_SECONDS }
    );
    return { url: signed, expiresInSeconds: SIGNED_TTL_SECONDS };
  }
  const exp = Math.floor(Date.now() / 1e3) + SIGNED_TTL_SECONDS;
  const token = await new SignJWT3({
    purpose: "bonus_download",
    slug: params.slug,
    buyerAccessId: params.buyerAccessId,
    boundIp: params.boundIp
  }).setProtectedHeader({ alg: "HS256", typ: "JWT" }).setExpirationTime(exp).sign(getSigningSecret());
  return {
    url: `/api/bonus/download?token=${encodeURIComponent(token)}`,
    expiresInSeconds: SIGNED_TTL_SECONDS
  };
}
function registerBonusDownloadRoute(app2) {
  app2.get("/api/bonus/download", async (req, res) => {
    const token = typeof req.query.token === "string" ? req.query.token : "";
    const clientIp = extractClientIp(req);
    const userAgent = extractUserAgent(req);
    if (!token) {
      res.status(400).send("Token de download ausente.");
      return;
    }
    try {
      const { payload } = await jwtVerify3(token, getSigningSecret(), {
        algorithms: ["HS256"]
      });
      if (payload.purpose !== "bonus_download") {
        res.status(403).send("Token inv\xE1lido.");
        return;
      }
      const slug = String(payload.slug || "");
      const buyerAccessId = Number(payload.buyerAccessId || 0);
      const expectedIp = String(payload.boundIp || "");
      if (expectedIp && expectedIp !== clientIp) {
        await insertSecurityAuditLog({
          buyerAccessId: buyerAccessId || null,
          emailAttempted: `buyer#${buyerAccessId}`,
          eventType: "BONUS_LINK_IP_MISMATCH_BLOCKED",
          severity: "CRITICAL",
          ipAddress: clientIp,
          expectedIp,
          userAgent,
          detailsJson: JSON.stringify({ slug })
        });
        res.status(403).send(
          "Link exclusivo bloqueado: endere\xE7o IP diferente do titular autorizado."
        );
        return;
      }
      const asset = await getBonusAssetWithPayload(slug);
      if (!asset || !asset.contentBase64) {
        res.status(404).send("Arquivo PDF n\xE3o encontrado.");
        return;
      }
      const pdfBuffer = Buffer.from(asset.contentBase64, "base64");
      res.setHeader("Content-Type", asset.mimeType || "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${asset.fileName}"`
      );
      res.setHeader("Cache-Control", "private, no-store, max-age=0");
      res.status(200).send(pdfBuffer);
    } catch {
      res.status(403).send(
        "Link expirado (validade de 5 minutos) ou inv\xE1lido. Gere um novo link dentro do seu painel."
      );
    }
  });
}

// server/hotmartWebhook.ts
init_db();

// server/metaCapi.ts
init_db();
init_env();
import crypto2 from "node:crypto";
function sha256Hex(value) {
  return crypto2.createHash("sha256").update(value).digest("hex");
}
async function sendMetaCapiPurchaseEvent(params) {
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
    const lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : "";
    const userData = {
      em: [sha256Hex(cleanEmail)]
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
          event_time: Math.floor(Date.now() / 1e3),
          event_id: params.transactionId,
          action_source: "website",
          event_source_url: `${settings.primaryDomain.replace(/\/$/, "")}/obrigado`,
          user_data: userData,
          custom_data: {
            currency: "BRL",
            value: params.valueBRL ?? 47,
            order_id: params.transactionId,
            content_name: "Diagn\xF3stico Comportamental ID360",
            content_type: "product"
          }
        }
      ]
    };
    const res = await fetch(
      `https://graph.facebook.com/v21.0/${encodeURIComponent(pixelId)}/events?access_token=${encodeURIComponent(accessToken)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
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
      error: err instanceof Error ? err.message : String(err)
    };
  }
}

// server/hotmartWebhook.ts
init_env();
function parseHotmartBody(body) {
  const data = body.data && typeof body.data === "object" ? body.data : body;
  const buyer = data.buyer && typeof data.buyer === "object" ? data.buyer : {};
  const purchase = data.purchase && typeof data.purchase === "object" ? data.purchase : {};
  const product = data.product && typeof data.product === "object" ? data.product : {};
  const subscription = data.subscription && typeof data.subscription === "object" ? data.subscription : {};
  const subscriber = subscription.subscriber && typeof subscription.subscriber === "object" ? subscription.subscriber : {};
  const event = String(body.event || purchase.status || body.status || "").trim().toUpperCase();
  const buyerEmail = String(buyer.email || data.email || body.email || "").trim().toLowerCase();
  const rawTransactionId = String(
    purchase.transaction || body.transaction || body.trans || body.xcod || body.id || ""
  ).trim();
  const transactionId = rawTransactionId || (event && buyerEmail ? `HOTMART-TEST-${Date.now()}` : "");
  const fullNameFromParts = [body.first_name, body.last_name].filter((v) => typeof v === "string" && v.trim()).map((v) => String(v).trim()).join(" ");
  const buyerName = String(
    buyer.name || data.name || body.name || fullNameFromParts || buyerEmail.split("@")[0] || "Participante ID360"
  ).trim();
  if (!event || !transactionId || !buyerEmail) {
    return null;
  }
  const localPhone = body.phone_local_code && body.phone_number ? `${String(body.phone_local_code).trim()}${String(body.phone_number).trim()}` : "";
  const phoneRaw = buyer.checkout_phone || buyer.phone || localPhone || body.phone || body.phone_number || "";
  const docRaw = buyer.document || body.doc || "";
  const productName = String(product.name || body.prod_name || "Diagn\xF3stico ID360").trim();
  const subscriberCode = subscriber.code ? String(subscriber.code) : body.subscriber_code ? String(body.subscriber_code) : null;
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
    hottok
  };
}
var APPROVAL_EVENTS = /* @__PURE__ */ new Set([
  "PURCHASE_APPROVED",
  "PURCHASE_COMPLETE",
  "APPROVED",
  "COMPLETED"
]);
var REVOCATION_EVENTS = /* @__PURE__ */ new Set([
  "PURCHASE_REFUNDED",
  "PURCHASE_CANCELED",
  "PURCHASE_CHARGEBACK",
  "PURCHASE_PROTEST",
  "REFUNDED",
  "CANCELED",
  "CHARGEBACK"
]);
function registerHotmartWebhookRoute(app2) {
  app2.get("/api/webhooks/hotmart", (_req, res) => {
    res.status(200).json({
      ok: true,
      status: "online",
      endpoint: "/api/webhooks/hotmart",
      versions: ["2.0", "1.0"]
    });
  });
  app2.post("/api/webhooks/hotmart", async (req, res) => {
    const ipAddress = extractClientIp(req);
    const userAgent = extractUserAgent(req);
    const body = req.body && typeof req.body === "object" ? req.body : {};
    const parsed = parseHotmartBody(body);
    const headerHottok = String(req.headers["x-hotmart-hottok"] || "");
    const providedHottok = (headerHottok || parsed?.hottok || String(body.hottok || "")).trim();
    const settings = await getAppSettings();
    const expectedHottok = (settings.hotmartHottok || ENV.hotmartHottok || "").trim();
    if (expectedHottok) {
      if (!providedHottok || !timingSafeStringEqual(providedHottok, expectedHottok)) {
        await insertSecurityAuditLog({
          buyerAccessId: null,
          emailAttempted: parsed?.buyerEmail || "unknown",
          eventType: "HOTMART_INVALID_HOTTOK",
          severity: "CRITICAL",
          ipAddress,
          userAgent,
          detailsJson: JSON.stringify({ event: parsed?.event || String(body.event || "unknown") })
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
            hasHottok: Boolean(providedHottok)
          })
        });
        res.status(200).json({ ok: true, receivedTestPing: true });
        return;
      }
      res.status(400).json({
        ok: false,
        error: "Invalid Hotmart payload: event, transaction and buyer email are required"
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
            buyerAccessId: existing.id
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
            passwordGeneratedAt: /* @__PURE__ */ new Date(),
            accessStatus: "ACTIVE"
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
            currentPhase: "0"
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
            productName: parsed.productName
          })
        });
        const [purchaseResult, welcomeResult, credentialsResult, capiResult] = await Promise.all([
          sendPurchaseConfirmationEmail({
            buyerAccessId: buyerRecord.id,
            buyerName: buyerRecord.buyerName,
            buyerEmail: buyerRecord.buyerEmail,
            transactionId: parsed.transactionId,
            productName: parsed.productName
          }),
          sendWelcomeOnboardingEmail({
            buyerAccessId: buyerRecord.id,
            buyerName: buyerRecord.buyerName,
            buyerEmail: buyerRecord.buyerEmail,
            transactionId: parsed.transactionId
          }),
          sendAccessCredentialsEmail({
            buyerAccessId: buyerRecord.id,
            buyerName: buyerRecord.buyerName,
            buyerEmail: buyerRecord.buyerEmail,
            plainPassword
          }),
          sendMetaCapiPurchaseEvent({
            transactionId: parsed.transactionId,
            buyerEmail: buyerRecord.buyerEmail,
            buyerPhone: buyerRecord.buyerPhone,
            buyerName: buyerRecord.buyerName,
            clientIp: ipAddress,
            userAgent,
            valueBRL: 47
          })
        ]);
        res.status(200).json({
          ok: true,
          buyerAccessId: buyerRecord.id,
          emails: {
            purchaseConfirmation: purchaseResult.status,
            welcome: welcomeResult.status,
            credentials: credentialsResult.status
          },
          metaCapi: capiResult.status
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
          activeSessionTokenHash: null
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
            transactionId: parsed.transactionId
          })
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
          transactionId: parsed.transactionId
        })
      });
      res.status(200).json({ ok: true, ignoredEvent: parsed.event });
    } catch (error) {
      console.error("[HotmartWebhook] Processing error:", error);
      res.status(500).json({ ok: false, error: "Webhook processing failed" });
    }
  });
}

// server/routers.ts
import crypto3 from "node:crypto";
import { TRPCError as TRPCError3 } from "@trpc/server";
import { parse as parseCookieHeader2 } from "cookie";
import { z as z2 } from "zod";
init_db();

// server/_core/cookies.ts
function getSessionCookieOptions(req) {
  return buildAuthCookieOptions(req);
}

// server/_core/systemRouter.ts
import { z } from "zod";

// server/_core/notification.ts
init_env();
import { TRPCError } from "@trpc/server";
var TITLE_MAX_LENGTH = 1200;
var CONTENT_MAX_LENGTH = 2e4;
var trimValue = (value) => value.trim();
var isNonEmptyString2 = (value) => typeof value === "string" && value.trim().length > 0;
var buildEndpointUrl = (baseUrl) => {
  const normalizedBase = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
  return new URL(
    "webdevtoken.v1.WebDevService/SendNotification",
    normalizedBase
  ).toString();
};
var validatePayload = (input) => {
  if (!isNonEmptyString2(input.title)) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Notification title is required."
    });
  }
  if (!isNonEmptyString2(input.content)) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Notification content is required."
    });
  }
  const title = trimValue(input.title);
  const content = trimValue(input.content);
  if (title.length > TITLE_MAX_LENGTH) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: `Notification title must be at most ${TITLE_MAX_LENGTH} characters.`
    });
  }
  if (content.length > CONTENT_MAX_LENGTH) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: `Notification content must be at most ${CONTENT_MAX_LENGTH} characters.`
    });
  }
  return { title, content };
};
async function notifyOwner(payload) {
  const { title, content } = validatePayload(payload);
  if (!ENV.forgeApiUrl) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Notification service URL is not configured."
    });
  }
  if (!ENV.forgeApiKey) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Notification service API key is not configured."
    });
  }
  const endpoint = buildEndpointUrl(ENV.forgeApiUrl);
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        accept: "application/json",
        authorization: `Bearer ${ENV.forgeApiKey}`,
        "content-type": "application/json",
        "connect-protocol-version": "1"
      },
      body: JSON.stringify({ title, content })
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      console.warn(
        `[Notification] Failed to notify owner (${response.status} ${response.statusText})${detail ? `: ${detail}` : ""}`
      );
      return false;
    }
    return true;
  } catch (error) {
    console.warn("[Notification] Error calling notification service:", error);
    return false;
  }
}

// server/_core/trpc.ts
import { initTRPC, TRPCError as TRPCError2 } from "@trpc/server";
import superjson from "superjson";
var t = initTRPC.context().create({
  transformer: superjson
});
var router = t.router;
var publicProcedure = t.procedure;
var requireUser = t.middleware(async (opts) => {
  const { ctx, next } = opts;
  if (!ctx.user) {
    throw new TRPCError2({ code: "UNAUTHORIZED", message: UNAUTHED_ERR_MSG });
  }
  return next({
    ctx: {
      ...ctx,
      user: ctx.user
    }
  });
});
var protectedProcedure = t.procedure.use(requireUser);
var adminProcedure = t.procedure.use(
  t.middleware(async (opts) => {
    const { ctx, next } = opts;
    if (!ctx.user || ctx.user.role !== "admin") {
      throw new TRPCError2({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
    }
    return next({
      ctx: {
        ...ctx,
        user: ctx.user
      }
    });
  })
);

// server/_core/systemRouter.ts
var systemRouter = router({
  health: publicProcedure.input(
    z.object({
      timestamp: z.number().min(0, "timestamp cannot be negative")
    })
  ).query(() => ({
    ok: true
  })),
  notifyOwner: adminProcedure.input(
    z.object({
      title: z.string().min(1, "title is required"),
      content: z.string().min(1, "content is required")
    })
  ).mutation(async ({ input }) => {
    const delivered = await notifyOwner(input);
    return {
      success: delivered
    };
  })
});

// server/routers.ts
var answersSchema = z2.record(z2.string(), z2.any());
var diagnosisSchema = z2.record(z2.string(), z2.any());
async function resolveBoundBuyerSession(req, res) {
  const cookies = parseCookieHeader2(req.headers.cookie ?? "");
  const token = cookies[COOKIE_NAMES.buyerSession];
  const payload = await verifyBuyerSessionJwt(token);
  if (!payload) {
    throw new TRPCError3({
      code: "UNAUTHORIZED",
      message: "Fa\xE7a logon com seu e-mail e senha exclusiva para acessar o ID360."
    });
  }
  const record = await getBuyerAccessById(payload.buyerAccessId);
  if (!record) {
    res.clearCookie(COOKIE_NAMES.buyerSession, {
      ...getSessionCookieOptions(req),
      maxAge: -1
    });
    throw new TRPCError3({
      code: "UNAUTHORIZED",
      message: "Licen\xE7a n\xE3o encontrada."
    });
  }
  const currentIp = extractClientIp(req);
  const currentDeviceHash = computeDeviceHash(req);
  const currentUserAgent = extractUserAgent(req);
  const tokenHash = hashSessionToken(payload.sessionNonce);
  if (record.accessStatus === "BLOCKED" || record.accessStatus === "REFUNDED") {
    res.clearCookie(COOKIE_NAMES.buyerSession, {
      ...getSessionCookieOptions(req),
      maxAge: -1
    });
    throw new TRPCError3({
      code: "FORBIDDEN",
      message: "Este acesso foi suspenso ou reembolsado."
    });
  }
  const ipMismatch = Boolean(record.boundIp && record.boundIp !== currentIp);
  const deviceMismatch = Boolean(
    record.boundDeviceHash && record.boundDeviceHash !== currentDeviceHash
  );
  const sessionMismatch = Boolean(
    record.activeSessionTokenHash && record.activeSessionTokenHash !== tokenHash
  );
  if (ipMismatch || deviceMismatch || sessionMismatch) {
    res.clearCookie(COOKIE_NAMES.buyerSession, {
      ...getSessionCookieOptions(req),
      maxAge: -1
    });
    await insertSecurityAuditLog({
      buyerAccessId: record.id,
      emailAttempted: record.buyerEmail,
      eventType: ipMismatch ? "IP_MISMATCH_BLOCKED" : deviceMismatch ? "DEVICE_MISMATCH_BLOCKED" : "SESSION_DISPLACED_OR_MISMATCH",
      severity: "CRITICAL",
      ipAddress: currentIp,
      expectedIp: record.boundIp,
      userAgent: currentUserAgent,
      deviceHash: currentDeviceHash,
      expectedDeviceHash: record.boundDeviceHash,
      detailsJson: JSON.stringify({
        source: "active_session_check",
        ipMismatch,
        deviceMismatch,
        sessionMismatch
      })
    });
    throw new TRPCError3({
      code: "FORBIDDEN",
      message: "Sess\xE3o encerrada por diverg\xEAncia de IP ou dispositivo. Fa\xE7a login novamente ou contate o suporte."
    });
  }
  return { record, currentIp, currentDeviceHash, currentUserAgent };
}
function sanitizeBuyerForClient(record) {
  return {
    id: record.id,
    buyerName: record.buyerName,
    buyerEmail: record.buyerEmail,
    buyerPhone: record.buyerPhone,
    productName: record.productName,
    accessStatus: record.accessStatus,
    currentPhase: record.currentPhase,
    draftAnswersJson: record.draftAnswersJson,
    finalAnswersJson: record.finalAnswersJson,
    finalDiagnosisJson: record.finalDiagnosisJson,
    completedAt: record.completedAt,
    resetRequestedAt: record.resetRequestedAt,
    resetRequestReason: record.resetRequestReason,
    resetCount: record.resetCount,
    boundIp: record.boundIp,
    boundAt: record.boundAt,
    termsAcceptedVersion: record.termsAcceptedVersion,
    termsAcceptedAt: record.termsAcceptedAt
  };
}
var appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(({ ctx }) => ctx.user ?? null),
    exchangeNeonToken: publicProcedure.input(z2.object({ token: z2.string().min(10) })).mutation(async ({ ctx, input }) => {
      const claims = await sdk.verifyNeonAuthJwt(input.token);
      if (!claims) {
        throw new TRPCError3({
          code: "UNAUTHORIZED",
          message: "Token Neon Auth inv\xE1lido ou expirado."
        });
      }
      const user = await sdk.resolveAndSyncNeonAdminUser({
        neonAuthUserId: claims.sub,
        email: claims.email,
        name: claims.name,
        allowFirstAdminBootstrap: true
      });
      if (user.role !== "admin") {
        throw new TRPCError3({
          code: "FORBIDDEN",
          message: "Acesso restrito a administradores autorizados."
        });
      }
      const sessionToken = await sdk.createSessionToken(user.openId, {
        neonAuthUserId: user.neonAuthUserId ?? void 0,
        email: user.email ?? claims.email,
        name: user.name ?? claims.name,
        role: "admin",
        expiresInMs: ONE_YEAR_MS
      });
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.cookie(COOKIE_NAMES.adminSession, sessionToken, {
        ...cookieOptions,
        maxAge: ONE_YEAR_MS
      });
      return { user };
    }),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAMES.adminSession, {
        ...cookieOptions,
        maxAge: -1
      });
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true };
    })
  }),
  settings: router({
    getPublic: publicProcedure.query(async () => {
      const settings = await getAppSettings();
      return {
        whatsappNumber: settings.whatsappNumber,
        supportEmail: settings.supportEmail,
        hotmartCheckoutUrl: settings.hotmartCheckoutUrl,
        primaryDomain: settings.primaryDomain,
        rootDomain: settings.rootDomain,
        upsellEnabled: Boolean(settings.upsellEnabled),
        upsellTitle: settings.upsellTitle,
        upsellDescription: settings.upsellDescription,
        upsellButtonText: settings.upsellButtonText,
        upsellUrl: settings.upsellUrl,
        metaPixelId: settings.metaPixelId,
        gtmId: settings.gtmId,
        heroVideoUrl: settings.heroVideoUrl,
        offerDeadlineText: settings.offerDeadlineText
      };
    }),
    get: publicProcedure.query(async () => {
      const settings = await getAppSettings();
      return {
        whatsappNumber: settings.whatsappNumber,
        supportEmail: settings.supportEmail,
        hotmartCheckoutUrl: settings.hotmartCheckoutUrl,
        primaryDomain: settings.primaryDomain,
        rootDomain: settings.rootDomain,
        upsellEnabled: Boolean(settings.upsellEnabled),
        upsellTitle: settings.upsellTitle,
        upsellDescription: settings.upsellDescription,
        upsellButtonText: settings.upsellButtonText,
        upsellUrl: settings.upsellUrl,
        metaPixelId: settings.metaPixelId,
        gtmId: settings.gtmId,
        heroVideoUrl: settings.heroVideoUrl,
        offerDeadlineText: settings.offerDeadlineText
      };
    }),
    getAdmin: adminProcedure.query(() => getAppSettings()),
    update: adminProcedure.input(
      z2.object({
        whatsappNumber: z2.string().max(32).optional(),
        supportEmail: z2.string().email().max(320).optional(),
        purchaseSenderEmail: z2.string().max(320).optional(),
        welcomeSenderEmail: z2.string().max(320).optional(),
        accessSenderEmail: z2.string().max(320).optional(),
        supportSenderEmail: z2.string().max(320).optional(),
        securitySenderEmail: z2.string().max(320).optional(),
        hotmartCheckoutUrl: z2.string().url().optional(),
        primaryDomain: z2.string().url().optional(),
        rootDomain: z2.string().url().optional(),
        upsellEnabled: z2.number().int().min(0).max(1).optional(),
        upsellTitle: z2.string().max(240).optional(),
        upsellDescription: z2.string().max(2e3).optional(),
        upsellButtonText: z2.string().max(120).optional(),
        upsellUrl: z2.string().max(1e3).optional(),
        metaPixelId: z2.string().max(64).optional(),
        metaCapiToken: z2.string().max(1e3).optional(),
        gtmId: z2.string().max(64).optional(),
        heroVideoUrl: z2.string().max(1e3).optional(),
        offerDeadlineText: z2.string().max(240).optional(),
        hotmartHottok: z2.string().max(512).optional()
      })
    ).mutation(({ input }) => updateAppSettings(input)),
    updateWhatsapp: adminProcedure.input(z2.object({ whatsappNumber: z2.string().max(32) })).mutation(({ input }) => saveAppSettings(input.whatsappNumber.trim()))
  }),
  buyer: router({
    login: publicProcedure.input(
      z2.object({
        email: z2.string().email(),
        password: z2.string().min(4),
        deviceId: z2.string().min(6).max(128).optional()
      })
    ).mutation(async ({ ctx, input }) => {
      const email = input.email.toLowerCase().trim();
      const clientIp = extractClientIp(ctx.req);
      const userAgent = extractUserAgent(ctx.req);
      const deviceHash = computeDeviceHash(ctx.req, input.deviceId);
      const settings = await getAppSettings();
      const candidates = await getBuyerAccessesByEmail(email);
      const matched = candidates.find(
        (c) => verifyPassword(input.password.trim(), c.passwordHash)
      );
      if (!matched) {
        await insertSecurityAuditLog({
          buyerAccessId: candidates[0]?.id ?? null,
          emailAttempted: email,
          eventType: "INVALID_PASSWORD",
          severity: "WARN",
          ipAddress: clientIp,
          expectedIp: candidates[0]?.boundIp ?? null,
          userAgent,
          deviceHash,
          expectedDeviceHash: candidates[0]?.boundDeviceHash ?? null,
          detailsJson: JSON.stringify({
            hasEmailMatch: candidates.length > 0
          })
        });
        throw new TRPCError3({
          code: "UNAUTHORIZED",
          message: "E-mail ou senha de acesso inv\xE1lidos."
        });
      }
      if (matched.accessStatus === "REFUNDED" || matched.accessStatus === "BLOCKED") {
        await insertSecurityAuditLog({
          buyerAccessId: matched.id,
          emailAttempted: email,
          eventType: "BLOCKED_STATUS_LOGIN_ATTEMPT",
          severity: "WARN",
          ipAddress: clientIp,
          expectedIp: matched.boundIp,
          userAgent,
          deviceHash,
          expectedDeviceHash: matched.boundDeviceHash,
          detailsJson: JSON.stringify({ status: matched.accessStatus })
        });
        throw new TRPCError3({
          code: "FORBIDDEN",
          message: `Este acesso est\xE1 ${matched.accessStatus === "REFUNDED" ? "reembolsado" : "bloqueado"}. Entre em contato com ${settings.supportEmail}.`
        });
      }
      const isFirstBind = !matched.boundIp || !matched.boundDeviceHash;
      if (!isFirstBind) {
        const ipDiffers = matched.boundIp !== clientIp;
        const deviceDiffers = matched.boundDeviceHash !== deviceHash;
        if (ipDiffers || deviceDiffers) {
          await ctx.res.clearCookie(COOKIE_NAMES.buyerSession, {
            ...getSessionCookieOptions(ctx.req),
            maxAge: -1
          });
          await Promise.resolve().then(() => (init_db(), db_exports)).then(
            (m) => m.incrementSuspiciousAttempts(matched.id)
          );
          const reasonLabel = ipDiffers && deviceDiffers ? "IP e dispositivo diferentes do primeiro acesso autorizado" : ipDiffers ? "Tentativa de acesso a partir de outro endere\xE7o IP" : "Tentativa de acesso a partir de outro dispositivo/navegador";
          await insertSecurityAuditLog({
            buyerAccessId: matched.id,
            emailAttempted: email,
            eventType: ipDiffers ? "IP_MISMATCH_BLOCKED" : "DEVICE_MISMATCH_BLOCKED",
            severity: "CRITICAL",
            ipAddress: clientIp,
            expectedIp: matched.boundIp,
            userAgent,
            deviceHash,
            expectedDeviceHash: matched.boundDeviceHash,
            detailsJson: JSON.stringify({
              ipDiffers,
              deviceDiffers,
              boundUserAgent: matched.boundUserAgent
            })
          });
          void sendSecurityBlockedAlertEmail({
            buyerAccessId: matched.id,
            buyerName: matched.buyerName,
            buyerEmail: matched.buyerEmail,
            attemptedIp: clientIp,
            boundIp: matched.boundIp || "desconhecido",
            reasonLabel
          });
          throw new TRPCError3({
            code: "FORBIDDEN",
            message: `Acesso bloqueado por seguran\xE7a: esta licen\xE7a \xE9 vinculada exclusivamente a 1 IP e 1 dispositivo para evitar compartilhamento. Esta tentativa foi registrada. Caso tenha trocado de rede ou aparelho, solicite libera\xE7\xE3o para ${settings.supportEmail}.`
          });
        }
      }
      const sessionNonce = crypto3.randomBytes(24).toString("hex");
      const sessionTokenHash = hashSessionToken(sessionNonce);
      const updated = await updateBuyerAccessById(matched.id, {
        boundIp: isFirstBind ? clientIp : matched.boundIp,
        boundDeviceHash: isFirstBind ? deviceHash : matched.boundDeviceHash,
        boundUserAgent: isFirstBind ? userAgent : matched.boundUserAgent,
        boundAt: isFirstBind ? /* @__PURE__ */ new Date() : matched.boundAt,
        activeSessionTokenHash: sessionTokenHash,
        lastAccessIp: clientIp,
        lastAccessAt: /* @__PURE__ */ new Date()
      });
      await insertSecurityAuditLog({
        buyerAccessId: matched.id,
        emailAttempted: email,
        eventType: isFirstBind ? "FIRST_LOGIN_BOUND" : "LOGIN_SUCCESS",
        severity: "INFO",
        ipAddress: clientIp,
        expectedIp: updated.boundIp,
        userAgent,
        deviceHash,
        expectedDeviceHash: updated.boundDeviceHash
      });
      const jwt = await signBuyerSessionJwt({
        buyerAccessId: matched.id,
        sessionNonce,
        boundIp: updated.boundIp,
        boundDeviceHash: updated.boundDeviceHash
      });
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.cookie(COOKIE_NAMES.buyerSession, jwt, {
        ...cookieOptions,
        maxAge: 30 * 24 * 60 * 60 * 1e3
      });
      return {
        buyer: sanitizeBuyerForClient(updated)
      };
    }),
    me: publicProcedure.query(async ({ ctx }) => {
      const { record } = await resolveBoundBuyerSession(ctx.req, ctx.res);
      return sanitizeBuyerForClient(record);
    }),
    acceptTermsAndStart: publicProcedure.input(
      z2.object({
        termsVersion: z2.string().min(2).max(32).default(CURRENT_TERMS_LGPD_VERSION),
        participantName: z2.string().min(2).max(160),
        whatsapp: z2.string().max(40).optional()
      })
    ).mutation(async ({ ctx, input }) => {
      const { record, currentIp, currentDeviceHash, currentUserAgent } = await resolveBoundBuyerSession(ctx.req, ctx.res);
      if (record.accessStatus === "COMPLETED") {
        return sanitizeBuyerForClient(record);
      }
      const now = /* @__PURE__ */ new Date();
      const updated = await updateBuyerAccessById(record.id, {
        buyerName: input.participantName.trim(),
        buyerPhone: input.whatsapp?.trim() || record.buyerPhone,
        accessStatus: "IN_PROGRESS",
        currentPhase: record.currentPhase === "0" ? "1" : record.currentPhase,
        termsAcceptedVersion: input.termsVersion,
        termsAcceptedAt: record.termsAcceptedAt ?? now,
        termsAcceptedIp: record.termsAcceptedIp ?? currentIp,
        termsAcceptedUserAgent: record.termsAcceptedUserAgent ?? currentUserAgent,
        lastAccessIp: currentIp,
        lastAccessAt: now
      });
      await insertSecurityAuditLog({
        buyerAccessId: record.id,
        emailAttempted: record.buyerEmail,
        eventType: "LGPD_TERMS_ACCEPTED",
        severity: "INFO",
        ipAddress: currentIp,
        expectedIp: record.boundIp,
        userAgent: currentUserAgent,
        deviceHash: currentDeviceHash,
        expectedDeviceHash: record.boundDeviceHash,
        detailsJson: JSON.stringify({
          termsVersion: input.termsVersion,
          acceptedAt: (updated.termsAcceptedAt ?? now).toISOString()
        })
      });
      return sanitizeBuyerForClient(updated);
    }),
    listBonusBooks: publicProcedure.query(async ({ ctx }) => {
      const { record } = await resolveBoundBuyerSession(ctx.req, ctx.res);
      const uploaded = await listBonusAssetsMetadata();
      const map = new Map(uploaded.map((u) => [u.slug, u]));
      const unlocked = record.accessStatus === "COMPLETED";
      return BONUS_BOOK_CATALOG.map((item) => {
        const asset = map.get(item.slug);
        return {
          ...item,
          unlocked,
          available: Boolean(asset),
          fileName: asset?.fileName ?? null,
          sizeBytes: asset?.sizeBytes ?? null,
          updatedAt: asset?.updatedAt ?? null
        };
      });
    }),
    getBonusDownloadUrl: publicProcedure.input(z2.object({ slug: z2.enum(["curando-almas-feridas", "escada-invisivel"]) })).mutation(async ({ ctx, input }) => {
      const { record, currentIp, currentDeviceHash, currentUserAgent } = await resolveBoundBuyerSession(ctx.req, ctx.res);
      if (record.accessStatus !== "COMPLETED") {
        throw new TRPCError3({
          code: "FORBIDDEN",
          message: "Conclua as 128 afirma\xE7\xF5es do Diagn\xF3stico ID360 para liberar o download dos livros b\xF4nus."
        });
      }
      const signed = await createFiveMinuteBonusDownloadUrl({
        slug: input.slug,
        buyerAccessId: record.id,
        boundIp: record.boundIp || currentIp
      });
      await insertSecurityAuditLog({
        buyerAccessId: record.id,
        emailAttempted: record.buyerEmail,
        eventType: "BONUS_DOWNLOAD_ISSUED",
        severity: "INFO",
        ipAddress: currentIp,
        expectedIp: record.boundIp,
        userAgent: currentUserAgent,
        deviceHash: currentDeviceHash,
        expectedDeviceHash: record.boundDeviceHash,
        detailsJson: JSON.stringify({
          slug: input.slug,
          expiresInSeconds: signed.expiresInSeconds
        })
      });
      return signed;
    }),
    saveProgress: publicProcedure.input(
      z2.object({
        currentPhase: z2.string().max(16),
        draftAnswersJson: z2.string()
      })
    ).mutation(async ({ ctx, input }) => {
      const { record, currentIp } = await resolveBoundBuyerSession(ctx.req, ctx.res);
      if (record.accessStatus === "COMPLETED") {
        throw new TRPCError3({
          code: "FORBIDDEN",
          message: "Este diagn\xF3stico j\xE1 foi finalizado e n\xE3o pode ser alterado. Entre em contato com o suporte para reiniciar."
        });
      }
      const updated = await updateBuyerAccessById(record.id, {
        accessStatus: "IN_PROGRESS",
        currentPhase: input.currentPhase,
        draftAnswersJson: input.draftAnswersJson,
        lastAccessIp: currentIp,
        lastAccessAt: /* @__PURE__ */ new Date()
      });
      return sanitizeBuyerForClient(updated);
    }),
    completeDiagnostic: publicProcedure.input(
      z2.object({
        participantName: z2.string().min(2).max(160),
        whatsapp: z2.string().max(40).optional(),
        answers: answersSchema,
        diagnosis: diagnosisSchema
      })
    ).mutation(async ({ ctx, input }) => {
      const { record, currentIp, currentDeviceHash, currentUserAgent } = await resolveBoundBuyerSession(ctx.req, ctx.res);
      if (record.accessStatus === "COMPLETED") {
        throw new TRPCError3({
          code: "FORBIDDEN",
          message: "Diagn\xF3stico j\xE1 finalizado. Caso queira refazer, solicite o rein\xEDcio ao suporte."
        });
      }
      const pessoalAnswers = input.answers.pessoalAnswers ?? input.answers.pessoal ?? {};
      const profissionalAnswers = input.answers.profissionalAnswers ?? input.answers.profissional ?? {};
      if (Object.keys(pessoalAnswers).length < 64 || Object.keys(profissionalAnswers).length < 64) {
        throw new TRPCError3({
          code: "BAD_REQUEST",
          message: "\xC9 obrigat\xF3rio responder todas as 64 afirma\xE7\xF5es pessoais e 64 afirma\xE7\xF5es profissionais antes de finalizar."
        });
      }
      const answersStr = JSON.stringify(input.answers);
      const diagnosisStr = JSON.stringify(input.diagnosis);
      const updated = await updateBuyerAccessById(record.id, {
        buyerName: input.participantName.trim(),
        buyerPhone: input.whatsapp?.trim() || record.buyerPhone,
        accessStatus: "COMPLETED",
        currentPhase: "3",
        draftAnswersJson: answersStr,
        finalAnswersJson: answersStr,
        finalDiagnosisJson: diagnosisStr,
        completedAt: /* @__PURE__ */ new Date(),
        lastAccessIp: currentIp,
        lastAccessAt: /* @__PURE__ */ new Date(),
        ...record.termsAcceptedAt ? {} : {
          termsAcceptedVersion: CURRENT_TERMS_LGPD_VERSION,
          termsAcceptedAt: /* @__PURE__ */ new Date(),
          termsAcceptedIp: currentIp,
          termsAcceptedUserAgent: currentUserAgent
        }
      });
      const maturity = typeof input.diagnosis.maturity === "number" ? Math.round(input.diagnosis.maturity) : typeof input.diagnosis.averageScore === "number" ? Math.round(input.diagnosis.averageScore) : 50;
      await insertLead({
        buyerAccessId: record.id,
        name: input.participantName.trim(),
        company: "ID360",
        segment: "Auditoria ID360",
        role: null,
        whatsapp: input.whatsapp?.trim() || record.buyerPhone || "N\xE3o informado",
        email: record.buyerEmail,
        objective: "M\xE9todo ID360",
        challenge: input.diagnosis.focusSummary ? String(input.diagnosis.focusSummary) : null,
        maturity,
        level: input.diagnosis.level ? String(input.diagnosis.level) : "Conclu\xEDdo",
        temperature: "Quente",
        priority: "Alta",
        recommendation: "Diagn\xF3stico ID360 Completo",
        answersJson: answersStr,
        diagnosisJson: diagnosisStr
      });
      await insertSecurityAuditLog({
        buyerAccessId: record.id,
        emailAttempted: record.buyerEmail,
        eventType: "DIAGNOSTIC_COMPLETED",
        severity: "INFO",
        ipAddress: currentIp,
        expectedIp: record.boundIp,
        userAgent: currentUserAgent,
        deviceHash: currentDeviceHash,
        expectedDeviceHash: record.boundDeviceHash,
        detailsJson: JSON.stringify({ maturity })
      });
      void sendDiagnosticCompletedEmail({
        buyerAccessId: record.id,
        buyerName: updated.buyerName,
        buyerEmail: updated.buyerEmail,
        globalIndex: maturity,
        bandLabel: String(input.diagnosis.level || "Consolidado")
      });
      return sanitizeBuyerForClient(updated);
    }),
    requestReset: publicProcedure.input(z2.object({ reason: z2.string().min(5).max(1e3) })).mutation(async ({ ctx, input }) => {
      const { record, currentIp, currentDeviceHash, currentUserAgent } = await resolveBoundBuyerSession(ctx.req, ctx.res);
      const updated = await updateBuyerAccessById(record.id, {
        resetRequestedAt: /* @__PURE__ */ new Date(),
        resetRequestReason: input.reason.trim()
      });
      await insertSecurityAuditLog({
        buyerAccessId: record.id,
        emailAttempted: record.buyerEmail,
        eventType: "RESET_REQUESTED_BY_BUYER",
        severity: "INFO",
        ipAddress: currentIp,
        expectedIp: record.boundIp,
        userAgent: currentUserAgent,
        deviceHash: currentDeviceHash,
        expectedDeviceHash: record.boundDeviceHash,
        detailsJson: JSON.stringify({ reason: input.reason.trim() })
      });
      await sendResetRequestEmails({
        buyerAccessId: record.id,
        buyerName: record.buyerName,
        buyerEmail: record.buyerEmail,
        reason: input.reason.trim()
      });
      return sanitizeBuyerForClient(updated);
    }),
    logout: publicProcedure.mutation(({ ctx }) => {
      ctx.res.clearCookie(COOKIE_NAMES.buyerSession, {
        ...getSessionCookieOptions(ctx.req),
        maxAge: -1
      });
      return { success: true };
    })
  }),
  admin: router({
    overview: adminProcedure.query(() => getAdminOverviewStats()),
    listBuyers: adminProcedure.query(async () => {
      const rows = await listBuyerAccesses();
      return rows.map((r) => ({
        id: r.id,
        hotmartTransactionId: r.hotmartTransactionId,
        hotmartEvent: r.hotmartEvent,
        productName: r.productName,
        buyerName: r.buyerName,
        buyerEmail: r.buyerEmail,
        buyerPhone: r.buyerPhone,
        accessStatus: r.accessStatus,
        boundIp: r.boundIp,
        boundDeviceHash: r.boundDeviceHash,
        boundUserAgent: r.boundUserAgent,
        boundAt: r.boundAt,
        lastAccessIp: r.lastAccessIp,
        lastAccessAt: r.lastAccessAt,
        suspiciousAttempts: r.suspiciousAttempts,
        currentPhase: r.currentPhase,
        completedAt: r.completedAt,
        resetRequestedAt: r.resetRequestedAt,
        resetRequestReason: r.resetRequestReason,
        resetCount: r.resetCount,
        lastResetByAdminAt: r.lastResetByAdminAt,
        termsAcceptedVersion: r.termsAcceptedVersion,
        termsAcceptedAt: r.termsAcceptedAt,
        abandonedReminder24hSentAt: r.abandonedReminder24hSentAt,
        abandonedReminder48hSentAt: r.abandonedReminder48hSentAt,
        createdAt: r.createdAt
      }));
    }),
    createManualBuyer: adminProcedure.input(
      z2.object({
        buyerName: z2.string().min(2).max(200),
        buyerEmail: z2.string().email().max(320),
        buyerPhone: z2.string().max(64).optional(),
        transactionId: z2.string().max(128).optional(),
        customPassword: z2.string().max(64).optional(),
        sendEmails: z2.boolean().default(true)
      })
    ).mutation(async ({ ctx, input }) => {
      const customPass = input.customPassword?.trim();
      if (customPass && customPass.length < 4) {
        throw new TRPCError3({
          code: "BAD_REQUEST",
          message: "A senha personalizada deve ter pelo menos 4 caracteres."
        });
      }
      const plainPassword = customPass || generateRandomAccessPassword();
      const passwordHash = hashPassword(plainPassword);
      const customTx = input.transactionId?.trim();
      const txId = customTx || `MANUAL-${Date.now()}-${crypto3.randomBytes(3).toString("hex").toUpperCase()}`;
      const existing = customTx ? await getBuyerAccessByTransactionId(txId) : void 0;
      const buyerRecord = existing ? await updateBuyerAccessById(existing.id, {
        hotmartEvent: "MANUAL_ADMIN_RELEASE",
        buyerName: input.buyerName.trim(),
        buyerEmail: input.buyerEmail.trim().toLowerCase(),
        buyerPhone: input.buyerPhone?.trim() || existing.buyerPhone,
        passwordHash,
        passwordGeneratedAt: /* @__PURE__ */ new Date(),
        accessStatus: "ACTIVE",
        activeSessionTokenHash: null
      }) : await createBuyerAccess({
        hotmartTransactionId: txId,
        hotmartEvent: "MANUAL_ADMIN_RELEASE",
        productName: "Diagn\xF3stico ID360",
        buyerName: input.buyerName.trim(),
        buyerEmail: input.buyerEmail.trim().toLowerCase(),
        buyerPhone: input.buyerPhone?.trim() || null,
        passwordHash,
        accessStatus: "ACTIVE",
        currentPhase: "0"
      });
      await insertSecurityAuditLog({
        buyerAccessId: buyerRecord.id,
        emailAttempted: buyerRecord.buyerEmail,
        eventType: existing ? "MANUAL_ACCESS_UPDATED" : "MANUAL_ACCESS_CREATED",
        severity: "INFO",
        ipAddress: extractClientIp(ctx.req),
        userAgent: extractUserAgent(ctx.req),
        detailsJson: JSON.stringify({
          adminEmail: ctx.user.email,
          transactionId: txId,
          customPasswordUsed: Boolean(customPass)
        })
      });
      let emailStatus = "SKIPPED";
      if (input.sendEmails) {
        const [, credResult] = await Promise.all([
          sendWelcomeOnboardingEmail({
            buyerAccessId: buyerRecord.id,
            buyerName: buyerRecord.buyerName,
            buyerEmail: buyerRecord.buyerEmail,
            transactionId: txId
          }),
          sendAccessCredentialsEmail({
            buyerAccessId: buyerRecord.id,
            buyerName: buyerRecord.buyerName,
            buyerEmail: buyerRecord.buyerEmail,
            plainPassword
          })
        ]);
        emailStatus = credResult.status;
      }
      return {
        buyerAccessId: buyerRecord.id,
        buyerName: buyerRecord.buyerName,
        buyerEmail: buyerRecord.buyerEmail,
        buyerPhone: buyerRecord.buyerPhone,
        transactionId: txId,
        generatedPassword: plainPassword,
        emailStatus
      };
    }),
    createManualBuyersBatch: adminProcedure.input(
      z2.object({
        items: z2.array(
          z2.object({
            buyerName: z2.string().min(2).max(200),
            buyerEmail: z2.string().email().max(320),
            buyerPhone: z2.string().max(64).optional(),
            transactionId: z2.string().max(128).optional()
          })
        ).min(1).max(100),
        sendEmails: z2.boolean().default(true)
      })
    ).mutation(async ({ ctx, input }) => {
      const results = [];
      const adminIp = extractClientIp(ctx.req);
      const adminUa = extractUserAgent(ctx.req);
      for (const item of input.items) {
        const plainPassword = generateRandomAccessPassword();
        const passwordHash = hashPassword(plainPassword);
        const customTx = item.transactionId?.trim();
        const txId = customTx || `MANUAL-${Date.now()}-${crypto3.randomBytes(3).toString("hex").toUpperCase()}`;
        const existing = customTx ? await getBuyerAccessByTransactionId(txId) : void 0;
        const buyerRecord = existing ? await updateBuyerAccessById(existing.id, {
          hotmartEvent: "MANUAL_BATCH_RELEASE",
          buyerName: item.buyerName.trim(),
          buyerEmail: item.buyerEmail.trim().toLowerCase(),
          buyerPhone: item.buyerPhone?.trim() || existing.buyerPhone,
          passwordHash,
          passwordGeneratedAt: /* @__PURE__ */ new Date(),
          accessStatus: "ACTIVE",
          activeSessionTokenHash: null
        }) : await createBuyerAccess({
          hotmartTransactionId: txId,
          hotmartEvent: "MANUAL_BATCH_RELEASE",
          productName: "Diagn\xF3stico ID360",
          buyerName: item.buyerName.trim(),
          buyerEmail: item.buyerEmail.trim().toLowerCase(),
          buyerPhone: item.buyerPhone?.trim() || null,
          passwordHash,
          accessStatus: "ACTIVE",
          currentPhase: "0"
        });
        await insertSecurityAuditLog({
          buyerAccessId: buyerRecord.id,
          emailAttempted: buyerRecord.buyerEmail,
          eventType: "MANUAL_BATCH_ACCESS_CREATED",
          severity: "INFO",
          ipAddress: adminIp,
          userAgent: adminUa,
          detailsJson: JSON.stringify({
            adminEmail: ctx.user.email,
            transactionId: txId,
            updatedExisting: Boolean(existing)
          })
        });
        let emailStatus = "SKIPPED";
        if (input.sendEmails) {
          const [, credResult] = await Promise.all([
            sendWelcomeOnboardingEmail({
              buyerAccessId: buyerRecord.id,
              buyerName: buyerRecord.buyerName,
              buyerEmail: buyerRecord.buyerEmail,
              transactionId: txId
            }),
            sendAccessCredentialsEmail({
              buyerAccessId: buyerRecord.id,
              buyerName: buyerRecord.buyerName,
              buyerEmail: buyerRecord.buyerEmail,
              plainPassword
            })
          ]);
          emailStatus = credResult.status;
        }
        results.push({
          buyerAccessId: buyerRecord.id,
          buyerName: buyerRecord.buyerName,
          buyerEmail: buyerRecord.buyerEmail,
          buyerPhone: buyerRecord.buyerPhone,
          transactionId: txId,
          generatedPassword: plainPassword,
          emailStatus
        });
      }
      return {
        count: results.length,
        results
      };
    }),
    resetBuyerDiagnostic: adminProcedure.input(z2.object({ buyerAccessId: z2.number().int().positive() })).mutation(async ({ ctx, input }) => {
      const record = await getBuyerAccessById(input.buyerAccessId);
      if (!record) {
        throw new TRPCError3({ code: "NOT_FOUND", message: "Comprador n\xE3o encontrado." });
      }
      const updated = await updateBuyerAccessById(record.id, {
        accessStatus: "ACTIVE",
        currentPhase: "0",
        draftAnswersJson: null,
        finalAnswersJson: null,
        finalDiagnosisJson: null,
        completedAt: null,
        resetRequestedAt: null,
        resetRequestReason: null,
        resetCount: record.resetCount + 1,
        lastResetByAdminAt: /* @__PURE__ */ new Date()
      });
      await insertSecurityAuditLog({
        buyerAccessId: record.id,
        emailAttempted: record.buyerEmail,
        eventType: "DIAGNOSTIC_RESET_BY_ADMIN",
        severity: "INFO",
        ipAddress: extractClientIp(ctx.req),
        userAgent: extractUserAgent(ctx.req),
        detailsJson: JSON.stringify({
          adminEmail: ctx.user.email,
          resetCount: updated.resetCount
        })
      });
      await sendDiagnosticResetApprovedEmail({
        buyerAccessId: record.id,
        buyerName: record.buyerName,
        buyerEmail: record.buyerEmail
      });
      return { success: true, resetCount: updated.resetCount };
    }),
    unlockBuyerIpDevice: adminProcedure.input(z2.object({ buyerAccessId: z2.number().int().positive() })).mutation(async ({ ctx, input }) => {
      const record = await getBuyerAccessById(input.buyerAccessId);
      if (!record) {
        throw new TRPCError3({ code: "NOT_FOUND", message: "Comprador n\xE3o encontrado." });
      }
      await updateBuyerAccessById(record.id, {
        boundIp: null,
        boundDeviceHash: null,
        boundUserAgent: null,
        boundAt: null,
        activeSessionTokenHash: null
      });
      await insertSecurityAuditLog({
        buyerAccessId: record.id,
        emailAttempted: record.buyerEmail,
        eventType: "IP_DEVICE_UNLOCKED_BY_ADMIN",
        severity: "INFO",
        ipAddress: extractClientIp(ctx.req),
        expectedIp: record.boundIp,
        userAgent: extractUserAgent(ctx.req),
        detailsJson: JSON.stringify({
          adminEmail: ctx.user.email,
          previousBoundIp: record.boundIp
        })
      });
      return { success: true };
    }),
    regenerateBuyerPassword: adminProcedure.input(
      z2.object({
        buyerAccessId: z2.number().int().positive(),
        customPassword: z2.string().max(64).optional(),
        sendEmail: z2.boolean().default(true)
      })
    ).mutation(async ({ ctx, input }) => {
      const record = await getBuyerAccessById(input.buyerAccessId);
      if (!record) {
        throw new TRPCError3({ code: "NOT_FOUND", message: "Comprador n\xE3o encontrado." });
      }
      const customPass = input.customPassword?.trim();
      if (customPass && customPass.length < 4) {
        throw new TRPCError3({
          code: "BAD_REQUEST",
          message: "A senha personalizada deve ter pelo menos 4 caracteres."
        });
      }
      const plainPassword = customPass || generateRandomAccessPassword();
      await updateBuyerAccessById(record.id, {
        passwordHash: hashPassword(plainPassword),
        passwordGeneratedAt: /* @__PURE__ */ new Date(),
        activeSessionTokenHash: null
      });
      await insertSecurityAuditLog({
        buyerAccessId: record.id,
        emailAttempted: record.buyerEmail,
        eventType: "PASSWORD_REGENERATED_BY_ADMIN",
        severity: "INFO",
        ipAddress: extractClientIp(ctx.req),
        userAgent: extractUserAgent(ctx.req),
        detailsJson: JSON.stringify({
          adminEmail: ctx.user.email,
          sendEmail: input.sendEmail
        })
      });
      let emailStatus = "SKIPPED";
      if (input.sendEmail) {
        const credResult = await sendAccessCredentialsEmail({
          buyerAccessId: record.id,
          buyerName: record.buyerName,
          buyerEmail: record.buyerEmail,
          plainPassword,
          isRegenerated: true
        });
        emailStatus = credResult.status;
      }
      return {
        success: true,
        buyerName: record.buyerName,
        buyerEmail: record.buyerEmail,
        buyerPhone: record.buyerPhone,
        transactionId: record.hotmartTransactionId,
        generatedPassword: plainPassword,
        emailStatus
      };
    }),
    setBuyerStatus: adminProcedure.input(
      z2.object({
        buyerAccessId: z2.number().int().positive(),
        status: z2.enum(["ACTIVE", "BLOCKED"])
      })
    ).mutation(async ({ ctx, input }) => {
      const record = await getBuyerAccessById(input.buyerAccessId);
      if (!record) {
        throw new TRPCError3({ code: "NOT_FOUND", message: "Comprador n\xE3o encontrado." });
      }
      await updateBuyerAccessById(record.id, {
        accessStatus: input.status,
        ...input.status === "BLOCKED" ? { activeSessionTokenHash: null } : {}
      });
      await insertSecurityAuditLog({
        buyerAccessId: record.id,
        emailAttempted: record.buyerEmail,
        eventType: "ACCESS_STATUS_CHANGED",
        severity: input.status === "BLOCKED" ? "WARN" : "INFO",
        ipAddress: extractClientIp(ctx.req),
        userAgent: extractUserAgent(ctx.req),
        detailsJson: JSON.stringify({
          adminEmail: ctx.user.email,
          newStatus: input.status
        })
      });
      return { success: true };
    }),
    listSecurityLogs: adminProcedure.query(() => listSecurityAuditLogs()),
    listEmailLogs: adminProcedure.query(() => listEmailLogs()),
    listBonusBooks: adminProcedure.query(async () => {
      const uploaded = await listBonusAssetsMetadata();
      const map = new Map(uploaded.map((u) => [u.slug, u]));
      return BONUS_BOOK_CATALOG.map((item) => {
        const asset = map.get(item.slug);
        return {
          ...item,
          available: Boolean(asset),
          fileName: asset?.fileName ?? null,
          sizeBytes: asset?.sizeBytes ?? null,
          storageProvider: asset?.storageProvider ?? null,
          updatedAt: asset?.updatedAt ?? null
        };
      });
    }),
    uploadBonusBook: adminProcedure.input(
      z2.object({
        slug: z2.enum(["curando-almas-feridas", "escada-invisivel"]),
        fileName: z2.string().min(3).max(200),
        base64Data: z2.string().min(20)
      })
    ).mutation(async ({ ctx, input }) => {
      const cleanBase64 = input.base64Data.replace(
        /^data:application\/pdf;base64,/,
        ""
      );
      const pdfBuffer = Buffer.from(cleanBase64, "base64");
      if (pdfBuffer.length < 5 || pdfBuffer.subarray(0, 5).toString("utf8") !== "%PDF-") {
        throw new TRPCError3({
          code: "BAD_REQUEST",
          message: "O arquivo enviado n\xE3o \xE9 um PDF v\xE1lido (%PDF-)."
        });
      }
      if (pdfBuffer.length > 25 * 1024 * 1024) {
        throw new TRPCError3({
          code: "BAD_REQUEST",
          message: "Tamanho m\xE1ximo permitido por livro PDF \xE9 de 25 MB."
        });
      }
      const saved = await storeBonusPdf({
        slug: input.slug,
        fileName: input.fileName,
        pdfBuffer
      });
      await insertSecurityAuditLog({
        buyerAccessId: null,
        emailAttempted: ctx.user.email || "admin",
        eventType: "BONUS_PDF_UPLOADED",
        severity: "INFO",
        ipAddress: extractClientIp(ctx.req),
        userAgent: extractUserAgent(ctx.req),
        detailsJson: JSON.stringify({
          slug: input.slug,
          fileName: saved.fileName,
          sizeBytes: saved.sizeBytes,
          provider: saved.storageProvider
        })
      });
      return saved;
    }),
    runAbandonedRecovery: adminProcedure.mutation(async ({ ctx }) => {
      const result = await processAbandonedDiagnosticReminders();
      await insertSecurityAuditLog({
        buyerAccessId: null,
        emailAttempted: ctx.user.email || "admin",
        eventType: "ABANDONED_RECOVERY_MANUAL_RUN",
        severity: "INFO",
        ipAddress: extractClientIp(ctx.req),
        userAgent: extractUserAgent(ctx.req),
        detailsJson: JSON.stringify(result)
      });
      return result;
    }),
    sendTestEmail: adminProcedure.input(z2.object({ toEmail: z2.string().email() })).mutation(({ input }) => sendAdminTestEmail(input.toEmail))
  }),
  leads: router({
    create: adminProcedure.input(z2.object({ answers: answersSchema, diagnosis: diagnosisSchema })).mutation(async ({ input }) => {
      const { answers, diagnosis } = input;
      const name = String(answers.name || answers.participant || "Participante");
      const company = String(answers.company || "ID360");
      const whatsapp = String(answers.whatsapp || "N\xE3o informado");
      const email = answers.email ? String(answers.email) : null;
      const segment = answers.segment ? String(answers.segment) : "Desenvolvimento 360";
      const role = answers.role ? String(answers.role) : null;
      const objective = Array.isArray(answers.objective) ? answers.objective.join(", ") : answers.objective ? String(answers.objective) : "M\xE9todo ID360";
      const challenge = Array.isArray(answers.challenge) ? answers.challenge.join(", ") : answers.challenge ? String(answers.challenge) : diagnosis.focusSummary ? String(diagnosis.focusSummary) : null;
      const maturity = typeof diagnosis.maturity === "number" ? Math.round(diagnosis.maturity) : typeof diagnosis.averageScore === "number" ? Math.round(diagnosis.averageScore) : 50;
      const level = diagnosis.level ? String(diagnosis.level) : "Conclu\xEDdo";
      const temperature = diagnosis.temperature ? String(diagnosis.temperature) : "Morno";
      const priority = diagnosis.priority ? String(diagnosis.priority) : "M\xE9dia";
      const recommendation = diagnosis.segment ? String(diagnosis.segment) : diagnosis.recommendation ? String(diagnosis.recommendation) : "Autoconhecimento e Lideran\xE7a";
      const created = await insertLead({
        name,
        company,
        segment,
        role,
        whatsapp,
        email,
        objective,
        challenge,
        maturity,
        level,
        temperature,
        priority,
        recommendation,
        answersJson: JSON.stringify(answers),
        diagnosisJson: JSON.stringify(diagnosis)
      });
      return { ...created, saved: true };
    }),
    list: adminProcedure.query(() => listLeads())
  })
});

// server/_core/context.ts
async function createContext(opts) {
  let user = null;
  try {
    user = await sdk.authenticateRequest(opts.req);
  } catch {
    user = null;
  }
  return {
    req: opts.req,
    res: opts.res,
    user
  };
}

// server/_core/oauth.ts
init_db();
init_env();
function resolveNeonAuthOrigin(req) {
  const reqOrigin = typeof req.headers.origin === "string" ? req.headers.origin : "";
  if (reqOrigin && (ALLOWED_CORS_ORIGINS.includes(reqOrigin) || reqOrigin.startsWith("http://localhost:") || reqOrigin.startsWith("http://127.0.0.1:"))) {
    return reqOrigin;
  }
  return ENV.primaryDomain;
}
async function callNeonAuthEndpoint(path2, payload, req) {
  if (!ENV.neonAuthBaseUrl) {
    throw new Error("NEON_AUTH_BASE_URL is not configured");
  }
  const baseUrl = ENV.neonAuthBaseUrl.replace(/\/$/, "");
  const origin = resolveNeonAuthOrigin(req);
  const response = await fetch(`${baseUrl}${path2}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Origin: origin
    },
    body: JSON.stringify(payload)
  });
  const data = await response.json().catch(() => ({}));
  return { ok: response.ok, status: response.status, data };
}
function registerOAuthRoutes(app2) {
  app2.get("/api/auth/admin-status", async (_req, res) => {
    if (!ENV.databaseUrl) {
      res.status(200).json({
        hasAdmin: false,
        databaseConfigured: false,
        neonAuthConfigured: Boolean(ENV.neonAuthBaseUrl),
        configError: "Vari\xE1vel DATABASE_URL ausente nas Environment Variables do servidor (Vercel)."
      });
      return;
    }
    try {
      const adminCount = await countAdminUsers();
      res.status(200).json({
        hasAdmin: adminCount > 0,
        databaseConfigured: true,
        neonAuthConfigured: Boolean(ENV.neonAuthBaseUrl)
      });
    } catch (error) {
      console.error("[AdminAuth] Failed to check admin status:", error);
      res.status(200).json({
        hasAdmin: false,
        databaseConfigured: true,
        neonAuthConfigured: Boolean(ENV.neonAuthBaseUrl),
        configError: "N\xE3o foi poss\xEDvel consultar o banco Neon. Verifique DATABASE_URL e a conex\xE3o."
      });
    }
  });
  app2.post("/api/auth/admin-login", async (req, res) => {
    try {
      const email = String(req.body?.email || "").trim().toLowerCase();
      const password = String(req.body?.password || "");
      if (!email || !password) {
        res.status(400).json({ error: "E-mail e senha s\xE3o obrigat\xF3rios." });
        return;
      }
      const result = await callNeonAuthEndpoint(
        "/sign-in/email",
        { email, password },
        req
      );
      if (!result.ok) {
        const message = typeof result.data?.message === "string" ? result.data.message : "Credenciais inv\xE1lidas no Neon Auth.";
        res.status(401).json({ error: message });
        return;
      }
      const neonUser = result.data?.user || await getNeonAuthUserByEmail(email);
      const neonUserId = String(neonUser?.id || "");
      if (!neonUserId) {
        res.status(401).json({ error: "Usu\xE1rio n\xE3o encontrado no Neon Auth." });
        return;
      }
      const syncedUser = await sdk.resolveAndSyncNeonAdminUser({
        neonAuthUserId: neonUserId,
        email,
        name: typeof neonUser?.name === "string" ? neonUser.name : void 0,
        allowFirstAdminBootstrap: true
      });
      if (syncedUser.role !== "admin") {
        res.status(403).json({
          error: "Conta autenticada, mas sem permiss\xE3o de administrador para o Painel Interno."
        });
        return;
      }
      const sessionToken = await sdk.createSessionToken(syncedUser.openId, {
        neonAuthUserId: syncedUser.neonAuthUserId ?? void 0,
        email: syncedUser.email ?? email,
        name: syncedUser.name ?? "Administrador",
        role: "admin",
        expiresInMs: ONE_YEAR_MS
      });
      const cookieOptions = getSessionCookieOptions(req);
      res.cookie(COOKIE_NAMES.adminSession, sessionToken, {
        ...cookieOptions,
        maxAge: ONE_YEAR_MS
      });
      res.json({
        ok: true,
        user: {
          id: syncedUser.id,
          name: syncedUser.name,
          email: syncedUser.email,
          role: syncedUser.role
        }
      });
    } catch (error) {
      console.error("[AdminAuth] Login failed:", error);
      res.status(500).json({ error: "Falha ao autenticar administrador." });
    }
  });
  app2.post("/api/auth/admin-bootstrap", async (req, res) => {
    try {
      const adminCount = await countAdminUsers();
      const email = String(req.body?.email || "").trim().toLowerCase();
      const password = String(req.body?.password || "");
      const name = String(req.body?.name || "Administrador ID360").trim();
      const isOwnerEmail = ENV.adminOwnerEmails.includes(email);
      if (adminCount > 0 && !isOwnerEmail) {
        res.status(403).json({
          error: "O cadastro inicial de administrador j\xE1 foi conclu\xEDdo. Utilize o login."
        });
        return;
      }
      if (!email || password.length < 8) {
        res.status(400).json({
          error: "Informe um e-mail v\xE1lido e uma senha com pelo menos 8 caracteres."
        });
        return;
      }
      let signUpOrIn = await callNeonAuthEndpoint(
        "/sign-up/email",
        { email, password, name },
        req
      );
      if (!signUpOrIn.ok) {
        signUpOrIn = await callNeonAuthEndpoint(
          "/sign-in/email",
          { email, password },
          req
        );
      }
      if (!signUpOrIn.ok) {
        const msg = typeof signUpOrIn.data?.message === "string" ? signUpOrIn.data.message : "N\xE3o foi poss\xEDvel registrar no Neon Auth.";
        res.status(400).json({ error: msg });
        return;
      }
      const neonUser = signUpOrIn.data?.user || await getNeonAuthUserByEmail(email);
      const neonUserId = String(neonUser?.id || "");
      if (!neonUserId) {
        res.status(500).json({ error: "Neon Auth n\xE3o retornou o ID do usu\xE1rio." });
        return;
      }
      const syncedUser = await sdk.resolveAndSyncNeonAdminUser({
        neonAuthUserId: neonUserId,
        email,
        name,
        allowFirstAdminBootstrap: true
      });
      if (syncedUser.role !== "admin") {
        res.status(403).json({ error: "Permiss\xE3o administrativa negada." });
        return;
      }
      const sessionToken = await sdk.createSessionToken(syncedUser.openId, {
        neonAuthUserId: syncedUser.neonAuthUserId ?? void 0,
        email: syncedUser.email ?? email,
        name: syncedUser.name ?? name,
        role: "admin",
        expiresInMs: ONE_YEAR_MS
      });
      const cookieOptions = getSessionCookieOptions(req);
      res.cookie(COOKIE_NAMES.adminSession, sessionToken, {
        ...cookieOptions,
        maxAge: ONE_YEAR_MS
      });
      res.json({
        ok: true,
        user: {
          id: syncedUser.id,
          name: syncedUser.name,
          email: syncedUser.email,
          role: syncedUser.role
        }
      });
    } catch (error) {
      console.error("[AdminAuth] Bootstrap failed:", error);
      res.status(500).json({ error: "Falha ao configurar administrador." });
    }
  });
  app2.post("/api/auth/admin-logout", (req, res) => {
    const cookieOptions = getSessionCookieOptions(req);
    res.clearCookie(COOKIE_NAMES.adminSession, { ...cookieOptions, maxAge: -1 });
    res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
    res.json({ ok: true });
  });
}

// server/_core/storageProxy.ts
init_env();
function registerStorageProxy(app2) {
  app2.get("/manus-storage/*", async (req, res) => {
    const key = req.params[0];
    if (!key) {
      res.status(400).send("Missing storage key");
      return;
    }
    if (!ENV.forgeApiUrl || !ENV.forgeApiKey) {
      res.status(500).send("Storage proxy not configured");
      return;
    }
    try {
      const forgeUrl = new URL(
        "v1/storage/presign/get",
        ENV.forgeApiUrl.replace(/\/+$/, "") + "/"
      );
      forgeUrl.searchParams.set("path", key);
      const forgeResp = await fetch(forgeUrl, {
        headers: { Authorization: `Bearer ${ENV.forgeApiKey}` }
      });
      if (!forgeResp.ok) {
        const body = await forgeResp.text().catch(() => "");
        console.error(`[StorageProxy] forge error: ${forgeResp.status} ${body}`);
        res.status(502).send("Storage backend error");
        return;
      }
      const { url } = await forgeResp.json();
      if (!url) {
        res.status(502).send("Empty signed URL from backend");
        return;
      }
      res.set("Cache-Control", "no-store");
      res.redirect(307, url);
    } catch (err) {
      console.error("[StorageProxy] failed:", err);
      res.status(502).send("Storage proxy error");
    }
  });
}

// server/_core/index.ts
import { createExpressMiddleware } from "@trpc/server/adapters/express";
dotenv2.config({ path: ".env.local" });
dotenv2.config();
function serveProductionStatic(app2) {
  const currentDir = path.dirname(fileURLToPath(import.meta.url));
  const distPath = process.env.NODE_ENV === "development" ? path.resolve(currentDir, "../..", "dist", "public") : path.resolve(currentDir, "public");
  if (!fs.existsSync(distPath)) {
    console.warn(
      `[Static] Build directory not found at ${distPath}; run npm run build first`
    );
  }
  app2.use(express.static(distPath));
  app2.use("*", (_req, res) => {
    res.sendFile(path.resolve(distPath, "index.html"));
  });
}
function createApp() {
  const app2 = express();
  app2.set("trust proxy", true);
  app2.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin && (ALLOWED_CORS_ORIGINS.includes(origin) || origin.startsWith("http://localhost:") || origin.startsWith("http://127.0.0.1:") || origin.endsWith(".vercel.app"))) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Access-Control-Allow-Credentials", "true");
      res.setHeader(
        "Access-Control-Allow-Headers",
        "Content-Type, Authorization, x-id360-device, x-hotmart-hottok"
      );
      res.setHeader(
        "Access-Control-Allow-Methods",
        "GET,POST,PUT,PATCH,DELETE,OPTIONS"
      );
    }
    if (req.method === "OPTIONS") {
      res.status(204).end();
      return;
    }
    next();
  });
  app2.use(express.json({ limit: "50mb" }));
  app2.use(express.urlencoded({ limit: "50mb", extended: true }));
  registerStorageProxy(app2);
  registerOAuthRoutes(app2);
  registerHotmartWebhookRoute(app2);
  registerBonusDownloadRoute(app2);
  registerAbandonedCronRoute(app2);
  app2.use(
    "/api/trpc",
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    createTrpcExpressMiddleware()
  );
  return app2;
}
function createTrpcExpressMiddleware() {
  return createExpressMiddleware({
    router: appRouter,
    createContext
  });
}
function isPortAvailable(port) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}
async function findAvailablePort(startPort = 3e3) {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) return port;
  }
  throw new Error(`No available port found starting from ${startPort}`);
}
async function startServer() {
  const app2 = createApp();
  const server = createServer(app2);
  if (process.env.NODE_ENV === "development" && !process.env.VERCEL) {
    const viteDevModule = "./vite";
    const { setupVite } = await import(
      /* @vite-ignore */
      viteDevModule
    );
    await setupVite(app2, server);
  } else {
    serveProductionStatic(app2);
  }
  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);
  if (port !== preferredPort) {
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  }
  server.listen(
    port,
    () => console.log(`Server running on http://localhost:${port}/`)
  );
}
if (!process.env.VERCEL) {
  startServer().catch(console.error);
}

// server/vercelEntry.ts
var app = createApp();
function handler(req, res) {
  return app(req, res);
}
export {
  handler as default
};

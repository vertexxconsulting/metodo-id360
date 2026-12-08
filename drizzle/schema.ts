import {
  integer,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

export const roleEnum = pgEnum("role", ["user", "admin"]);

export const accessStatusEnum = pgEnum("access_status", [
  "ACTIVE",
  "IN_PROGRESS",
  "COMPLETED",
  "BLOCKED",
  "REFUNDED",
]);

/** Core user table backing Neon Managed Better Auth & Admin RBAC. */
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  neonAuthUserId: varchar("neonAuthUserId", { length: 64 }).unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: roleEnum("role").default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

/** One-row configuration controlled by an authenticated administrator. */
export const appSettings = pgTable("appSettings", {
  id: serial("id").primaryKey(),
  whatsappNumber: varchar("whatsappNumber", { length: 32 }).notNull().default(""),
  supportEmail: varchar("supportEmail", { length: 320 })
    .notNull()
    .default("suporte@patrickteixeira.com"),
  purchaseSenderEmail: varchar("purchaseSenderEmail", { length: 320 })
    .notNull()
    .default("Comercial ID360 <comercial@patrickteixeira.com>"),
  welcomeSenderEmail: varchar("welcomeSenderEmail", { length: 320 })
    .notNull()
    .default("Método ID360 <boasvindas@patrickteixeira.com>"),
  accessSenderEmail: varchar("accessSenderEmail", { length: 320 })
    .notNull()
    .default("Acesso ID360 <acesso@patrickteixeira.com>"),
  supportSenderEmail: varchar("supportSenderEmail", { length: 320 })
    .notNull()
    .default("Suporte ID360 <suporte@patrickteixeira.com>"),
  securitySenderEmail: varchar("securitySenderEmail", { length: 320 })
    .notNull()
    .default("Segurança ID360 <seguranca@patrickteixeira.com>"),
  hotmartCheckoutUrl: text("hotmartCheckoutUrl")
    .notNull()
    .default("https://pay.hotmart.com/P108819690P"),
  primaryDomain: varchar("primaryDomain", { length: 255 })
    .notNull()
    .default("https://id360.patrickteixeira.com"),
  rootDomain: varchar("rootDomain", { length: 255 })
    .notNull()
    .default("https://patrickteixeira.com"),
  upsellEnabled: integer("upsellEnabled").default(1).notNull(),
  upsellTitle: varchar("upsellTitle", { length: 240 })
    .notNull()
    .default("Mentoria & Devolutiva Executiva Individual com Patrick Teixeira"),
  upsellDescription: text("upsellDescription")
    .notNull()
    .default(
      "Transforme o seu diagnóstico em execução acompanhada: destrave seus pontos de atrito pessoal e escale sua liderança nos próximos 90 dias."
    ),
  upsellButtonText: varchar("upsellButtonText", { length: 120 })
    .notNull()
    .default("APLICAR PARA DEVOLUTIVA INDIVIDUAL"),
  upsellUrl: text("upsellUrl").notNull().default(""),
  metaPixelId: varchar("metaPixelId", { length: 64 }).notNull().default(""),
  metaCapiToken: text("metaCapiToken").notNull().default(""),
  gtmId: varchar("gtmId", { length: 64 }).notNull().default(""),
  heroVideoUrl: text("heroVideoUrl").notNull().default(""),
  offerDeadlineText: varchar("offerDeadlineText", { length: 240 })
    .notNull()
    .default(""),
  hotmartHottok: text("hotmartHottok").notNull().default(""),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

/** Hotmart & Manual Buyer Licenses with Single-IP, Single-Device, LGPD & Completion enforcement. */
export const buyerAccesses = pgTable("buyerAccesses", {
  id: serial("id").primaryKey(),
  hotmartTransactionId: varchar("hotmartTransactionId", { length: 128 })
    .notNull()
    .unique(),
  hotmartSubscriberCode: varchar("hotmartSubscriberCode", { length: 128 }),
  hotmartEvent: varchar("hotmartEvent", { length: 64 }).notNull(),
  productName: varchar("productName", { length: 200 })
    .notNull()
    .default("Diagnóstico ID360"),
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
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

/** Private Bonus E-book Vault (S3 / Neon Object Storage or Private Postgres Vault with 5-min signed links). */
export const bonusAssets = pgTable("bonusAssets", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 64 }).notNull().unique(),
  title: varchar("title", { length: 200 }).notNull(),
  fileName: varchar("fileName", { length: 240 }).notNull(),
  mimeType: varchar("mimeType", { length: 100 })
    .notNull()
    .default("application/pdf"),
  sizeBytes: integer("sizeBytes").notNull(),
  storageProvider: varchar("storageProvider", { length: 32 })
    .notNull()
    .default("postgres"),
  s3Key: varchar("s3Key", { length: 500 }),
  contentBase64: text("contentBase64"),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

/** Immutable security audit trail for logins, IP/device mismatches, resets, downloads, and webhooks. */
export const securityAuditLogs = pgTable("securityAuditLogs", {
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
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

/** Delivery log for separated Resend transactional emails. */
export const emailLogs = pgTable("emailLogs", {
  id: serial("id").primaryKey(),
  buyerAccessId: integer("buyerAccessId"),
  recipientEmail: varchar("recipientEmail", { length: 320 }).notNull(),
  senderEmail: varchar("senderEmail", { length: 320 }).notNull(),
  templateType: varchar("templateType", { length: 64 }).notNull(),
  subject: varchar("subject", { length: 300 }).notNull(),
  resendMessageId: varchar("resendMessageId", { length: 128 }),
  status: varchar("status", { length: 32 }).notNull(),
  errorMessage: text("errorMessage"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

/** Immutable lead/diagnosis snapshot linked optionally to a buyerAccessId. */
export const leads = pgTable("leads", {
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
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type AppSettings = typeof appSettings.$inferSelect;
export type BuyerAccess = typeof buyerAccesses.$inferSelect;
export type InsertBuyerAccess = typeof buyerAccesses.$inferInsert;
export type BonusAsset = typeof bonusAssets.$inferSelect;
export type SecurityAuditLog = typeof securityAuditLogs.$inferSelect;
export type InsertSecurityAuditLog = typeof securityAuditLogs.$inferInsert;
export type EmailLog = typeof emailLogs.$inferSelect;
export type InsertEmailLog = typeof emailLogs.$inferInsert;
export type Lead = typeof leads.$inferSelect;
export type InsertLead = typeof leads.$inferInsert;

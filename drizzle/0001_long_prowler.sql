CREATE TYPE "public"."access_status" AS ENUM('ACTIVE', 'IN_PROGRESS', 'COMPLETED', 'BLOCKED', 'REFUNDED');--> statement-breakpoint
CREATE TABLE "buyerAccesses" (
	"id" serial PRIMARY KEY NOT NULL,
	"hotmartTransactionId" varchar(128) NOT NULL,
	"hotmartSubscriberCode" varchar(128),
	"hotmartEvent" varchar(64) NOT NULL,
	"productName" varchar(200) DEFAULT 'Diagnóstico ID360' NOT NULL,
	"buyerName" varchar(200) NOT NULL,
	"buyerEmail" varchar(320) NOT NULL,
	"buyerPhone" varchar(64),
	"buyerDocument" varchar(64),
	"passwordHash" text NOT NULL,
	"passwordGeneratedAt" timestamp DEFAULT now() NOT NULL,
	"accessStatus" "access_status" DEFAULT 'ACTIVE' NOT NULL,
	"boundIp" varchar(64),
	"boundDeviceHash" varchar(128),
	"boundUserAgent" text,
	"boundAt" timestamp,
	"activeSessionTokenHash" varchar(128),
	"lastAccessIp" varchar(64),
	"lastAccessAt" timestamp,
	"suspiciousAttempts" integer DEFAULT 0 NOT NULL,
	"currentPhase" varchar(16) DEFAULT '0' NOT NULL,
	"draftAnswersJson" text,
	"finalAnswersJson" text,
	"finalDiagnosisJson" text,
	"completedAt" timestamp,
	"resetRequestedAt" timestamp,
	"resetRequestReason" text,
	"resetCount" integer DEFAULT 0 NOT NULL,
	"lastResetByAdminAt" timestamp,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "buyerAccesses_hotmartTransactionId_unique" UNIQUE("hotmartTransactionId")
);
--> statement-breakpoint
CREATE TABLE "emailLogs" (
	"id" serial PRIMARY KEY NOT NULL,
	"buyerAccessId" integer,
	"recipientEmail" varchar(320) NOT NULL,
	"senderEmail" varchar(320) NOT NULL,
	"templateType" varchar(64) NOT NULL,
	"subject" varchar(300) NOT NULL,
	"resendMessageId" varchar(128),
	"status" varchar(32) NOT NULL,
	"errorMessage" text,
	"createdAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "securityAuditLogs" (
	"id" serial PRIMARY KEY NOT NULL,
	"buyerAccessId" integer,
	"emailAttempted" varchar(320) NOT NULL,
	"eventType" varchar(64) NOT NULL,
	"severity" varchar(16) NOT NULL,
	"ipAddress" varchar(64) NOT NULL,
	"expectedIp" varchar(64),
	"userAgent" text,
	"deviceHash" varchar(128),
	"expectedDeviceHash" varchar(128),
	"detailsJson" text,
	"createdAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "appSettings" ADD COLUMN "supportEmail" varchar(320) DEFAULT 'suporte@patrickteixeira.com' NOT NULL;--> statement-breakpoint
ALTER TABLE "appSettings" ADD COLUMN "welcomeSenderEmail" varchar(320) DEFAULT 'Método ID360 <boasvindas@patrickteixeira.com>' NOT NULL;--> statement-breakpoint
ALTER TABLE "appSettings" ADD COLUMN "accessSenderEmail" varchar(320) DEFAULT 'Acesso ID360 <acesso@patrickteixeira.com>' NOT NULL;--> statement-breakpoint
ALTER TABLE "appSettings" ADD COLUMN "supportSenderEmail" varchar(320) DEFAULT 'Suporte ID360 <suporte@patrickteixeira.com>' NOT NULL;--> statement-breakpoint
ALTER TABLE "appSettings" ADD COLUMN "securitySenderEmail" varchar(320) DEFAULT 'Segurança ID360 <seguranca@patrickteixeira.com>' NOT NULL;--> statement-breakpoint
ALTER TABLE "appSettings" ADD COLUMN "hotmartCheckoutUrl" text DEFAULT 'https://pay.hotmart.com/P108819690P' NOT NULL;--> statement-breakpoint
ALTER TABLE "appSettings" ADD COLUMN "primaryDomain" varchar(255) DEFAULT 'https://id360.patrickteixeira.com' NOT NULL;--> statement-breakpoint
ALTER TABLE "appSettings" ADD COLUMN "rootDomain" varchar(255) DEFAULT 'https://patrickteixeira.com' NOT NULL;--> statement-breakpoint
ALTER TABLE "leads" ADD COLUMN "buyerAccessId" integer;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "neonAuthUserId" varchar(64);--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_neonAuthUserId_unique" UNIQUE("neonAuthUserId");
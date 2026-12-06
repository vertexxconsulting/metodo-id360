CREATE TABLE "bonusAssets" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" varchar(64) NOT NULL,
	"title" varchar(200) NOT NULL,
	"fileName" varchar(240) NOT NULL,
	"mimeType" varchar(100) DEFAULT 'application/pdf' NOT NULL,
	"sizeBytes" integer NOT NULL,
	"storageProvider" varchar(32) DEFAULT 'postgres' NOT NULL,
	"s3Key" varchar(500),
	"contentBase64" text,
	"updatedAt" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "bonusAssets_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
ALTER TABLE "appSettings" ADD COLUMN "purchaseSenderEmail" varchar(320) DEFAULT 'Comercial ID360 <comercial@patrickteixeira.com>' NOT NULL;--> statement-breakpoint
ALTER TABLE "appSettings" ADD COLUMN "upsellEnabled" integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE "appSettings" ADD COLUMN "upsellTitle" varchar(240) DEFAULT 'Mentoria & Devolutiva Executiva Individual com Patrick Teixeira' NOT NULL;--> statement-breakpoint
ALTER TABLE "appSettings" ADD COLUMN "upsellDescription" text DEFAULT 'Transforme o seu diagnóstico em execução acompanhada: destrave seus pontos de atrito pessoal e escale sua liderança nos próximos 90 dias.' NOT NULL;--> statement-breakpoint
ALTER TABLE "appSettings" ADD COLUMN "upsellButtonText" varchar(120) DEFAULT 'APLICAR PARA DEVOLUTIVA INDIVIDUAL' NOT NULL;--> statement-breakpoint
ALTER TABLE "appSettings" ADD COLUMN "upsellUrl" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "appSettings" ADD COLUMN "metaPixelId" varchar(64) DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "appSettings" ADD COLUMN "metaCapiToken" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "appSettings" ADD COLUMN "gtmId" varchar(64) DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "buyerAccesses" ADD COLUMN "termsAcceptedVersion" varchar(32);--> statement-breakpoint
ALTER TABLE "buyerAccesses" ADD COLUMN "termsAcceptedAt" timestamp;--> statement-breakpoint
ALTER TABLE "buyerAccesses" ADD COLUMN "termsAcceptedIp" varchar(64);--> statement-breakpoint
ALTER TABLE "buyerAccesses" ADD COLUMN "termsAcceptedUserAgent" text;--> statement-breakpoint
ALTER TABLE "buyerAccesses" ADD COLUMN "abandonedReminder24hSentAt" timestamp;--> statement-breakpoint
ALTER TABLE "buyerAccesses" ADD COLUMN "abandonedReminder48hSentAt" timestamp;
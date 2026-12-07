import dotenv from "dotenv";

// Load .env.local first (populated by `neon deploy`), then .env as fallback.
dotenv.config({ path: ".env.local" });
dotenv.config();

const DEFAULT_ADMIN_OWNERS = [
  "cassia.andinho@gmail.com",
  "contato@patrickteixeira.com",
  "admin@patrickteixeira.com",
];

function parseList(raw: string | undefined, fallback: string[]): string[] {
  if (!raw || !raw.trim()) return fallback;
  return raw
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

export const ENV = {
  appId: process.env.VITE_APP_ID ?? "metodo-id360",
  cookieSecret:
    process.env.JWT_SECRET ??
    process.env.NEON_AUTH_COOKIE_SECRET ??
    "id360-dev-fallback-secret-change-in-production",
  cronSecret: process.env.CRON_SECRET ?? "",
  databaseUrl: process.env.DATABASE_URL ?? process.env.POSTGRES_URL ?? "",
  databaseUrlUnpooled:
    process.env.DATABASE_URL_UNPOOLED ??
    process.env.DATABASE_URL ??
    process.env.POSTGRES_URL ??
    "",
  neonAuthBaseUrl:
    process.env.NEON_AUTH_BASE_URL ??
    "https://ep-frosty-tooth-b64pu0j7.neonauth.c-2.sa-east-1.aws.neon.tech/neondb/auth",
  neonAuthJwksUrl:
    process.env.NEON_AUTH_JWKS_URL ??
    "https://ep-frosty-tooth-b64pu0j7.neonauth.c-2.sa-east-1.aws.neon.tech/neondb/auth/.well-known/jwks.json",
  adminOwnerEmails: parseList(process.env.ADMIN_OWNER_EMAILS, DEFAULT_ADMIN_OWNERS),
  primaryDomain:
    process.env.VITE_PRIMARY_DOMAIN ?? "https://id360.patrickteixeira.com",
  rootDomain: process.env.VITE_ROOT_DOMAIN ?? "https://patrickteixeira.com",
  adminSubdomain:
    process.env.VITE_SUBDOMAIN_ADMIN ?? "https://metodo.patrickteixeira.com",
  hotmartCheckoutUrl:
    process.env.HOTMART_CHECKOUT_URL ?? "https://pay.hotmart.com/P108819690P",
  hotmartHottok: process.env.HOTMART_HOTTOK ?? "",
  resendApiKey: process.env.RESEND_API_KEY ?? "",
  supportEmail: process.env.SUPPORT_EMAIL ?? "suporte@patrickteixeira.com",
  resendFromPurchase:
    process.env.RESEND_FROM_PURCHASE ??
    "Comercial ID360 <comercial@patrickteixeira.com>",
  resendFromWelcome:
    process.env.RESEND_FROM_WELCOME ??
    "Método ID360 <boasvindas@patrickteixeira.com>",
  resendFromAccess:
    process.env.RESEND_FROM_ACCESS ??
    "Acesso ID360 <acesso@patrickteixeira.com>",
  resendFromSupport:
    process.env.RESEND_FROM_SUPPORT ??
    "Suporte ID360 <suporte@patrickteixeira.com>",
  resendFromSecurity:
    process.env.RESEND_FROM_SECURITY ??
    "Segurança ID360 <seguranca@patrickteixeira.com>",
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
  forgeApiKey: process.env.BUILT_IN_FORGE_API_KEY ?? "",
};

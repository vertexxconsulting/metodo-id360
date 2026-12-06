export const PLATFORM_DOMAINS = {
  root: "https://patrickteixeira.com",
  www: "https://www.patrickteixeira.com",
  id360: "https://id360.patrickteixeira.com",
  metodo: "https://metodo.patrickteixeira.com",
  acesso: "https://acesso.patrickteixeira.com",
} as const;

export const ALLOWED_CORS_ORIGINS = [
  PLATFORM_DOMAINS.root,
  PLATFORM_DOMAINS.www,
  PLATFORM_DOMAINS.id360,
  PLATFORM_DOMAINS.metodo,
  PLATFORM_DOMAINS.acesso,
] as const;

export const DEFAULT_HOTMART_CHECKOUT_URL = "https://pay.hotmart.com/P108819690P";

export const DEFAULT_EMAIL_SENDERS = {
  supportEmail: "suporte@patrickteixeira.com",
  welcomeSender: "Método ID360 <boasvindas@patrickteixeira.com>",
  accessSender: "Acesso ID360 <acesso@patrickteixeira.com>",
  supportSender: "Suporte ID360 <suporte@patrickteixeira.com>",
  securitySender: "Segurança ID360 <seguranca@patrickteixeira.com>",
} as const;

export const COOKIE_NAMES = {
  adminSession: "id360_admin_session",
  buyerSession: "id360_buyer_session",
} as const;

export function getCookieDomainForHost(hostname: string | undefined): string | undefined {
  if (!hostname) return undefined;
  const cleanHost = hostname.split(":")[0]?.toLowerCase() ?? "";
  if (cleanHost === "patrickteixeira.com" || cleanHost.endsWith(".patrickteixeira.com")) {
    return ".patrickteixeira.com";
  }
  return undefined;
}

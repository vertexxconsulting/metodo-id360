import crypto from "node:crypto";
import type { CookieOptions, Request } from "express";
import { jwtVerify, SignJWT } from "jose";
import { getCookieDomainForHost } from "../shared/domains";
import { ENV } from "./_core/env";

const PASSWORD_CHARSET_UPPER = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const PASSWORD_CHARSET_LOWER = "abcdefghijkmnopqrstuvwxyz";
const PASSWORD_CHARSET_DIGITS = "23456789";
const PASSWORD_CHARSET_SYMBOLS = "@#$%!";

export function generateRandomAccessPassword(): string {
  const pick = (pool: string) => pool[crypto.randomInt(0, pool.length)]!;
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
    pick(PASSWORD_CHARSET_UPPER + PASSWORD_CHARSET_LOWER + PASSWORD_CHARSET_DIGITS),
  ];

  // Fisher-Yates shuffle with crypto.randomInt
  for (let i = chars.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    const tmp = chars[i]!;
    chars[i] = chars[j]!;
    chars[j] = tmp;
  }

  return `ID360-${chars.join("")}`;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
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

export function normalizeIp(raw: string | undefined | null): string {
  if (!raw) return "0.0.0.0";
  let ip = raw.split(",")[0]?.trim() ?? "";
  if (ip.startsWith("::ffff:")) {
    ip = ip.slice(7);
  }
  if (ip === "::1") return "127.0.0.1";
  // Strip port if IPv4:port
  if (/^\d{1,3}(\.\d{1,3}){3}:\d+$/.test(ip)) {
    ip = ip.split(":")[0] ?? ip;
  }
  return ip || "0.0.0.0";
}

export function extractClientIp(req: Request): string {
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

export function extractUserAgent(req: Request): string {
  const ua = req.headers["user-agent"];
  return typeof ua === "string" ? ua.slice(0, 500) : "unknown";
}

export function extractDeviceIdHeader(req: Request): string {
  const raw = req.headers["x-id360-device"];
  if (typeof raw === "string" && raw.trim()) {
    return raw.trim().slice(0, 128);
  }
  return "";
}

function summarizeUaFamily(ua: string): string {
  const lower = ua.toLowerCase();
  const os = lower.includes("windows")
    ? "win"
    : lower.includes("android")
      ? "android"
      : lower.includes("iphone") || lower.includes("ipad") || lower.includes("ios")
        ? "ios"
        : lower.includes("mac os")
          ? "mac"
          : lower.includes("linux")
            ? "linux"
            : "other";
  const browser = lower.includes("edg/")
    ? "edge"
    : lower.includes("chrome/")
      ? "chrome"
      : lower.includes("firefox/")
        ? "firefox"
        : lower.includes("safari/")
          ? "safari"
          : "other";
  return `${os}:${browser}`;
}

export function computeDeviceHash(req: Request, explicitDeviceId?: string): string {
  const deviceId = (explicitDeviceId || extractDeviceIdHeader(req) || "no-device-token").trim();
  const uaFamily = summarizeUaFamily(extractUserAgent(req));
  return crypto
    .createHmac("sha256", ENV.cookieSecret)
    .update(`${deviceId}|${uaFamily}`)
    .digest("hex");
}

export function hashSessionToken(nonce: string): string {
  return crypto
    .createHmac("sha256", ENV.cookieSecret)
    .update(nonce)
    .digest("hex");
}

export type BuyerSessionPayload = {
  buyerAccessId: number;
  sessionNonce: string;
  boundIp: string;
  boundDeviceHash: string;
};

function getJwtSecretKey() {
  return new TextEncoder().encode(ENV.cookieSecret);
}

export async function signBuyerSessionJwt(
  payload: BuyerSessionPayload,
  expiresInDays = 30
): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + expiresInDays * 24 * 60 * 60;
  return new SignJWT(payload as unknown as Record<string, unknown>)
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setExpirationTime(exp)
    .sign(getJwtSecretKey());
}

export async function verifyBuyerSessionJwt(
  token: string | undefined | null
): Promise<BuyerSessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getJwtSecretKey(), {
      algorithms: ["HS256"],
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

export function isSecureHttpRequest(req: Request): boolean {
  if (req.protocol === "https") return true;
  const proto = req.headers["x-forwarded-proto"];
  if (typeof proto === "string") {
    return proto.split(",").some((p) => p.trim().toLowerCase() === "https");
  }
  return false;
}

export function buildAuthCookieOptions(req: Request): CookieOptions {
  const hostHeader =
    (typeof req.headers["x-forwarded-host"] === "string"
      ? req.headers["x-forwarded-host"]
      : req.headers.host) || req.hostname;
  const domain = getCookieDomainForHost(hostHeader);
  const secure = isSecureHttpRequest(req);

  return {
    httpOnly: true,
    path: "/",
    sameSite: "lax",
    secure,
    ...(domain ? { domain } : {}),
  };
}

export function timingSafeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

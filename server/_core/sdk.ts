import { COOKIE_NAME, ONE_YEAR_MS } from "../../shared/const";
import { COOKIE_NAMES } from "../../shared/domains";
import { ForbiddenError } from "../../shared/_core/errors";
import { parse as parseCookieHeader } from "cookie";
import type { Request } from "express";
import { createRemoteJWKSet, jwtVerify, SignJWT } from "jose";
import type { User } from "../../drizzle/schema";
import * as db from "../db";
import { ENV } from "./env";

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === "string" && value.length > 0;

let _jwks: ReturnType<typeof createRemoteJWKSet> | null = null;

function getNeonAuthJwks() {
  if (!_jwks && ENV.neonAuthJwksUrl) {
    _jwks = createRemoteJWKSet(new URL(ENV.neonAuthJwksUrl));
  }
  return _jwks;
}

export type AdminSessionPayload = {
  openId: string;
  neonAuthUserId?: string;
  email: string;
  name: string;
  role: "admin" | "user";
};

export type AuthenticatedUser = User;

class SDKServer {
  private parseCookies(cookieHeader: string | undefined) {
    if (!cookieHeader) {
      return new Map<string, string>();
    }
    const parsed = parseCookieHeader(cookieHeader);
    return new Map(Object.entries(parsed));
  }

  private getSessionSecret() {
    return new TextEncoder().encode(ENV.cookieSecret);
  }

  async verifyNeonAuthJwt(jwtToken: string): Promise<{
    sub: string;
    email: string;
    name: string;
    role?: string;
  } | null> {
    const jwks = getNeonAuthJwks();
    if (!jwks || !jwtToken) return null;

    try {
      const { payload } = await jwtVerify(jwtToken, jwks);
      const sub = String(payload.sub || "");
      let email = typeof payload.email === "string" ? payload.email.toLowerCase().trim() : "";
      let name = typeof payload.name === "string" ? payload.name : "";
      let role = typeof payload.role === "string" ? payload.role : undefined;

      if (sub && !email) {
        const neonUser = await db.getNeonAuthUserById(sub);
        if (neonUser) {
          email = neonUser.email.toLowerCase().trim();
          name = name || neonUser.name;
          role = role || neonUser.role || undefined;
        }
      }

      if (!sub || !email) return null;
      return { sub, email, name: name || email.split("@")[0] || "Admin", role };
    } catch (error) {
      console.warn("[NeonAuth] JWT verification failed:", String(error));
      return null;
    }
  }

  async resolveAndSyncNeonAdminUser(params: {
    neonAuthUserId: string;
    email: string;
    name?: string | null;
    allowFirstAdminBootstrap?: boolean;
  }): Promise<User> {
    const normalizedEmail = params.email.toLowerCase().trim();
    const neonRecord = await db.getNeonAuthUserById(params.neonAuthUserId);
    const existingAppUser =
      (await db.getUserByOpenId(`neon_${params.neonAuthUserId}`)) ||
      (await db.getUserByEmail(normalizedEmail));

    let role: "admin" | "user" = "user";

    if (
      ENV.adminOwnerEmails.includes(normalizedEmail) ||
      neonRecord?.role === "admin" ||
      existingAppUser?.role === "admin"
    ) {
      role = "admin";
    } else if (params.allowFirstAdminBootstrap) {
      const adminCount = await db.countAdminUsers();
      if (adminCount === 0) {
        role = "admin";
      }
    }

    if (role === "admin" && neonRecord?.role !== "admin") {
      await db.promoteNeonAuthUserToAdmin(params.neonAuthUserId);
    }

    const synced = await db.upsertUser({
      openId: existingAppUser?.openId ?? `neon_${params.neonAuthUserId}`,
      neonAuthUserId: params.neonAuthUserId,
      name: params.name || neonRecord?.name || normalizedEmail.split("@")[0] || "Administrador",
      email: normalizedEmail,
      loginMethod: "neon_auth",
      role,
      lastSignedIn: new Date(),
    });

    if (!synced) {
      throw ForbiddenError("Failed to synchronize user with database");
    }

    return synced;
  }

  async createSessionToken(
    openId: string,
    options: {
      expiresInMs?: number;
      name?: string;
      email?: string;
      role?: "admin" | "user";
      neonAuthUserId?: string;
    } = {}
  ): Promise<string> {
    const issuedAt = Date.now();
    const expiresInMs = options.expiresInMs ?? ONE_YEAR_MS;
    const expirationSeconds = Math.floor((issuedAt + expiresInMs) / 1000);
    const secretKey = this.getSessionSecret();

    return new SignJWT({
      openId,
      neonAuthUserId: options.neonAuthUserId ?? "",
      email: options.email ?? "",
      name: options.name ?? "",
      role: options.role ?? "user",
    })
      .setProtectedHeader({ alg: "HS256", typ: "JWT" })
      .setExpirationTime(expirationSeconds)
      .sign(secretKey);
  }

  async verifySession(
    cookieValue: string | undefined | null
  ): Promise<AdminSessionPayload | null> {
    if (!cookieValue) return null;
    try {
      const secretKey = this.getSessionSecret();
      const { payload } = await jwtVerify(cookieValue, secretKey, {
        algorithms: ["HS256"],
      });
      const openId = payload.openId;
      const email = payload.email;
      const name = payload.name;
      const role = payload.role === "admin" ? "admin" : "user";
      const neonAuthUserId =
        typeof payload.neonAuthUserId === "string" ? payload.neonAuthUserId : undefined;

      if (!isNonEmptyString(openId)) {
        return null;
      }

      return {
        openId,
        neonAuthUserId,
        email: typeof email === "string" ? email : "",
        name: typeof name === "string" ? name : "",
        role,
      };
    } catch {
      return null;
    }
  }

  async authenticateRequest(req: Request): Promise<AuthenticatedUser> {
    const cookies = this.parseCookies(req.headers.cookie);
    const sessionToken =
      cookies.get(COOKIE_NAMES.adminSession) || cookies.get(COOKIE_NAME);

    if (sessionToken) {
      const session = await this.verifySession(sessionToken);
      if (session) {
        const user = await db.getUserByOpenId(session.openId);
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
          allowFirstAdminBootstrap: false,
        });
      }
    }

    throw ForbiddenError("Authentication required");
  }
}

export const sdk = new SDKServer();

import { COOKIE_NAME, ONE_YEAR_MS } from "../../shared/const";
import { ALLOWED_CORS_ORIGINS, COOKIE_NAMES } from "../../shared/domains";
import type { Express, Request, Response } from "express";
import * as db from "../db";
import { getSessionCookieOptions } from "./cookies";
import { ENV } from "./env";
import { sdk } from "./sdk";

function resolveNeonAuthOrigin(req: Request): string {
  const reqOrigin = typeof req.headers.origin === "string" ? req.headers.origin : "";
  if (
    reqOrigin &&
    (ALLOWED_CORS_ORIGINS.includes(reqOrigin as (typeof ALLOWED_CORS_ORIGINS)[number]) ||
      reqOrigin.startsWith("http://localhost:") ||
      reqOrigin.startsWith("http://127.0.0.1:"))
  ) {
    return reqOrigin;
  }
  return ENV.primaryDomain;
}

async function callNeonAuthEndpoint(
  path: string,
  payload: Record<string, unknown>,
  req: Request
) {
  if (!ENV.neonAuthBaseUrl) {
    throw new Error("NEON_AUTH_BASE_URL is not configured");
  }
  const baseUrl = ENV.neonAuthBaseUrl.replace(/\/$/, "");
  const origin = resolveNeonAuthOrigin(req);

  const response = await fetch(`${baseUrl}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Origin: origin,
    },
    body: JSON.stringify(payload),
  });

  const data = (await response.json().catch(() => ({}))) as Record<
    string,
    unknown
  >;
  return { ok: response.ok, status: response.status, data };
}

export function registerOAuthRoutes(app: Express) {
  app.get("/api/auth/admin-status", async (_req: Request, res: Response) => {
    if (!ENV.databaseUrl) {
      res.status(200).json({
        hasAdmin: false,
        databaseConfigured: false,
        neonAuthConfigured: Boolean(ENV.neonAuthBaseUrl),
        configError:
          "Variável DATABASE_URL ausente nas Environment Variables do servidor (Vercel).",
      });
      return;
    }

    try {
      const adminCount = await db.countAdminUsers();
      res.status(200).json({
        hasAdmin: adminCount > 0,
        databaseConfigured: true,
        neonAuthConfigured: Boolean(ENV.neonAuthBaseUrl),
      });
    } catch (error) {
      console.error("[AdminAuth] Failed to check admin status:", error);
      res.status(200).json({
        hasAdmin: false,
        databaseConfigured: true,
        neonAuthConfigured: Boolean(ENV.neonAuthBaseUrl),
        configError:
          "Não foi possível consultar o banco Neon. Verifique DATABASE_URL e a conexão.",
      });
    }
  });

  app.post("/api/auth/admin-login", async (req: Request, res: Response) => {
    try {
      const email = String(req.body?.email || "").trim().toLowerCase();
      const password = String(req.body?.password || "");

      if (!email || !password) {
        res.status(400).json({ error: "E-mail e senha são obrigatórios." });
        return;
      }

      const result = await callNeonAuthEndpoint(
        "/sign-in/email",
        { email, password },
        req
      );

      if (!result.ok) {
        const message =
          typeof result.data?.message === "string"
            ? result.data.message
            : "Credenciais inválidas no Neon Auth.";
        res.status(401).json({ error: message });
        return;
      }

      const neonUser =
        (result.data?.user as Record<string, unknown> | undefined) ||
        (await db.getNeonAuthUserByEmail(email));

      const neonUserId = String(neonUser?.id || "");
      if (!neonUserId) {
        res.status(401).json({ error: "Usuário não encontrado no Neon Auth." });
        return;
      }

      const syncedUser = await sdk.resolveAndSyncNeonAdminUser({
        neonAuthUserId: neonUserId,
        email,
        name: typeof neonUser?.name === "string" ? neonUser.name : undefined,
        allowFirstAdminBootstrap: true,
      });

      if (syncedUser.role !== "admin") {
        res.status(403).json({
          error:
            "Conta autenticada, mas sem permissão de administrador para o Painel Interno.",
        });
        return;
      }

      const sessionToken = await sdk.createSessionToken(syncedUser.openId, {
        neonAuthUserId: syncedUser.neonAuthUserId ?? undefined,
        email: syncedUser.email ?? email,
        name: syncedUser.name ?? "Administrador",
        role: "admin",
        expiresInMs: ONE_YEAR_MS,
      });

      const cookieOptions = getSessionCookieOptions(req);
      res.cookie(COOKIE_NAMES.adminSession, sessionToken, {
        ...cookieOptions,
        maxAge: ONE_YEAR_MS,
      });

      res.json({
        ok: true,
        user: {
          id: syncedUser.id,
          name: syncedUser.name,
          email: syncedUser.email,
          role: syncedUser.role,
        },
      });
    } catch (error) {
      console.error("[AdminAuth] Login failed:", error);
      res.status(500).json({ error: "Falha ao autenticar administrador." });
    }
  });

  app.post("/api/auth/admin-bootstrap", async (req: Request, res: Response) => {
    try {
      const adminCount = await db.countAdminUsers();
      const email = String(req.body?.email || "").trim().toLowerCase();
      const password = String(req.body?.password || "");
      const name = String(req.body?.name || "Administrador ID360").trim();

      const isOwnerEmail = ENV.adminOwnerEmails.includes(email);
      if (adminCount > 0 && !isOwnerEmail) {
        res.status(403).json({
          error:
            "O cadastro inicial de administrador já foi concluído. Utilize o login.",
        });
        return;
      }

      if (!email || password.length < 8) {
        res.status(400).json({
          error: "Informe um e-mail válido e uma senha com pelo menos 8 caracteres.",
        });
        return;
      }

      // Create in Neon Auth or sign in if already registered there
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
        const msg =
          typeof signUpOrIn.data?.message === "string"
            ? signUpOrIn.data.message
            : "Não foi possível registrar no Neon Auth.";
        res.status(400).json({ error: msg });
        return;
      }

      const neonUser =
        (signUpOrIn.data?.user as Record<string, unknown> | undefined) ||
        (await db.getNeonAuthUserByEmail(email));

      const neonUserId = String(neonUser?.id || "");
      if (!neonUserId) {
        res.status(500).json({ error: "Neon Auth não retornou o ID do usuário." });
        return;
      }

      const syncedUser = await sdk.resolveAndSyncNeonAdminUser({
        neonAuthUserId: neonUserId,
        email,
        name,
        allowFirstAdminBootstrap: true,
      });

      if (syncedUser.role !== "admin") {
        res.status(403).json({ error: "Permissão administrativa negada." });
        return;
      }

      const sessionToken = await sdk.createSessionToken(syncedUser.openId, {
        neonAuthUserId: syncedUser.neonAuthUserId ?? undefined,
        email: syncedUser.email ?? email,
        name: syncedUser.name ?? name,
        role: "admin",
        expiresInMs: ONE_YEAR_MS,
      });

      const cookieOptions = getSessionCookieOptions(req);
      res.cookie(COOKIE_NAMES.adminSession, sessionToken, {
        ...cookieOptions,
        maxAge: ONE_YEAR_MS,
      });

      res.json({
        ok: true,
        user: {
          id: syncedUser.id,
          name: syncedUser.name,
          email: syncedUser.email,
          role: syncedUser.role,
        },
      });
    } catch (error) {
      console.error("[AdminAuth] Bootstrap failed:", error);
      res.status(500).json({ error: "Falha ao configurar administrador." });
    }
  });

  app.post("/api/auth/admin-logout", (req: Request, res: Response) => {
    const cookieOptions = getSessionCookieOptions(req);
    res.clearCookie(COOKIE_NAMES.adminSession, { ...cookieOptions, maxAge: -1 });
    res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
    res.json({ ok: true });
  });
}

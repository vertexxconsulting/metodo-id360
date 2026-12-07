import dotenv from "dotenv";

// Ensure .env.local (written by `neon deploy`) and .env are loaded before any module reads ENV
dotenv.config({ path: ".env.local" });
dotenv.config();

import express, { type Express } from "express";
import fs from "fs";
import { createServer } from "http";
import net from "net";
import path from "path";
import { fileURLToPath } from "node:url";
import { ALLOWED_CORS_ORIGINS } from "../../shared/domains";
import { registerAbandonedCronRoute } from "../abandonedCron";
import { registerBonusDownloadRoute } from "../bonusStorage";
import { registerHotmartWebhookRoute } from "../hotmartWebhook";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { registerOAuthRoutes } from "./oauth";
import { registerStorageProxy } from "./storageProxy";

function serveProductionStatic(app: Express) {
  const currentDir = path.dirname(fileURLToPath(import.meta.url));
  const distPath =
    process.env.NODE_ENV === "development"
      ? path.resolve(currentDir, "../..", "dist", "public")
      : path.resolve(currentDir, "public");
  if (!fs.existsSync(distPath)) {
    console.warn(
      `[Static] Build directory not found at ${distPath}; run npm run build first`
    );
  }

  app.use(express.static(distPath));

  app.use("*", (_req, res) => {
    res.sendFile(path.resolve(distPath, "index.html"));
  });
}

export function createApp(): Express {
  const app = express();
  app.set("trust proxy", true);

  app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (
      origin &&
      (ALLOWED_CORS_ORIGINS.includes(origin as (typeof ALLOWED_CORS_ORIGINS)[number]) ||
        origin.startsWith("http://localhost:") ||
        origin.startsWith("http://127.0.0.1:") ||
        origin.endsWith(".vercel.app"))
    ) {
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

  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  registerStorageProxy(app);
  registerOAuthRoutes(app);
  registerHotmartWebhookRoute(app);
  registerBonusDownloadRoute(app);
  registerAbandonedCronRoute(app);

  app.use(
    "/api/trpc",
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    createTrpcExpressMiddleware()
  );

  return app;
}

import { createExpressMiddleware } from "@trpc/server/adapters/express";

function createTrpcExpressMiddleware() {
  return createExpressMiddleware({
    router: appRouter,
    createContext,
  });
}

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) return port;
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

async function startServer() {
  const app = createApp();
  const server = createServer(app);

  if (process.env.NODE_ENV === "development" && !process.env.VERCEL) {
    const viteDevModule = "./vite";
    const { setupVite } = await import(/* @vite-ignore */ viteDevModule);
    await setupVite(app, server);
  } else {
    serveProductionStatic(app);
  }

  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);
  if (port !== preferredPort) {
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  }
  server.listen(port, () =>
    console.log(`Server running on http://localhost:${port}/`)
  );
}

if (!process.env.VERCEL) {
  startServer().catch(console.error);
}

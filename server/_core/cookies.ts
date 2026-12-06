import type { CookieOptions, Request } from "express";
import { buildAuthCookieOptions } from "../security";

export function getSessionCookieOptions(req: Request): CookieOptions {
  return buildAuthCookieOptions(req);
}

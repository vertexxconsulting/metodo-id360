import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import { COOKIE_NAME } from "../shared/const";
import { COOKIE_NAMES, getCookieDomainForHost } from "../shared/domains";
import {
  generateRandomAccessPassword,
  hashPassword,
  normalizeIp,
  verifyPassword,
} from "./security";
import type { TrpcContext } from "./_core/context";

type CookieCall = {
  name: string;
  options: Record<string, unknown>;
};

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(): { ctx: TrpcContext; clearedCookies: CookieCall[] } {
  const clearedCookies: CookieCall[] = [];

  const user: AuthenticatedUser = {
    id: 1,
    openId: "sample-user",
    neonAuthUserId: null,
    email: "sample@patrickteixeira.com",
    name: "Sample Admin",
    loginMethod: "neon_auth",
    role: "admin",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: { host: "id360.patrickteixeira.com" },
    } as TrpcContext["req"],
    res: {
      clearCookie: (name: string, options: Record<string, unknown>) => {
        clearedCookies.push({ name, options });
      },
    } as TrpcContext["res"],
  };

  return { ctx, clearedCookies };
}

describe("auth.logout & security primitives", () => {
  it("clears the admin session cookie with shared patrickteixeira.com domain", async () => {
    const { ctx, clearedCookies } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.auth.logout();

    expect(result).toEqual({ success: true });
    expect(clearedCookies.length).toBeGreaterThanOrEqual(2);
    expect(clearedCookies[0]?.name).toBe(COOKIE_NAMES.adminSession);
    expect(clearedCookies[0]?.options).toMatchObject({
      maxAge: -1,
      secure: true,
      sameSite: "lax",
      httpOnly: true,
      path: "/",
      domain: ".patrickteixeira.com",
    });
    expect(clearedCookies[1]?.name).toBe(COOKIE_NAME);
  });

  it("generates unique random passwords and verifies scrypt hashes", () => {
    const pwd1 = generateRandomAccessPassword();
    const pwd2 = generateRandomAccessPassword();
    expect(pwd1).toMatch(/^ID360-/);
    expect(pwd1.length).toBeGreaterThanOrEqual(16);
    expect(pwd1).not.toBe(pwd2);

    const hashed = hashPassword(pwd1);
    expect(verifyPassword(pwd1, hashed)).toBe(true);
    expect(verifyPassword(pwd2, hashed)).toBe(false);
  });

  it("normalizes IPv6-mapped IPv4 addresses and resolves domain cookie scope", () => {
    expect(normalizeIp("::ffff:177.55.10.1")).toBe("177.55.10.1");
    expect(normalizeIp("189.10.20.30, 10.0.0.1")).toBe("189.10.20.30");
    expect(getCookieDomainForHost("id360.patrickteixeira.com")).toBe(".patrickteixeira.com");
    expect(getCookieDomainForHost("patrickteixeira.com")).toBe(".patrickteixeira.com");
    expect(getCookieDomainForHost("localhost:3000")).toBeUndefined();
  });
});

import crypto from "node:crypto";
import { COOKIE_NAME, ONE_YEAR_MS } from "../shared/const";
import { COOKIE_NAMES } from "../shared/domains";
import { BONUS_BOOK_CATALOG, CURRENT_TERMS_LGPD_VERSION } from "../shared/legal";
import { TRPCError } from "@trpc/server";
import { parse as parseCookieHeader } from "cookie";
import type { Request, Response } from "express";
import { z } from "zod";
import { processAbandonedDiagnosticReminders } from "./abandonedCron";
import { createFiveMinuteBonusDownloadUrl, storeBonusPdf } from "./bonusStorage";
import {
  createBuyerAccess,
  getAdminOverviewStats,
  getAppSettings,
  getBuyerAccessById,
  getBuyerAccessByTransactionId,
  getBuyerAccessesByEmail,
  insertLead,
  insertSecurityAuditLog,
  listBonusAssetsMetadata,
  listBuyerAccesses,
  listEmailLogs,
  listLeads,
  listSecurityAuditLogs,
  saveAppSettings,
  updateAppSettings,
  updateBuyerAccessById,
} from "./db";
import {
  sendAccessCredentialsEmail,
  sendAdminTestEmail,
  sendDiagnosticCompletedEmail,
  sendDiagnosticResetApprovedEmail,
  sendResetRequestEmails,
  sendSecurityBlockedAlertEmail,
  sendWelcomeOnboardingEmail,
} from "./email";
import {
  computeDeviceHash,
  extractClientIp,
  extractUserAgent,
  generateRandomAccessPassword,
  hashPassword,
  hashSessionToken,
  signBuyerSessionJwt,
  verifyBuyerSessionJwt,
  verifyPassword,
} from "./security";
import { getSessionCookieOptions } from "./_core/cookies";
import { sdk } from "./_core/sdk";
import { systemRouter } from "./_core/systemRouter";
import { adminProcedure, publicProcedure, router } from "./_core/trpc";

const answersSchema = z.record(z.string(), z.any());
const diagnosisSchema = z.record(z.string(), z.any());

async function resolveBoundBuyerSession(req: Request, res: Response) {
  const cookies = parseCookieHeader(req.headers.cookie ?? "");
  const token = cookies[COOKIE_NAMES.buyerSession];
  const payload = await verifyBuyerSessionJwt(token);

  if (!payload) {
    throw new TRPCError({
      code: "UNAUTHORIZED",
      message: "Faça logon com seu e-mail e senha exclusiva para acessar o ID360.",
    });
  }

  const record = await getBuyerAccessById(payload.buyerAccessId);
  if (!record) {
    res.clearCookie(COOKIE_NAMES.buyerSession, {
      ...getSessionCookieOptions(req),
      maxAge: -1,
    });
    throw new TRPCError({
      code: "UNAUTHORIZED",
      message: "Licença não encontrada.",
    });
  }

  const currentIp = extractClientIp(req);
  const currentDeviceHash = computeDeviceHash(req);
  const currentUserAgent = extractUserAgent(req);
  const tokenHash = hashSessionToken(payload.sessionNonce);

  if (record.accessStatus === "BLOCKED" || record.accessStatus === "REFUNDED") {
    res.clearCookie(COOKIE_NAMES.buyerSession, {
      ...getSessionCookieOptions(req),
      maxAge: -1,
    });
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "Este acesso foi suspenso ou reembolsado.",
    });
  }

  const ipMismatch = Boolean(record.boundIp && record.boundIp !== currentIp);
  const deviceMismatch = Boolean(
    record.boundDeviceHash && record.boundDeviceHash !== currentDeviceHash
  );
  const sessionMismatch = Boolean(
    record.activeSessionTokenHash && record.activeSessionTokenHash !== tokenHash
  );

  if (ipMismatch || deviceMismatch || sessionMismatch) {
    res.clearCookie(COOKIE_NAMES.buyerSession, {
      ...getSessionCookieOptions(req),
      maxAge: -1,
    });

    await insertSecurityAuditLog({
      buyerAccessId: record.id,
      emailAttempted: record.buyerEmail,
      eventType: ipMismatch
        ? "IP_MISMATCH_BLOCKED"
        : deviceMismatch
          ? "DEVICE_MISMATCH_BLOCKED"
          : "SESSION_DISPLACED_OR_MISMATCH",
      severity: "CRITICAL",
      ipAddress: currentIp,
      expectedIp: record.boundIp,
      userAgent: currentUserAgent,
      deviceHash: currentDeviceHash,
      expectedDeviceHash: record.boundDeviceHash,
      detailsJson: JSON.stringify({
        source: "active_session_check",
        ipMismatch,
        deviceMismatch,
        sessionMismatch,
      }),
    });

    throw new TRPCError({
      code: "FORBIDDEN",
      message:
        "Sessão encerrada por divergência de IP ou dispositivo. Faça login novamente ou contate o suporte.",
    });
  }

  return { record, currentIp, currentDeviceHash, currentUserAgent };
}

function sanitizeBuyerForClient(record: NonNullable<Awaited<ReturnType<typeof getBuyerAccessById>>>) {
  return {
    id: record.id,
    buyerName: record.buyerName,
    buyerEmail: record.buyerEmail,
    buyerPhone: record.buyerPhone,
    productName: record.productName,
    accessStatus: record.accessStatus,
    currentPhase: record.currentPhase,
    draftAnswersJson: record.draftAnswersJson,
    finalAnswersJson: record.finalAnswersJson,
    finalDiagnosisJson: record.finalDiagnosisJson,
    completedAt: record.completedAt,
    resetRequestedAt: record.resetRequestedAt,
    resetRequestReason: record.resetRequestReason,
    resetCount: record.resetCount,
    boundIp: record.boundIp,
    boundAt: record.boundAt,
    termsAcceptedVersion: record.termsAcceptedVersion,
    termsAcceptedAt: record.termsAcceptedAt,
  };
}

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query(({ ctx }) => ctx.user ?? null),

    exchangeNeonToken: publicProcedure
      .input(z.object({ token: z.string().min(10) }))
      .mutation(async ({ ctx, input }) => {
        const claims = await sdk.verifyNeonAuthJwt(input.token);
        if (!claims) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Token Neon Auth inválido ou expirado.",
          });
        }

        const user = await sdk.resolveAndSyncNeonAdminUser({
          neonAuthUserId: claims.sub,
          email: claims.email,
          name: claims.name,
          allowFirstAdminBootstrap: true,
        });

        if (user.role !== "admin") {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Acesso restrito a administradores autorizados.",
          });
        }

        const sessionToken = await sdk.createSessionToken(user.openId, {
          neonAuthUserId: user.neonAuthUserId ?? undefined,
          email: user.email ?? claims.email,
          name: user.name ?? claims.name,
          role: "admin",
          expiresInMs: ONE_YEAR_MS,
        });

        const cookieOptions = getSessionCookieOptions(ctx.req);
        ctx.res.cookie(COOKIE_NAMES.adminSession, sessionToken, {
          ...cookieOptions,
          maxAge: ONE_YEAR_MS,
        });

        return { user };
      }),

    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAMES.adminSession, {
        ...cookieOptions,
        maxAge: -1,
      });
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  settings: router({
    getPublic: publicProcedure.query(async () => {
      const settings = await getAppSettings();
      return {
        whatsappNumber: settings.whatsappNumber,
        supportEmail: settings.supportEmail,
        hotmartCheckoutUrl: settings.hotmartCheckoutUrl,
        primaryDomain: settings.primaryDomain,
        rootDomain: settings.rootDomain,
        upsellEnabled: Boolean(settings.upsellEnabled),
        upsellTitle: settings.upsellTitle,
        upsellDescription: settings.upsellDescription,
        upsellButtonText: settings.upsellButtonText,
        upsellUrl: settings.upsellUrl,
        metaPixelId: settings.metaPixelId,
        gtmId: settings.gtmId,
        heroVideoUrl: settings.heroVideoUrl,
        offerDeadlineText: settings.offerDeadlineText,
      };
    }),
    get: publicProcedure.query(async () => {
      const settings = await getAppSettings();
      return {
        whatsappNumber: settings.whatsappNumber,
        supportEmail: settings.supportEmail,
        hotmartCheckoutUrl: settings.hotmartCheckoutUrl,
        primaryDomain: settings.primaryDomain,
        rootDomain: settings.rootDomain,
        upsellEnabled: Boolean(settings.upsellEnabled),
        upsellTitle: settings.upsellTitle,
        upsellDescription: settings.upsellDescription,
        upsellButtonText: settings.upsellButtonText,
        upsellUrl: settings.upsellUrl,
        metaPixelId: settings.metaPixelId,
        gtmId: settings.gtmId,
        heroVideoUrl: settings.heroVideoUrl,
        offerDeadlineText: settings.offerDeadlineText,
      };
    }),
    getAdmin: adminProcedure.query(() => getAppSettings()),
    update: adminProcedure
      .input(
        z.object({
          whatsappNumber: z.string().max(32).optional(),
          supportEmail: z.string().email().max(320).optional(),
          purchaseSenderEmail: z.string().max(320).optional(),
          welcomeSenderEmail: z.string().max(320).optional(),
          accessSenderEmail: z.string().max(320).optional(),
          supportSenderEmail: z.string().max(320).optional(),
          securitySenderEmail: z.string().max(320).optional(),
          hotmartCheckoutUrl: z.string().url().optional(),
          primaryDomain: z.string().url().optional(),
          rootDomain: z.string().url().optional(),
          upsellEnabled: z.number().int().min(0).max(1).optional(),
          upsellTitle: z.string().max(240).optional(),
          upsellDescription: z.string().max(2000).optional(),
          upsellButtonText: z.string().max(120).optional(),
          upsellUrl: z.string().max(1000).optional(),
          metaPixelId: z.string().max(64).optional(),
          metaCapiToken: z.string().max(1000).optional(),
          gtmId: z.string().max(64).optional(),
          heroVideoUrl: z.string().max(1000).optional(),
          offerDeadlineText: z.string().max(240).optional(),
          hotmartHottok: z.string().max(512).optional(),
        })
      )
      .mutation(({ input }) => updateAppSettings(input)),
    updateWhatsapp: adminProcedure
      .input(z.object({ whatsappNumber: z.string().max(32) }))
      .mutation(({ input }) => saveAppSettings(input.whatsappNumber.trim())),
  }),

  buyer: router({
    login: publicProcedure
      .input(
        z.object({
          email: z.string().email(),
          password: z.string().min(4),
          deviceId: z.string().min(6).max(128).optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const email = input.email.toLowerCase().trim();
        const clientIp = extractClientIp(ctx.req);
        const userAgent = extractUserAgent(ctx.req);
        const deviceHash = computeDeviceHash(ctx.req, input.deviceId);
        const settings = await getAppSettings();

        const candidates = await getBuyerAccessesByEmail(email);
        const matched = candidates.find((c) =>
          verifyPassword(input.password.trim(), c.passwordHash)
        );

        if (!matched) {
          await insertSecurityAuditLog({
            buyerAccessId: candidates[0]?.id ?? null,
            emailAttempted: email,
            eventType: "INVALID_PASSWORD",
            severity: "WARN",
            ipAddress: clientIp,
            expectedIp: candidates[0]?.boundIp ?? null,
            userAgent,
            deviceHash,
            expectedDeviceHash: candidates[0]?.boundDeviceHash ?? null,
            detailsJson: JSON.stringify({
              hasEmailMatch: candidates.length > 0,
            }),
          });
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "E-mail ou senha de acesso inválidos.",
          });
        }

        if (matched.accessStatus === "REFUNDED" || matched.accessStatus === "BLOCKED") {
          await insertSecurityAuditLog({
            buyerAccessId: matched.id,
            emailAttempted: email,
            eventType: "BLOCKED_STATUS_LOGIN_ATTEMPT",
            severity: "WARN",
            ipAddress: clientIp,
            expectedIp: matched.boundIp,
            userAgent,
            deviceHash,
            expectedDeviceHash: matched.boundDeviceHash,
            detailsJson: JSON.stringify({ status: matched.accessStatus }),
          });
          throw new TRPCError({
            code: "FORBIDDEN",
            message: `Este acesso está ${matched.accessStatus === "REFUNDED" ? "reembolsado" : "bloqueado"}. Entre em contato com ${settings.supportEmail}.`,
          });
        }

        const isFirstBind = !matched.boundIp || !matched.boundDeviceHash;
        if (!isFirstBind) {
          const ipDiffers = matched.boundIp !== clientIp;
          const deviceDiffers = matched.boundDeviceHash !== deviceHash;

          if (ipDiffers || deviceDiffers) {
            await ctx.res.clearCookie(COOKIE_NAMES.buyerSession, {
              ...getSessionCookieOptions(ctx.req),
              maxAge: -1,
            });
            await import("./db").then((m) =>
              m.incrementSuspiciousAttempts(matched.id)
            );

            const reasonLabel = ipDiffers && deviceDiffers
              ? "IP e dispositivo diferentes do primeiro acesso autorizado"
              : ipDiffers
                ? "Tentativa de acesso a partir de outro endereço IP"
                : "Tentativa de acesso a partir de outro dispositivo/navegador";

            await insertSecurityAuditLog({
              buyerAccessId: matched.id,
              emailAttempted: email,
              eventType: ipDiffers ? "IP_MISMATCH_BLOCKED" : "DEVICE_MISMATCH_BLOCKED",
              severity: "CRITICAL",
              ipAddress: clientIp,
              expectedIp: matched.boundIp,
              userAgent,
              deviceHash,
              expectedDeviceHash: matched.boundDeviceHash,
              detailsJson: JSON.stringify({
                ipDiffers,
                deviceDiffers,
                boundUserAgent: matched.boundUserAgent,
              }),
            });

            void sendSecurityBlockedAlertEmail({
              buyerAccessId: matched.id,
              buyerName: matched.buyerName,
              buyerEmail: matched.buyerEmail,
              attemptedIp: clientIp,
              boundIp: matched.boundIp || "desconhecido",
              reasonLabel,
            });

            throw new TRPCError({
              code: "FORBIDDEN",
              message: `Acesso bloqueado por segurança: esta licença é vinculada exclusivamente a 1 IP e 1 dispositivo para evitar compartilhamento. Esta tentativa foi registrada. Caso tenha trocado de rede ou aparelho, solicite liberação para ${settings.supportEmail}.`,
            });
          }
        }

        const sessionNonce = crypto.randomBytes(24).toString("hex");
        const sessionTokenHash = hashSessionToken(sessionNonce);

        const updated = await updateBuyerAccessById(matched.id, {
          boundIp: isFirstBind ? clientIp : matched.boundIp,
          boundDeviceHash: isFirstBind ? deviceHash : matched.boundDeviceHash,
          boundUserAgent: isFirstBind ? userAgent : matched.boundUserAgent,
          boundAt: isFirstBind ? new Date() : matched.boundAt,
          activeSessionTokenHash: sessionTokenHash,
          lastAccessIp: clientIp,
          lastAccessAt: new Date(),
        });

        await insertSecurityAuditLog({
          buyerAccessId: matched.id,
          emailAttempted: email,
          eventType: isFirstBind ? "FIRST_LOGIN_BOUND" : "LOGIN_SUCCESS",
          severity: "INFO",
          ipAddress: clientIp,
          expectedIp: updated.boundIp,
          userAgent,
          deviceHash,
          expectedDeviceHash: updated.boundDeviceHash,
        });

        const jwt = await signBuyerSessionJwt({
          buyerAccessId: matched.id,
          sessionNonce,
          boundIp: updated.boundIp!,
          boundDeviceHash: updated.boundDeviceHash!,
        });

        const cookieOptions = getSessionCookieOptions(ctx.req);
        ctx.res.cookie(COOKIE_NAMES.buyerSession, jwt, {
          ...cookieOptions,
          maxAge: 30 * 24 * 60 * 60 * 1000,
        });

        return {
          buyer: sanitizeBuyerForClient(updated),
        };
      }),

    me: publicProcedure.query(async ({ ctx }) => {
      const { record } = await resolveBoundBuyerSession(ctx.req, ctx.res);
      return sanitizeBuyerForClient(record);
    }),

    acceptTermsAndStart: publicProcedure
      .input(
        z.object({
          termsVersion: z.string().min(2).max(32).default(CURRENT_TERMS_LGPD_VERSION),
          participantName: z.string().min(2).max(160),
          whatsapp: z.string().max(40).optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const { record, currentIp, currentDeviceHash, currentUserAgent } =
          await resolveBoundBuyerSession(ctx.req, ctx.res);

        if (record.accessStatus === "COMPLETED") {
          return sanitizeBuyerForClient(record);
        }

        const now = new Date();
        const updated = await updateBuyerAccessById(record.id, {
          buyerName: input.participantName.trim(),
          buyerPhone: input.whatsapp?.trim() || record.buyerPhone,
          accessStatus: "IN_PROGRESS",
          currentPhase: record.currentPhase === "0" ? "1" : record.currentPhase,
          termsAcceptedVersion: input.termsVersion,
          termsAcceptedAt: record.termsAcceptedAt ?? now,
          termsAcceptedIp: record.termsAcceptedIp ?? currentIp,
          termsAcceptedUserAgent: record.termsAcceptedUserAgent ?? currentUserAgent,
          lastAccessIp: currentIp,
          lastAccessAt: now,
        });

        await insertSecurityAuditLog({
          buyerAccessId: record.id,
          emailAttempted: record.buyerEmail,
          eventType: "LGPD_TERMS_ACCEPTED",
          severity: "INFO",
          ipAddress: currentIp,
          expectedIp: record.boundIp,
          userAgent: currentUserAgent,
          deviceHash: currentDeviceHash,
          expectedDeviceHash: record.boundDeviceHash,
          detailsJson: JSON.stringify({
            termsVersion: input.termsVersion,
            acceptedAt: (updated.termsAcceptedAt ?? now).toISOString(),
          }),
        });

        return sanitizeBuyerForClient(updated);
      }),

    listBonusBooks: publicProcedure.query(async ({ ctx }) => {
      const { record } = await resolveBoundBuyerSession(ctx.req, ctx.res);
      const uploaded = await listBonusAssetsMetadata();
      const map = new Map(uploaded.map((u) => [u.slug, u]));
      const unlocked = record.accessStatus === "COMPLETED";

      return BONUS_BOOK_CATALOG.map((item) => {
        const asset = map.get(item.slug);
        return {
          ...item,
          unlocked,
          available: Boolean(asset),
          fileName: asset?.fileName ?? null,
          sizeBytes: asset?.sizeBytes ?? null,
          updatedAt: asset?.updatedAt ?? null,
        };
      });
    }),

    getBonusDownloadUrl: publicProcedure
      .input(z.object({ slug: z.enum(["curando-almas-feridas", "escada-invisivel"]) }))
      .mutation(async ({ ctx, input }) => {
        const { record, currentIp, currentDeviceHash, currentUserAgent } =
          await resolveBoundBuyerSession(ctx.req, ctx.res);

        if (record.accessStatus !== "COMPLETED") {
          throw new TRPCError({
            code: "FORBIDDEN",
            message:
              "Conclua as 128 afirmações do Diagnóstico ID360 para liberar o download dos livros bônus.",
          });
        }

        const signed = await createFiveMinuteBonusDownloadUrl({
          slug: input.slug,
          buyerAccessId: record.id,
          boundIp: record.boundIp || currentIp,
        });

        await insertSecurityAuditLog({
          buyerAccessId: record.id,
          emailAttempted: record.buyerEmail,
          eventType: "BONUS_DOWNLOAD_ISSUED",
          severity: "INFO",
          ipAddress: currentIp,
          expectedIp: record.boundIp,
          userAgent: currentUserAgent,
          deviceHash: currentDeviceHash,
          expectedDeviceHash: record.boundDeviceHash,
          detailsJson: JSON.stringify({
            slug: input.slug,
            expiresInSeconds: signed.expiresInSeconds,
          }),
        });

        return signed;
      }),

    saveProgress: publicProcedure
      .input(
        z.object({
          currentPhase: z.string().max(16),
          draftAnswersJson: z.string(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const { record, currentIp } = await resolveBoundBuyerSession(ctx.req, ctx.res);

        if (record.accessStatus === "COMPLETED") {
          throw new TRPCError({
            code: "FORBIDDEN",
            message:
              "Este diagnóstico já foi finalizado e não pode ser alterado. Entre em contato com o suporte para reiniciar.",
          });
        }

        const updated = await updateBuyerAccessById(record.id, {
          accessStatus: "IN_PROGRESS",
          currentPhase: input.currentPhase,
          draftAnswersJson: input.draftAnswersJson,
          lastAccessIp: currentIp,
          lastAccessAt: new Date(),
        });

        return sanitizeBuyerForClient(updated);
      }),

    completeDiagnostic: publicProcedure
      .input(
        z.object({
          participantName: z.string().min(2).max(160),
          whatsapp: z.string().max(40).optional(),
          answers: answersSchema,
          diagnosis: diagnosisSchema,
        })
      )
      .mutation(async ({ ctx, input }) => {
        const { record, currentIp, currentDeviceHash, currentUserAgent } =
          await resolveBoundBuyerSession(ctx.req, ctx.res);

        if (record.accessStatus === "COMPLETED") {
          throw new TRPCError({
            code: "FORBIDDEN",
            message:
              "Diagnóstico já finalizado. Caso queira refazer, solicite o reinício ao suporte.",
          });
        }

        const pessoalAnswers = (input.answers.pessoalAnswers ??
          input.answers.pessoal ??
          {}) as Record<string, unknown>;
        const profissionalAnswers = (input.answers.profissionalAnswers ??
          input.answers.profissional ??
          {}) as Record<string, unknown>;

        if (
          Object.keys(pessoalAnswers).length < 64 ||
          Object.keys(profissionalAnswers).length < 64
        ) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message:
              "É obrigatório responder todas as 64 afirmações pessoais e 64 afirmações profissionais antes de finalizar.",
          });
        }

        const answersStr = JSON.stringify(input.answers);
        const diagnosisStr = JSON.stringify(input.diagnosis);

        const updated = await updateBuyerAccessById(record.id, {
          buyerName: input.participantName.trim(),
          buyerPhone: input.whatsapp?.trim() || record.buyerPhone,
          accessStatus: "COMPLETED",
          currentPhase: "3",
          draftAnswersJson: answersStr,
          finalAnswersJson: answersStr,
          finalDiagnosisJson: diagnosisStr,
          completedAt: new Date(),
          lastAccessIp: currentIp,
          lastAccessAt: new Date(),
          ...(record.termsAcceptedAt
            ? {}
            : {
                termsAcceptedVersion: CURRENT_TERMS_LGPD_VERSION,
                termsAcceptedAt: new Date(),
                termsAcceptedIp: currentIp,
                termsAcceptedUserAgent: currentUserAgent,
              }),
        });

        const maturity =
          typeof input.diagnosis.maturity === "number"
            ? Math.round(input.diagnosis.maturity)
            : typeof input.diagnosis.averageScore === "number"
              ? Math.round(input.diagnosis.averageScore)
              : 50;

        await insertLead({
          buyerAccessId: record.id,
          name: input.participantName.trim(),
          company: "ID360",
          segment: "Auditoria ID360",
          role: null,
          whatsapp: input.whatsapp?.trim() || record.buyerPhone || "Não informado",
          email: record.buyerEmail,
          objective: "Método ID360",
          challenge: input.diagnosis.focusSummary
            ? String(input.diagnosis.focusSummary)
            : null,
          maturity,
          level: input.diagnosis.level ? String(input.diagnosis.level) : "Concluído",
          temperature: "Quente",
          priority: "Alta",
          recommendation: "Diagnóstico ID360 Completo",
          answersJson: answersStr,
          diagnosisJson: diagnosisStr,
        });

        await insertSecurityAuditLog({
          buyerAccessId: record.id,
          emailAttempted: record.buyerEmail,
          eventType: "DIAGNOSTIC_COMPLETED",
          severity: "INFO",
          ipAddress: currentIp,
          expectedIp: record.boundIp,
          userAgent: currentUserAgent,
          deviceHash: currentDeviceHash,
          expectedDeviceHash: record.boundDeviceHash,
          detailsJson: JSON.stringify({ maturity }),
        });

        void sendDiagnosticCompletedEmail({
          buyerAccessId: record.id,
          buyerName: updated.buyerName,
          buyerEmail: updated.buyerEmail,
          globalIndex: maturity,
          bandLabel: String(input.diagnosis.level || "Consolidado"),
        });

        return sanitizeBuyerForClient(updated);
      }),

    requestReset: publicProcedure
      .input(z.object({ reason: z.string().min(5).max(1000) }))
      .mutation(async ({ ctx, input }) => {
        const { record, currentIp, currentDeviceHash, currentUserAgent } =
          await resolveBoundBuyerSession(ctx.req, ctx.res);

        const updated = await updateBuyerAccessById(record.id, {
          resetRequestedAt: new Date(),
          resetRequestReason: input.reason.trim(),
        });

        await insertSecurityAuditLog({
          buyerAccessId: record.id,
          emailAttempted: record.buyerEmail,
          eventType: "RESET_REQUESTED_BY_BUYER",
          severity: "INFO",
          ipAddress: currentIp,
          expectedIp: record.boundIp,
          userAgent: currentUserAgent,
          deviceHash: currentDeviceHash,
          expectedDeviceHash: record.boundDeviceHash,
          detailsJson: JSON.stringify({ reason: input.reason.trim() }),
        });

        await sendResetRequestEmails({
          buyerAccessId: record.id,
          buyerName: record.buyerName,
          buyerEmail: record.buyerEmail,
          reason: input.reason.trim(),
        });

        return sanitizeBuyerForClient(updated);
      }),

    logout: publicProcedure.mutation(({ ctx }) => {
      ctx.res.clearCookie(COOKIE_NAMES.buyerSession, {
        ...getSessionCookieOptions(ctx.req),
        maxAge: -1,
      });
      return { success: true } as const;
    }),
  }),

  admin: router({
    overview: adminProcedure.query(() => getAdminOverviewStats()),

    listBuyers: adminProcedure.query(async () => {
      const rows = await listBuyerAccesses();
      return rows.map((r) => ({
        id: r.id,
        hotmartTransactionId: r.hotmartTransactionId,
        hotmartEvent: r.hotmartEvent,
        productName: r.productName,
        buyerName: r.buyerName,
        buyerEmail: r.buyerEmail,
        buyerPhone: r.buyerPhone,
        accessStatus: r.accessStatus,
        boundIp: r.boundIp,
        boundDeviceHash: r.boundDeviceHash,
        boundUserAgent: r.boundUserAgent,
        boundAt: r.boundAt,
        lastAccessIp: r.lastAccessIp,
        lastAccessAt: r.lastAccessAt,
        suspiciousAttempts: r.suspiciousAttempts,
        currentPhase: r.currentPhase,
        completedAt: r.completedAt,
        resetRequestedAt: r.resetRequestedAt,
        resetRequestReason: r.resetRequestReason,
        resetCount: r.resetCount,
        lastResetByAdminAt: r.lastResetByAdminAt,
        termsAcceptedVersion: r.termsAcceptedVersion,
        termsAcceptedAt: r.termsAcceptedAt,
        abandonedReminder24hSentAt: r.abandonedReminder24hSentAt,
        abandonedReminder48hSentAt: r.abandonedReminder48hSentAt,
        createdAt: r.createdAt,
      }));
    }),

    createManualBuyer: adminProcedure
      .input(
        z.object({
          buyerName: z.string().min(2).max(200),
          buyerEmail: z.string().email().max(320),
          buyerPhone: z.string().max(64).optional(),
          transactionId: z.string().max(128).optional(),
          customPassword: z.string().max(64).optional(),
          sendEmails: z.boolean().default(true),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const customPass = input.customPassword?.trim();
        if (customPass && customPass.length < 4) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "A senha personalizada deve ter pelo menos 4 caracteres.",
          });
        }

        const plainPassword = customPass || generateRandomAccessPassword();
        const passwordHash = hashPassword(plainPassword);
        const customTx = input.transactionId?.trim();
        const txId =
          customTx ||
          `MANUAL-${Date.now()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

        const existing = customTx
          ? await getBuyerAccessByTransactionId(txId)
          : undefined;

        const buyerRecord = existing
          ? await updateBuyerAccessById(existing.id, {
              hotmartEvent: "MANUAL_ADMIN_RELEASE",
              buyerName: input.buyerName.trim(),
              buyerEmail: input.buyerEmail.trim().toLowerCase(),
              buyerPhone: input.buyerPhone?.trim() || existing.buyerPhone,
              passwordHash,
              passwordGeneratedAt: new Date(),
              accessStatus: "ACTIVE",
              activeSessionTokenHash: null,
            })
          : await createBuyerAccess({
              hotmartTransactionId: txId,
              hotmartEvent: "MANUAL_ADMIN_RELEASE",
              productName: "Diagnóstico ID360",
              buyerName: input.buyerName.trim(),
              buyerEmail: input.buyerEmail.trim().toLowerCase(),
              buyerPhone: input.buyerPhone?.trim() || null,
              passwordHash,
              accessStatus: "ACTIVE",
              currentPhase: "0",
            });

        await insertSecurityAuditLog({
          buyerAccessId: buyerRecord.id,
          emailAttempted: buyerRecord.buyerEmail,
          eventType: existing ? "MANUAL_ACCESS_UPDATED" : "MANUAL_ACCESS_CREATED",
          severity: "INFO",
          ipAddress: extractClientIp(ctx.req),
          userAgent: extractUserAgent(ctx.req),
          detailsJson: JSON.stringify({
            adminEmail: ctx.user.email,
            transactionId: txId,
            customPasswordUsed: Boolean(customPass),
          }),
        });

        let emailStatus: "SENT" | "SIMULATED_NO_API_KEY" | "FAILED" | "SKIPPED" =
          "SKIPPED";

        if (input.sendEmails) {
          const [, credResult] = await Promise.all([
            sendWelcomeOnboardingEmail({
              buyerAccessId: buyerRecord.id,
              buyerName: buyerRecord.buyerName,
              buyerEmail: buyerRecord.buyerEmail,
              transactionId: txId,
            }),
            sendAccessCredentialsEmail({
              buyerAccessId: buyerRecord.id,
              buyerName: buyerRecord.buyerName,
              buyerEmail: buyerRecord.buyerEmail,
              plainPassword,
            }),
          ]);
          emailStatus = credResult.status;
        }

        return {
          buyerAccessId: buyerRecord.id,
          buyerName: buyerRecord.buyerName,
          buyerEmail: buyerRecord.buyerEmail,
          buyerPhone: buyerRecord.buyerPhone,
          transactionId: txId,
          generatedPassword: plainPassword,
          emailStatus,
        };
      }),

    createManualBuyersBatch: adminProcedure
      .input(
        z.object({
          items: z
            .array(
              z.object({
                buyerName: z.string().min(2).max(200),
                buyerEmail: z.string().email().max(320),
                buyerPhone: z.string().max(64).optional(),
                transactionId: z.string().max(128).optional(),
              })
            )
            .min(1)
            .max(100),
          sendEmails: z.boolean().default(true),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const results: Array<{
          buyerAccessId: number;
          buyerName: string;
          buyerEmail: string;
          buyerPhone: string | null;
          transactionId: string;
          generatedPassword: string;
          emailStatus: "SENT" | "SIMULATED_NO_API_KEY" | "FAILED" | "SKIPPED";
        }> = [];

        const adminIp = extractClientIp(ctx.req);
        const adminUa = extractUserAgent(ctx.req);

        for (const item of input.items) {
          const plainPassword = generateRandomAccessPassword();
          const passwordHash = hashPassword(plainPassword);
          const customTx = item.transactionId?.trim();
          const txId =
            customTx ||
            `MANUAL-${Date.now()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

          const existing = customTx
            ? await getBuyerAccessByTransactionId(txId)
            : undefined;

          const buyerRecord = existing
            ? await updateBuyerAccessById(existing.id, {
                hotmartEvent: "MANUAL_BATCH_RELEASE",
                buyerName: item.buyerName.trim(),
                buyerEmail: item.buyerEmail.trim().toLowerCase(),
                buyerPhone: item.buyerPhone?.trim() || existing.buyerPhone,
                passwordHash,
                passwordGeneratedAt: new Date(),
                accessStatus: "ACTIVE",
                activeSessionTokenHash: null,
              })
            : await createBuyerAccess({
                hotmartTransactionId: txId,
                hotmartEvent: "MANUAL_BATCH_RELEASE",
                productName: "Diagnóstico ID360",
                buyerName: item.buyerName.trim(),
                buyerEmail: item.buyerEmail.trim().toLowerCase(),
                buyerPhone: item.buyerPhone?.trim() || null,
                passwordHash,
                accessStatus: "ACTIVE",
                currentPhase: "0",
              });

          await insertSecurityAuditLog({
            buyerAccessId: buyerRecord.id,
            emailAttempted: buyerRecord.buyerEmail,
            eventType: "MANUAL_BATCH_ACCESS_CREATED",
            severity: "INFO",
            ipAddress: adminIp,
            userAgent: adminUa,
            detailsJson: JSON.stringify({
              adminEmail: ctx.user.email,
              transactionId: txId,
              updatedExisting: Boolean(existing),
            }),
          });

          let emailStatus: "SENT" | "SIMULATED_NO_API_KEY" | "FAILED" | "SKIPPED" =
            "SKIPPED";

          if (input.sendEmails) {
            const [, credResult] = await Promise.all([
              sendWelcomeOnboardingEmail({
                buyerAccessId: buyerRecord.id,
                buyerName: buyerRecord.buyerName,
                buyerEmail: buyerRecord.buyerEmail,
                transactionId: txId,
              }),
              sendAccessCredentialsEmail({
                buyerAccessId: buyerRecord.id,
                buyerName: buyerRecord.buyerName,
                buyerEmail: buyerRecord.buyerEmail,
                plainPassword,
              }),
            ]);
            emailStatus = credResult.status;
          }

          results.push({
            buyerAccessId: buyerRecord.id,
            buyerName: buyerRecord.buyerName,
            buyerEmail: buyerRecord.buyerEmail,
            buyerPhone: buyerRecord.buyerPhone,
            transactionId: txId,
            generatedPassword: plainPassword,
            emailStatus,
          });
        }

        return {
          count: results.length,
          results,
        };
      }),

    resetBuyerDiagnostic: adminProcedure
      .input(z.object({ buyerAccessId: z.number().int().positive() }))
      .mutation(async ({ ctx, input }) => {
        const record = await getBuyerAccessById(input.buyerAccessId);
        if (!record) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Comprador não encontrado." });
        }

        const updated = await updateBuyerAccessById(record.id, {
          accessStatus: "ACTIVE",
          currentPhase: "0",
          draftAnswersJson: null,
          finalAnswersJson: null,
          finalDiagnosisJson: null,
          completedAt: null,
          resetRequestedAt: null,
          resetRequestReason: null,
          resetCount: record.resetCount + 1,
          lastResetByAdminAt: new Date(),
        });

        await insertSecurityAuditLog({
          buyerAccessId: record.id,
          emailAttempted: record.buyerEmail,
          eventType: "DIAGNOSTIC_RESET_BY_ADMIN",
          severity: "INFO",
          ipAddress: extractClientIp(ctx.req),
          userAgent: extractUserAgent(ctx.req),
          detailsJson: JSON.stringify({
            adminEmail: ctx.user.email,
            resetCount: updated.resetCount,
          }),
        });

        await sendDiagnosticResetApprovedEmail({
          buyerAccessId: record.id,
          buyerName: record.buyerName,
          buyerEmail: record.buyerEmail,
        });

        return { success: true, resetCount: updated.resetCount };
      }),

    unlockBuyerIpDevice: adminProcedure
      .input(z.object({ buyerAccessId: z.number().int().positive() }))
      .mutation(async ({ ctx, input }) => {
        const record = await getBuyerAccessById(input.buyerAccessId);
        if (!record) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Comprador não encontrado." });
        }

        await updateBuyerAccessById(record.id, {
          boundIp: null,
          boundDeviceHash: null,
          boundUserAgent: null,
          boundAt: null,
          activeSessionTokenHash: null,
        });

        await insertSecurityAuditLog({
          buyerAccessId: record.id,
          emailAttempted: record.buyerEmail,
          eventType: "IP_DEVICE_UNLOCKED_BY_ADMIN",
          severity: "INFO",
          ipAddress: extractClientIp(ctx.req),
          expectedIp: record.boundIp,
          userAgent: extractUserAgent(ctx.req),
          detailsJson: JSON.stringify({
            adminEmail: ctx.user.email,
            previousBoundIp: record.boundIp,
          }),
        });

        return { success: true };
      }),

    regenerateBuyerPassword: adminProcedure
      .input(
        z.object({
          buyerAccessId: z.number().int().positive(),
          customPassword: z.string().max(64).optional(),
          sendEmail: z.boolean().default(true),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const record = await getBuyerAccessById(input.buyerAccessId);
        if (!record) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Comprador não encontrado." });
        }

        const customPass = input.customPassword?.trim();
        if (customPass && customPass.length < 4) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "A senha personalizada deve ter pelo menos 4 caracteres.",
          });
        }

        const plainPassword = customPass || generateRandomAccessPassword();
        await updateBuyerAccessById(record.id, {
          passwordHash: hashPassword(plainPassword),
          passwordGeneratedAt: new Date(),
          activeSessionTokenHash: null,
        });

        await insertSecurityAuditLog({
          buyerAccessId: record.id,
          emailAttempted: record.buyerEmail,
          eventType: "PASSWORD_REGENERATED_BY_ADMIN",
          severity: "INFO",
          ipAddress: extractClientIp(ctx.req),
          userAgent: extractUserAgent(ctx.req),
          detailsJson: JSON.stringify({
            adminEmail: ctx.user.email,
            sendEmail: input.sendEmail,
          }),
        });

        let emailStatus: "SENT" | "SIMULATED_NO_API_KEY" | "FAILED" | "SKIPPED" =
          "SKIPPED";

        if (input.sendEmail) {
          const credResult = await sendAccessCredentialsEmail({
            buyerAccessId: record.id,
            buyerName: record.buyerName,
            buyerEmail: record.buyerEmail,
            plainPassword,
            isRegenerated: true,
          });
          emailStatus = credResult.status;
        }

        return {
          success: true,
          buyerName: record.buyerName,
          buyerEmail: record.buyerEmail,
          buyerPhone: record.buyerPhone,
          transactionId: record.hotmartTransactionId,
          generatedPassword: plainPassword,
          emailStatus,
        };
      }),

    setBuyerStatus: adminProcedure
      .input(
        z.object({
          buyerAccessId: z.number().int().positive(),
          status: z.enum(["ACTIVE", "BLOCKED"]),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const record = await getBuyerAccessById(input.buyerAccessId);
        if (!record) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Comprador não encontrado." });
        }

        await updateBuyerAccessById(record.id, {
          accessStatus: input.status,
          ...(input.status === "BLOCKED" ? { activeSessionTokenHash: null } : {}),
        });

        await insertSecurityAuditLog({
          buyerAccessId: record.id,
          emailAttempted: record.buyerEmail,
          eventType: "ACCESS_STATUS_CHANGED",
          severity: input.status === "BLOCKED" ? "WARN" : "INFO",
          ipAddress: extractClientIp(ctx.req),
          userAgent: extractUserAgent(ctx.req),
          detailsJson: JSON.stringify({
            adminEmail: ctx.user.email,
            newStatus: input.status,
          }),
        });

        return { success: true };
      }),

    listSecurityLogs: adminProcedure.query(() => listSecurityAuditLogs()),
    listEmailLogs: adminProcedure.query(() => listEmailLogs()),

    listBonusBooks: adminProcedure.query(async () => {
      const uploaded = await listBonusAssetsMetadata();
      const map = new Map(uploaded.map((u) => [u.slug, u]));
      return BONUS_BOOK_CATALOG.map((item) => {
        const asset = map.get(item.slug);
        return {
          ...item,
          available: Boolean(asset),
          fileName: asset?.fileName ?? null,
          sizeBytes: asset?.sizeBytes ?? null,
          storageProvider: asset?.storageProvider ?? null,
          updatedAt: asset?.updatedAt ?? null,
        };
      });
    }),

    uploadBonusBook: adminProcedure
      .input(
        z.object({
          slug: z.enum(["curando-almas-feridas", "escada-invisivel"]),
          fileName: z.string().min(3).max(200),
          base64Data: z.string().min(20),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const cleanBase64 = input.base64Data.replace(
          /^data:application\/pdf;base64,/,
          ""
        );
        const pdfBuffer = Buffer.from(cleanBase64, "base64");
        if (pdfBuffer.length < 5 || pdfBuffer.subarray(0, 5).toString("utf8") !== "%PDF-") {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "O arquivo enviado não é um PDF válido (%PDF-).",
          });
        }
        if (pdfBuffer.length > 25 * 1024 * 1024) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Tamanho máximo permitido por livro PDF é de 25 MB.",
          });
        }

        const saved = await storeBonusPdf({
          slug: input.slug,
          fileName: input.fileName,
          pdfBuffer,
        });

        await insertSecurityAuditLog({
          buyerAccessId: null,
          emailAttempted: ctx.user.email || "admin",
          eventType: "BONUS_PDF_UPLOADED",
          severity: "INFO",
          ipAddress: extractClientIp(ctx.req),
          userAgent: extractUserAgent(ctx.req),
          detailsJson: JSON.stringify({
            slug: input.slug,
            fileName: saved.fileName,
            sizeBytes: saved.sizeBytes,
            provider: saved.storageProvider,
          }),
        });

        return saved;
      }),

    runAbandonedRecovery: adminProcedure.mutation(async ({ ctx }) => {
      const result = await processAbandonedDiagnosticReminders();
      await insertSecurityAuditLog({
        buyerAccessId: null,
        emailAttempted: ctx.user.email || "admin",
        eventType: "ABANDONED_RECOVERY_MANUAL_RUN",
        severity: "INFO",
        ipAddress: extractClientIp(ctx.req),
        userAgent: extractUserAgent(ctx.req),
        detailsJson: JSON.stringify(result),
      });
      return result;
    }),

    sendTestEmail: adminProcedure
      .input(z.object({ toEmail: z.string().email() }))
      .mutation(({ input }) => sendAdminTestEmail(input.toEmail)),
  }),

  leads: router({
    create: adminProcedure
      .input(z.object({ answers: answersSchema, diagnosis: diagnosisSchema }))
      .mutation(async ({ input }) => {
        const { answers, diagnosis } = input;
        const name = String(answers.name || answers.participant || "Participante");
        const company = String(answers.company || "ID360");
        const whatsapp = String(answers.whatsapp || "Não informado");
        const email = answers.email ? String(answers.email) : null;
        const segment = answers.segment ? String(answers.segment) : "Desenvolvimento 360";
        const role = answers.role ? String(answers.role) : null;
        const objective = Array.isArray(answers.objective)
          ? answers.objective.join(", ")
          : answers.objective
            ? String(answers.objective)
            : "Método ID360";
        const challenge = Array.isArray(answers.challenge)
          ? answers.challenge.join(", ")
          : answers.challenge
            ? String(answers.challenge)
            : diagnosis.focusSummary
              ? String(diagnosis.focusSummary)
              : null;

        const maturity =
          typeof diagnosis.maturity === "number"
            ? Math.round(diagnosis.maturity)
            : typeof diagnosis.averageScore === "number"
              ? Math.round(diagnosis.averageScore)
              : 50;
        const level = diagnosis.level ? String(diagnosis.level) : "Concluído";
        const temperature = diagnosis.temperature ? String(diagnosis.temperature) : "Morno";
        const priority = diagnosis.priority ? String(diagnosis.priority) : "Média";
        const recommendation = diagnosis.segment
          ? String(diagnosis.segment)
          : diagnosis.recommendation
            ? String(diagnosis.recommendation)
            : "Autoconhecimento e Liderança";

        const created = await insertLead({
          name,
          company,
          segment,
          role,
          whatsapp,
          email,
          objective,
          challenge,
          maturity,
          level,
          temperature,
          priority,
          recommendation,
          answersJson: JSON.stringify(answers),
          diagnosisJson: JSON.stringify(diagnosis),
        });
        return { ...created, saved: true };
      }),
    list: adminProcedure.query(() => listLeads()),
  }),
});

export type AppRouter = typeof appRouter;

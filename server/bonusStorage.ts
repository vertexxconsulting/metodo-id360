import { GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import type { Express, Request, Response } from "express";
import { jwtVerify, SignJWT } from "jose";
import { BONUS_BOOK_CATALOG } from "../shared/legal";
import {
  getBonusAssetWithPayload,
  insertSecurityAuditLog,
  upsertBonusAsset,
} from "./db";
import { extractClientIp, extractUserAgent } from "./security";
import { ENV } from "./_core/env";

const SIGNED_TTL_SECONDS = 300; // 5 minutes

function isS3Configured(): boolean {
  return Boolean(
    ENV.awsEndpointUrlS3 &&
      ENV.awsAccessKeyId &&
      ENV.awsSecretAccessKey &&
      ENV.bonusS3Bucket
  );
}

function createS3Client(): S3Client {
  return new S3Client({
    endpoint: ENV.awsEndpointUrlS3,
    region: ENV.awsRegion || "us-east-1",
    forcePathStyle: true,
    credentials: {
      accessKeyId: ENV.awsAccessKeyId,
      secretAccessKey: ENV.awsSecretAccessKey,
    },
  });
}

function getSigningSecret() {
  return new TextEncoder().encode(ENV.cookieSecret);
}

export async function storeBonusPdf(params: {
  slug: string;
  fileName: string;
  pdfBuffer: Buffer;
}) {
  const catalogItem = BONUS_BOOK_CATALOG.find((b) => b.slug === params.slug);
  const title = catalogItem?.title ?? params.slug;
  const safeFileName = params.fileName.replace(/[^a-zA-Z0-9._-]/g, "_");

  if (isS3Configured()) {
    const s3 = createS3Client();
    const s3Key = `bonus-books/${params.slug}/${Date.now()}-${safeFileName}`;
    await s3.send(
      new PutObjectCommand({
        Bucket: ENV.bonusS3Bucket,
        Key: s3Key,
        Body: params.pdfBuffer,
        ContentType: "application/pdf",
      })
    );

    return upsertBonusAsset({
      slug: params.slug,
      title,
      fileName: safeFileName,
      mimeType: "application/pdf",
      sizeBytes: params.pdfBuffer.length,
      storageProvider: "s3",
      s3Key,
      contentBase64: null,
    });
  }

  return upsertBonusAsset({
    slug: params.slug,
    title,
    fileName: safeFileName,
    mimeType: "application/pdf",
    sizeBytes: params.pdfBuffer.length,
    storageProvider: "postgres",
    s3Key: null,
    contentBase64: params.pdfBuffer.toString("base64"),
  });
}

export async function createFiveMinuteBonusDownloadUrl(params: {
  slug: string;
  buyerAccessId: number;
  boundIp: string;
}): Promise<{ url: string; expiresInSeconds: number }> {
  const asset = await getBonusAssetWithPayload(params.slug);
  if (!asset) {
    throw new Error("Livro bônus ainda não foi carregado no sistema.");
  }

  if (asset.storageProvider === "s3" && asset.s3Key && isS3Configured()) {
    const s3 = createS3Client();
    const signed = await getSignedUrl(
      s3,
      new GetObjectCommand({
        Bucket: ENV.bonusS3Bucket,
        Key: asset.s3Key,
        ResponseContentDisposition: `attachment; filename="${asset.fileName}"`,
      }),
      { expiresIn: SIGNED_TTL_SECONDS }
    );
    return { url: signed, expiresInSeconds: SIGNED_TTL_SECONDS };
  }

  const exp = Math.floor(Date.now() / 1000) + SIGNED_TTL_SECONDS;
  const token = await new SignJWT({
    purpose: "bonus_download",
    slug: params.slug,
    buyerAccessId: params.buyerAccessId,
    boundIp: params.boundIp,
  })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setExpirationTime(exp)
    .sign(getSigningSecret());

  return {
    url: `/api/bonus/download?token=${encodeURIComponent(token)}`,
    expiresInSeconds: SIGNED_TTL_SECONDS,
  };
}

export function registerBonusDownloadRoute(app: Express) {
  app.get("/api/bonus/download", async (req: Request, res: Response) => {
    const token = typeof req.query.token === "string" ? req.query.token : "";
    const clientIp = extractClientIp(req);
    const userAgent = extractUserAgent(req);

    if (!token) {
      res.status(400).send("Token de download ausente.");
      return;
    }

    try {
      const { payload } = await jwtVerify(token, getSigningSecret(), {
        algorithms: ["HS256"],
      });

      if (payload.purpose !== "bonus_download") {
        res.status(403).send("Token inválido.");
        return;
      }

      const slug = String(payload.slug || "");
      const buyerAccessId = Number(payload.buyerAccessId || 0);
      const expectedIp = String(payload.boundIp || "");

      if (expectedIp && expectedIp !== clientIp) {
        await insertSecurityAuditLog({
          buyerAccessId: buyerAccessId || null,
          emailAttempted: `buyer#${buyerAccessId}`,
          eventType: "BONUS_LINK_IP_MISMATCH_BLOCKED",
          severity: "CRITICAL",
          ipAddress: clientIp,
          expectedIp,
          userAgent,
          detailsJson: JSON.stringify({ slug }),
        });
        res
          .status(403)
          .send(
            "Link exclusivo bloqueado: endereço IP diferente do titular autorizado."
          );
        return;
      }

      const asset = await getBonusAssetWithPayload(slug);
      if (!asset || !asset.contentBase64) {
        res.status(404).send("Arquivo PDF não encontrado.");
        return;
      }

      const pdfBuffer = Buffer.from(asset.contentBase64, "base64");
      res.setHeader("Content-Type", asset.mimeType || "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${asset.fileName}"`
      );
      res.setHeader("Cache-Control", "private, no-store, max-age=0");
      res.status(200).send(pdfBuffer);
    } catch {
      res
        .status(403)
        .send(
          "Link expirado (validade de 5 minutos) ou inválido. Gere um novo link dentro do seu painel."
        );
    }
  });
}

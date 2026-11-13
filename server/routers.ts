import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { adminProcedure, publicProcedure, router } from "./_core/trpc";
import { getAppSettings, insertLead, listLeads, saveAppSettings } from "./db";
import { systemRouter } from "./_core/systemRouter";

const answersSchema = z.record(z.string(), z.any());
const diagnosisSchema = z.record(z.string(), z.any());

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user || {
      id: 1,
      openId: "mock",
      name: "Local Admin",
      email: "admin@local.com",
      loginMethod: "mock",
      role: "admin",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date()
    }),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  settings: router({
    get: publicProcedure.query(() => getAppSettings()),
    updateWhatsapp: adminProcedure
      .input(z.object({ whatsappNumber: z.string().max(32) }))
      .mutation(({ input }) => saveAppSettings(input.whatsappNumber.trim())),
  }),

  leads: router({
    create: publicProcedure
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
          : answers.objective ? String(answers.objective) : "Método ID360";
        const challenge = Array.isArray(answers.challenge)
          ? answers.challenge.join(", ")
          : answers.challenge ? String(answers.challenge) : (diagnosis.focusSummary ? String(diagnosis.focusSummary) : null);
        
        const maturity = typeof diagnosis.maturity === "number" ? Math.round(diagnosis.maturity) : (
          typeof diagnosis.averageScore === "number" ? Math.round(diagnosis.averageScore) : 50
        );
        const level = diagnosis.level ? String(diagnosis.level) : "Concluído";
        const temperature = diagnosis.temperature ? String(diagnosis.temperature) : "Morno";
        const priority = diagnosis.priority ? String(diagnosis.priority) : "Média";
        const recommendation = diagnosis.segment ? String(diagnosis.segment) : (
          diagnosis.recommendation ? String(diagnosis.recommendation) : "Autoconhecimento e Liderança"
        );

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

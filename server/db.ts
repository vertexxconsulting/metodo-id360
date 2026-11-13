import { desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { appSettings, InsertLead, InsertUser, leads, users } from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;
let _client: postgres.Sql | null = null;

export async function getDb() {
  if (!_db && process.env.POSTGRES_URL) {
    try {
      _client = postgres(process.env.POSTGRES_URL);
      _db = drizzle(_client);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) return;

  const values: InsertUser = { openId: user.openId };
  const updateSet: Record<string, unknown> = {};
  const textFields = ["name", "email", "loginMethod"] as const;

  for (const field of textFields) {
    const value = user[field];
    if (value !== undefined) {
      values[field] = value ?? null;
      updateSet[field] = value ?? null;
    }
  }

  if (user.lastSignedIn !== undefined) {
    values.lastSignedIn = user.lastSignedIn;
    updateSet.lastSignedIn = user.lastSignedIn;
  }
  if (user.role !== undefined) {
    values.role = user.role;
    updateSet.role = user.role;
  } else if (user.openId === ENV.ownerOpenId) {
    values.role = "admin";
    updateSet.role = "admin";
  }
  if (!values.lastSignedIn) values.lastSignedIn = new Date();
  if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();

  await db.insert(users).values(values).onConflictDoUpdate({
    target: users.openId,
    set: updateSet
  });
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result[0];
}

// In-memory fallback storage
let _mockSettings = { id: 1, whatsappNumber: "" };
let _mockLeads: Array<InsertLead & { id: number; createdAt: Date }> = [];
let _nextLeadId = 1;

export async function getAppSettings() {
  try {
    const db = await getDb();
    if (db) {
      const result = await db.select().from(appSettings).limit(1);
      if (result[0]) return result[0];
    }
  } catch (err) {
    console.warn("[Database] Using in-memory settings:", err);
  }
  return _mockSettings;
}

export async function saveAppSettings(whatsappNumber: string) {
  try {
    const db = await getDb();
    if (db) {
      const existing = await db.select({ id: appSettings.id }).from(appSettings).limit(1);
      if (existing[0]) {
        await db.update(appSettings).set({ whatsappNumber }).where(eq(appSettings.id, existing[0].id));
      } else {
        await db.insert(appSettings).values({ whatsappNumber });
      }
      return getAppSettings();
    }
  } catch (err) {
    console.warn("[Database] Saving settings to memory:", err);
  }
  _mockSettings.whatsappNumber = whatsappNumber;
  return _mockSettings;
}

export async function insertLead(lead: InsertLead) {
  try {
    const db = await getDb();
    if (db) {
      const result = await db.insert(leads).values(lead).returning({ id: leads.id });
      return { id: Number(result[0].id) };
    }
  } catch (err) {
    console.warn("[Database] Saving lead to memory fallback:", err);
  }
  const id = _nextLeadId++;
  const record = { ...lead, id, createdAt: new Date() };
  _mockLeads.unshift(record);
  return { id };
}

export async function listLeads() {
  try {
    const db = await getDb();
    if (db) {
      return await db.select().from(leads).orderBy(desc(leads.createdAt)).limit(250);
    }
  } catch (err) {
    console.warn("[Database] Listing leads from memory fallback:", err);
  }
  return _mockLeads;
}

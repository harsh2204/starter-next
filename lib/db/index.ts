import {
  getDatabaseType,
  getDatabaseUrl,
  getLocalSqlitePath,
  getTursoAuthToken,
  type DatabaseType,
} from "./config";
import { drizzle as drizzleLibsql } from "drizzle-orm/libsql";
import { createClient } from "@libsql/client";
import * as userSchema from "./schema/user";

export type { DatabaseType };
export { getDatabaseType, getDatabaseUrl, getLocalSqlitePath, getTursoAuthToken };

type TursoDb = ReturnType<typeof drizzleLibsql>;
type BunSqliteDb = ReturnType<typeof import("drizzle-orm/bun-sqlite").drizzle>;
type BetterSqliteDb = ReturnType<typeof import("drizzle-orm/better-sqlite3").drizzle>;
type AppDb = TursoDb | BunSqliteDb | BetterSqliteDb;

let _db: AppDb | null = null;

function isBun(): boolean {
  if (typeof (globalThis as unknown as { Bun?: unknown }).Bun !== "undefined")
    return true;
  const proc = process as NodeJS.Process & { versions?: { bun?: string } };
  return Boolean(proc.versions?.bun);
}

function createTursoDb(): TursoDb {
  const client = createClient({
    url: getDatabaseUrl("turso"),
    authToken: getTursoAuthToken(),
  });
  return drizzleLibsql(client, { schema: userSchema });
}

async function createLocalDbNode(): Promise<BetterSqliteDb> {
  const { default: Database } = await import("better-sqlite3");
  const { drizzle } = await import("drizzle-orm/better-sqlite3");
  const sqlite = new Database(getLocalSqlitePath());
  return drizzle(sqlite, { schema: userSchema });
}

async function createLocalDb(): Promise<AppDb> {
  if (isBun()) {
    const { Database } = await import("bun:sqlite");
    const { drizzle } = await import("drizzle-orm/bun-sqlite");
    const sqlite = new Database(getLocalSqlitePath());
    return drizzle(sqlite, { schema: userSchema });
  }
  return createLocalDbNode();
}

export async function getDb(): Promise<AppDb> {
  if (!_db) {
    const type = getDatabaseType();
    if (type === "turso") {
      _db = createTursoDb();
    } else {
      if (process.env.NEXT_PHASE === "phase_production_build" && !isBun()) {
        _db = createTursoDb();
      } else {
        _db = await createLocalDb();
      }
    }
  }
  if (!_db) throw new Error("Database not initialized");
  return _db;
}

/** Provider for better-auth drizzle adapter (always sqlite). */
export function getDbProvider(): "sqlite" {
  return "sqlite";
}

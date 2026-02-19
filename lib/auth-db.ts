/**
 * DB used only by better-auth. Node-compatible (better-sqlite3 or Turso).
 * Use getDb() from ./db for app features (bun:sqlite when running with Bun).
 */
import {
  getDatabaseType,
  getDatabaseUrl,
  getLocalSqlitePath,
  getTursoAuthToken,
} from "./db/config";
import { drizzle } from "drizzle-orm/libsql";
import { createClient } from "@libsql/client";
import Database from "better-sqlite3";
import { drizzle as drizzleSqlite } from "drizzle-orm/better-sqlite3";
import * as schema from "./db/schema/user";

type Db =
  | ReturnType<typeof drizzle>
  | ReturnType<typeof drizzleSqlite>;

let _authDb: Db | null = null;

function isBun(): boolean {
  if (typeof (globalThis as unknown as { Bun?: unknown }).Bun !== "undefined")
    return true;
  const proc = process as NodeJS.Process & { versions?: { bun?: string } };
  return Boolean(proc.versions?.bun);
}

function createAuthTurso(): Db {
  const client = createClient({
    url: getDatabaseUrl("turso"),
    authToken: getTursoAuthToken(),
  });
  return drizzle(client, { schema });
}

function createAuthLocal(): Db {
  const sqlite = new Database(getLocalSqlitePath());
  return drizzleSqlite(sqlite, { schema });
}

export function getAuthDb(): Db {
  if (!_authDb) {
    const type = getDatabaseType();
    if (type === "turso") {
      _authDb = createAuthTurso();
    } else {
      if (
        process.env.NEXT_PHASE === "phase_production_build" &&
        !isBun()
      ) {
        _authDb = createAuthTurso();
      } else {
        _authDb = createAuthLocal();
      }
    }
  }
  if (!_authDb) throw new Error("Auth DB not initialized");
  return _authDb;
}

export function getAuthDbProvider(): "sqlite" {
  return "sqlite";
}

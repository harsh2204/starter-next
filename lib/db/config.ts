/**
 * Database type: local (bun:sqlite) or turso (remote SQLite).
 * Default is local (bun:sqlite). Set DATABASE_TYPE explicitly, or it is inferred from env:
 * - TURSO_DATABASE_URL (and TURSO_AUTH_TOKEN) → turso
 * - else → local (bun:sqlite)
 */
export type DatabaseType = "local" | "turso";

const DATABASE_TYPE_ENV = "DATABASE_TYPE";
const DATABASE_URL_ENV = "DATABASE_URL";
const TURSO_DATABASE_URL_ENV = "TURSO_DATABASE_URL";
const TURSO_AUTH_TOKEN_ENV = "TURSO_AUTH_TOKEN";

export function getDatabaseType(): DatabaseType {
  const explicit = process.env[DATABASE_TYPE_ENV];
  if (explicit === "local" || explicit === "turso") {
    return explicit;
  }
  if (process.env[TURSO_DATABASE_URL_ENV]) {
    return "turso";
  }
  return "local";
}

/** File path for local SQLite (bun:sqlite). Defaults to ./data/local.sqlite. */
export function getLocalSqlitePath(): string {
  const url = process.env[DATABASE_URL_ENV];
  if (url?.startsWith("file:")) {
    return url.slice(5).trim();
  }
  return process.env.DATABASE_PATH ?? "./data/local.sqlite";
}

const BUILD_PLACEHOLDER_TURSO = "libsql://placeholder.turso.io";

export function getDatabaseUrl(type: DatabaseType): string {
  switch (type) {
    case "local":
      return getLocalSqlitePath();
    case "turso": {
      const u = process.env[TURSO_DATABASE_URL_ENV];
      if (!u && process.env.NEXT_PHASE === "phase_production_build") {
        return BUILD_PLACEHOLDER_TURSO;
      }
      return u ?? BUILD_PLACEHOLDER_TURSO;
    }
  }
}

export function getTursoAuthToken(): string | undefined {
  return process.env[TURSO_AUTH_TOKEN_ENV];
}

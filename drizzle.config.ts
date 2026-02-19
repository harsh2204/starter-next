import { defineConfig } from "drizzle-kit";

const databaseType =
  process.env.DATABASE_TYPE ??
  (process.env.TURSO_DATABASE_URL ? "turso" : "local");

const isTurso = databaseType === "turso";

export default defineConfig(
  isTurso
    ? {
        schema: "./lib/db/schema/user/*.ts",
        out: "./drizzle",
        dialect: "turso",
        dbCredentials: {
          url:
            process.env.TURSO_DATABASE_URL ?? "libsql://placeholder.turso.io",
          authToken: process.env.TURSO_AUTH_TOKEN,
        },
      }
    : {
        schema: "./lib/db/schema/user/*.ts",
        out: "./drizzle",
        dialect: "sqlite",
        dbCredentials: {
          url: process.env.DATABASE_URL?.startsWith("file:")
            ? process.env.DATABASE_URL
            : `file:${process.env.DATABASE_PATH ?? "./data/local.sqlite"}`,
        },
      }
);

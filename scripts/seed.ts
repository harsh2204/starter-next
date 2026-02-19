/**
 * Seed the database. Run with: bun run seed
 * Uses the same DB as the app (local SQLite or Turso per .env).
 * Bun loads .env automatically; for Node run with dotenv or set env.
 */
import { and, eq } from "drizzle-orm";
import { getDb } from "../lib/db";
import * as schema from "../lib/db/schema/user";
import { ensureRolesExist } from "../lib/profile";
import { ROLES, ROLE_IDS } from "../lib/roles";

async function seed() {
  const db = await getDb();

  await ensureRolesExist();
  const users = await db.select().from(schema.user);
  console.log("Database connected. Existing users:", users.length);

  const existingUserRoles = await db.select().from(schema.userRole);
  const userIdsWithRole = new Set(existingUserRoles.map((r) => r.userId));
  for (const u of users) {
    if (!userIdsWithRole.has(u.id)) {
      await db.insert(schema.userRole).values({
        userId: u.id,
        roleId: ROLE_IDS[ROLES.USER],
      });
      console.log("Assigned default role to user:", u.email);
    }
  }

  const firstUser = users[0];
  if (firstUser) {
    const adminAssignments = await db
      .select()
      .from(schema.userRole)
      .where(
        and(
          eq(schema.userRole.userId, firstUser.id),
          eq(schema.userRole.roleId, ROLE_IDS[ROLES.ADMIN])
        )
      );
    if (adminAssignments.length === 0) {
      await db.insert(schema.userRole).values({
        userId: firstUser.id,
        roleId: ROLE_IDS[ROLES.ADMIN],
      });
      console.log("Assigned admin role to first user:", firstUser.email);
    }
  }

  console.log("Seed complete.");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});

import { eq } from "drizzle-orm";
import { getDb } from "./db";
import { profile, role, userRole } from "./db/schema/user";
import { ROLES, DEFAULT_ROLE, ROLE_IDS } from "./roles";
import { ensurePermissionsAndRoleMappings } from "./permissions-db";

export async function ensureRolesExist() {
  const db = await getDb();
  const existing = await db.select().from(role);
  const existingIds = new Set(existing.map((r) => r.id));
  const toInsert: { id: string; name: string }[] = [];
  if (!existingIds.has(ROLE_IDS[ROLES.ADMIN]))
    toInsert.push({ id: ROLE_IDS[ROLES.ADMIN], name: ROLES.ADMIN });
  if (!existingIds.has(ROLE_IDS[ROLES.USER]))
    toInsert.push({ id: ROLE_IDS[ROLES.USER], name: ROLES.USER });
  if (toInsert.length > 0) {
    await db.insert(role).values(toInsert);
  }
  await ensurePermissionsAndRoleMappings();
}

export async function ensureUserProfileAndRole(userId: string) {
  const db = await getDb();
  await ensureRolesExist();

  const [profileRows, existingUserRoles] = await Promise.all([
    db.select().from(profile).where(eq(profile.userId, userId)).limit(1),
    db.select().from(userRole).where(eq(userRole.userId, userId)).limit(1),
  ]);

  if (profileRows.length === 0) {
    await db.insert(profile).values({ userId });
  }
  if (existingUserRoles.length === 0) {
    await db.insert(userRole).values({ userId, roleId: ROLE_IDS[DEFAULT_ROLE] });
  }
}

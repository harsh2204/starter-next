import { cache } from "react";
import { headers } from "next/headers";
import { eq } from "drizzle-orm";
import { auth } from "./auth";
import { getDb } from "./db";
import { profile, role, userRole } from "./db/schema/user";
import type { SessionWithRoles, RoleName } from "./rbac";

async function getSessionWithProfileAndRolesImpl(): Promise<SessionWithRoles | null> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session?.user) return null;

  const db = await getDb();
  const [profileRows, roleRows] = await Promise.all([
    db
      .select()
      .from(profile)
      .where(eq(profile.userId, session.user.id))
      .limit(1),
    db
      .select()
      .from(userRole)
      .innerJoin(role, eq(userRole.roleId, role.id))
      .where(eq(userRole.userId, session.user.id)),
  ]);

  const roles: RoleName[] = roleRows
    .map((r) => r.role.name as RoleName)
    .filter((n): n is RoleName => n === "admin" || n === "user");

  const profileRow = profileRows[0] ?? null;

  return {
    userId: session.user.id,
    email: session.user.email ?? "",
    name: session.user.name ?? "",
    image: session.user.image ?? null,
    profile:
      profileRow != null
        ? {
            displayName: profileRow.displayName,
            bio: profileRow.bio,
            avatarUrl: profileRow.avatarUrl,
          }
        : null,
    roles,
  };
}

/** Request-scoped cache: dedupes session load within the same request. */
export const getSessionWithProfileAndRoles = cache(getSessionWithProfileAndRolesImpl);

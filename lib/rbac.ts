/**
 * Role-based access control. Roles and permissions are stored in app DB.
 * Use getSessionWithProfileAndRoles() for session + profile + roles.
 * Use userHasPermission() / requirePermission() for DB-backed permission checks.
 */

import { eq, and } from "drizzle-orm";
import { getDb } from "./db";
import { userRole, rolePermission, permission } from "./db/schema/user";
import type { PermissionName } from "./permissions";
import type { RoleName } from "./roles";

export {
  ROLES,
  DEFAULT_ROLE,
  ROLE_IDS,
  type RoleName,
} from "./roles";

export interface SessionWithRoles {
  userId: string;
  email: string;
  name: string;
  image: string | null;
  profile: {
    displayName: string | null;
    bio: string | null;
    avatarUrl: string | null;
  } | null;
  roles: RoleName[];
}

export function hasRole(
  sessionWithRoles: SessionWithRoles | null,
  role: RoleName
): boolean {
  if (!sessionWithRoles) return false;
  return sessionWithRoles.roles.includes(role);
}

export function hasAnyRole(
  sessionWithRoles: SessionWithRoles | null,
  allowedRoles: RoleName[]
): boolean {
  if (!sessionWithRoles) return false;
  return allowedRoles.some((r) => sessionWithRoles.roles.includes(r));
}

export function requireRole(
  sessionWithRoles: SessionWithRoles | null,
  allowedRoles: RoleName[]
): asserts sessionWithRoles is SessionWithRoles {
  if (!sessionWithRoles) {
    throw new Error("Unauthorized");
  }
  if (!hasAnyRole(sessionWithRoles, allowedRoles)) {
    throw new Error("Forbidden");
  }
}

/**
 * Check permission via DB: user's roles → role_permission → permission.name.
 */
export async function userHasPermission(
  userId: string,
  permissionName: PermissionName
): Promise<boolean> {
  const db = await getDb();
  const rows = await db
    .select()
    .from(userRole)
    .innerJoin(rolePermission, eq(userRole.roleId, rolePermission.roleId))
    .innerJoin(permission, eq(rolePermission.permissionId, permission.id))
    .where(
      and(eq(userRole.userId, userId), eq(permission.name, permissionName))
    )
    .limit(1);
  return rows.length > 0;
}

/**
 * Require that the session user has the given permission (checked in DB).
 * @throws "Unauthorized" if no session, "Forbidden" if missing permission
 */
export async function requirePermission(
  session: SessionWithRoles | null,
  permissionName: PermissionName
): Promise<void> {
  if (!session) {
    throw new Error("Unauthorized");
  }
  const allowed = await userHasPermission(session.userId, permissionName);
  if (!allowed) {
    throw new Error("Forbidden");
  }
}

"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { user, profile, role, userRole } from "@/lib/db/schema/user";
import { getSessionWithProfileAndRoles } from "@/lib/session";
import { requirePermission } from "@/lib/rbac";
import { ROLES, ROLE_IDS, type RoleName } from "@/lib/roles";
import { PERMISSIONS } from "@/lib/permissions";
import { AUTH_ERROR_FORBIDDEN } from "@/lib/auth-errors";

export type AdminUserRow = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  displayName: string | null;
  bio: string | null;
  avatarUrl: string | null;
  roles: string[];
};

export async function getAdminUsers(): Promise<
  { ok: true; users: AdminUserRow[] } | { ok: false; error: string }
> {
  let session;
  try {
    session = await getSessionWithProfileAndRoles();
    await requirePermission(session, PERMISSIONS.ADMIN_USERS_READ);
  } catch {
    return { ok: false, error: AUTH_ERROR_FORBIDDEN };
  }

  const db = await getDb();
  const [usersWithProfiles, roleRows] = await Promise.all([
    db.select().from(user).leftJoin(profile, eq(user.id, profile.userId)),
    db.select().from(userRole).innerJoin(role, eq(userRole.roleId, role.id)),
  ]);

  const rolesByUser = new Map<string, string[]>();
  for (const r of roleRows) {
    const list = rolesByUser.get(r.user_role.userId) ?? [];
    list.push(r.role.name);
    rolesByUser.set(r.user_role.userId, list);
  }

  const list = usersWithProfiles.map((u) => ({
    id: u.user.id,
    name: u.user.name,
    email: u.user.email,
    image: u.user.image,
    displayName: u.profile?.displayName ?? null,
    bio: u.profile?.bio ?? null,
    avatarUrl: u.profile?.avatarUrl ?? null,
    roles: rolesByUser.get(u.user.id) ?? [],
  }));

  return { ok: true, users: list };
}

const updateUserRoleSchema = z.object({
  userId: z.string().min(1, "User ID required"),
  roleName: z.enum([ROLES.ADMIN, ROLES.USER]),
});

export async function updateUserRole(
  userId: string,
  roleName: RoleName
): Promise<{ ok: true; role: string } | { ok: false; error: string }> {
  let session;
  try {
    session = await getSessionWithProfileAndRoles();
    await requirePermission(session, PERMISSIONS.ADMIN_USERS_WRITE);
  } catch {
    return { ok: false, error: AUTH_ERROR_FORBIDDEN };
  }

  const parsed = updateUserRoleSchema.safeParse({ userId, roleName });
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.flatten().formErrors[0] ?? "Invalid input",
    };
  }

  const db = await getDb();
  const roleId = ROLE_IDS[parsed.data.roleName];

  await db.delete(userRole).where(eq(userRole.userId, parsed.data.userId));
  await db.insert(userRole).values({ userId: parsed.data.userId, roleId });

  revalidatePath("/admin/users");

  return { ok: true, role: parsed.data.roleName };
}

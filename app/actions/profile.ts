"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { profile as profileTable } from "@/lib/db/schema/user";
import { getSessionWithProfileAndRoles } from "@/lib/session";
import { ensureUserProfileAndRole } from "@/lib/profile";
import { requirePermission } from "@/lib/rbac";
import { PERMISSIONS } from "@/lib/permissions";
import { AUTH_ERROR_UNAUTHORIZED, AUTH_ERROR_FORBIDDEN } from "@/lib/auth-errors";

export type ProfileData = {
  displayName: string | null;
  bio: string | null;
  avatarUrl: string | null;
  createdAt?: Date;
  updatedAt?: Date;
};

export async function getProfile(): Promise<
  { ok: true; profile: ProfileData } | { ok: false; error: string }
> {
  const session = await getSessionWithProfileAndRoles();
  if (!session) {
    return { ok: false, error: AUTH_ERROR_UNAUTHORIZED };
  }
  await ensureUserProfileAndRole(session.userId);
  try {
    await requirePermission(session, PERMISSIONS.PROFILE_READ);
  } catch {
    return { ok: false, error: AUTH_ERROR_FORBIDDEN };
  }

  const db = await getDb();
  const rows = await db
    .select()
    .from(profileTable)
    .where(eq(profileTable.userId, session.userId))
    .limit(1);

  const row = rows[0];
  if (!row) {
    return { ok: false, error: "Profile not found" };
  }
  return {
    ok: true,
    profile: {
      displayName: row.displayName,
      bio: row.bio,
      avatarUrl: row.avatarUrl,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    },
  };
}

export type UpdateProfileInput = {
  displayName?: string;
  bio?: string;
  avatarUrl?: string;
};

const updateProfileSchema = z.object({
  displayName: z.string().max(128).optional(),
  bio: z.string().max(500).optional(),
  avatarUrl: z.string().url().optional().or(z.literal("")),
});

export async function updateProfile(
  updates: UpdateProfileInput
): Promise<
  { ok: true; profile: ProfileData } | { ok: false; error: string }
> {
  const session = await getSessionWithProfileAndRoles();
  if (!session) {
    return { ok: false, error: AUTH_ERROR_UNAUTHORIZED };
  }
  try {
    await requirePermission(session, PERMISSIONS.PROFILE_WRITE);
  } catch {
    return { ok: false, error: AUTH_ERROR_FORBIDDEN };
  }

  const parsed = updateProfileSchema.safeParse(updates);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.flatten().formErrors[0] ?? "Invalid input" };
  }

  const payload: { displayName?: string; bio?: string; avatarUrl?: string } = {};
  if (parsed.data.displayName !== undefined) payload.displayName = parsed.data.displayName;
  if (parsed.data.bio !== undefined) payload.bio = parsed.data.bio;
  if (parsed.data.avatarUrl !== undefined && parsed.data.avatarUrl !== "")
    payload.avatarUrl = parsed.data.avatarUrl;

  if (Object.keys(payload).length === 0) {
    return { ok: false, error: "No fields to update" };
  }

  const db = await getDb();
  await db
    .update(profileTable)
    .set(payload)
    .where(eq(profileTable.userId, session.userId));

  revalidatePath("/profile");

  const rows = await db
    .select()
    .from(profileTable)
    .where(eq(profileTable.userId, session.userId))
    .limit(1);

  const r = rows[0];
  return {
    ok: true,
    profile: r
      ? {
          displayName: r.displayName,
          bio: r.bio,
          avatarUrl: r.avatarUrl,
          createdAt: r.createdAt,
          updatedAt: r.updatedAt,
        }
      : {
          displayName: null,
          bio: null,
          avatarUrl: null,
        },
  };
}

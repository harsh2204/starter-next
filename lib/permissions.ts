/**
 * Application permissions. Single source of truth for all permission names.
 * Stored in DB (permission table) and granted to roles via role_permission.
 * Use these constants for DB-backed permission checks.
 */

export const PERMISSIONS = {
  PROFILE_READ: "profile:read",
  PROFILE_WRITE: "profile:write",
  ADMIN_USERS_READ: "admin:users:read",
  ADMIN_USERS_WRITE: "admin:users:write",
} as const;

export type PermissionName = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

/** Stable IDs for permission rows in DB (used for role_permission FK). */
export const PERMISSION_IDS: Record<PermissionName, string> = {
  [PERMISSIONS.PROFILE_READ]: "perm_profile_read",
  [PERMISSIONS.PROFILE_WRITE]: "perm_profile_write",
  [PERMISSIONS.ADMIN_USERS_READ]: "perm_admin_users_read",
  [PERMISSIONS.ADMIN_USERS_WRITE]: "perm_admin_users_write",
};

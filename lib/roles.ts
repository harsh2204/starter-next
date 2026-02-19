/**
 * Role definitions and mapping of roles to permissions.
 * DB must be kept in sync with these mappings (role + role_permission rows).
 */

import type { PermissionName } from "./permissions";
import { PERMISSIONS } from "./permissions";

export const ROLES = {
  ADMIN: "admin",
  USER: "user",
} as const;

export type RoleName = (typeof ROLES)[keyof typeof ROLES];

export const DEFAULT_ROLE = ROLES.USER;

/** Stable IDs for role rows in DB. */
export const ROLE_IDS: Record<RoleName, string> = {
  [ROLES.ADMIN]: "role_admin",
  [ROLES.USER]: "role_user",
};

/**
 * Permissions granted to each role. Source of truth for syncing role_permission in DB.
 */
export const ROLE_PERMISSIONS: Record<RoleName, PermissionName[]> = {
  [ROLES.USER]: [PERMISSIONS.PROFILE_READ, PERMISSIONS.PROFILE_WRITE],
  [ROLES.ADMIN]: [
    PERMISSIONS.PROFILE_READ,
    PERMISSIONS.PROFILE_WRITE,
    PERMISSIONS.ADMIN_USERS_READ,
    PERMISSIONS.ADMIN_USERS_WRITE,
  ],
};

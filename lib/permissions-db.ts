/**
 * Keeps permission and role-permission mappings in sync with lib/permissions and lib/roles.
 * Call ensurePermissionsAndRoleMappings() on startup or in seed so the DB is the source for checks.
 */

import { eq } from "drizzle-orm";
import { getDb } from "./db";
import { permission, role, rolePermission } from "./db/schema/user";
import { PERMISSIONS, PERMISSION_IDS } from "./permissions";
import { ROLE_IDS, ROLE_PERMISSIONS } from "./roles";

export async function ensurePermissionsAndRoleMappings(): Promise<void> {
  const db = await getDb();

  const existingPerms = await db.select().from(permission);
  const existingPermIds = new Set(existingPerms.map((p) => p.id));

  const allPermEntries = Object.entries(PERMISSION_IDS) as [string, string][];
  const toInsertPerms = allPermEntries.filter(([, id]) => !existingPermIds.has(id));
  if (toInsertPerms.length > 0) {
    await db.insert(permission).values(
      toInsertPerms.map(([name, id]) => ({ id, name }))
    );
  }

  const existingRoles = await db.select().from(role);
  const existingRoleIds = new Set(existingRoles.map((r) => r.id));
  const roleIdsToSync = (Object.keys(ROLE_IDS) as Array<keyof typeof ROLE_IDS>).filter((id) =>
    existingRoleIds.has(ROLE_IDS[id])
  );

  const existingRp = await db.select().from(rolePermission);
  const rpKey = (roleId: string, permId: string) => `${roleId}:${permId}`;
  const existingRpSet = new Set(existingRp.map((r) => rpKey(r.roleId, r.permissionId)));

  const toInsertRp: { roleId: string; permissionId: string }[] = [];
  for (const roleName of roleIdsToSync) {
    const roleId = ROLE_IDS[roleName];
    const permNames = ROLE_PERMISSIONS[roleName];
    for (const permName of permNames) {
      const permId = PERMISSION_IDS[permName];
      if (!existingRpSet.has(rpKey(roleId, permId))) {
        toInsertRp.push({ roleId, permissionId: permId });
        existingRpSet.add(rpKey(roleId, permId));
      }
    }
  }

  if (toInsertRp.length > 0) {
    await db.insert(rolePermission).values(toInsertRp);
  }
}

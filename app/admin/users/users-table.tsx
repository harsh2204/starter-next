"use client";

import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ROLES } from "@/lib/roles";
import { updateUserRole } from "@/app/actions/admin";
import type { AdminUserRow } from "@/app/actions/admin";

export function UsersTable({ initialUsers }: { initialUsers: AdminUserRow[] }) {
  const [users, setUsers] = useState<AdminUserRow[]>(initialUsers);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  async function onRoleChange(userId: string, role: string) {
    setUpdatingId(userId);
    try {
      const result = await updateUserRole(userId, role as "admin" | "user");
      if (result.ok) {
        setUsers((prev) =>
          prev.map((u) => (u.id === userId ? { ...u, roles: [role] } : u))
        );
      }
    } finally {
      setUpdatingId(null);
    }
  }

  if (users.length === 0) {
    return <p className="text-muted-foreground text-sm">No users.</p>;
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>User</TableHead>
          <TableHead>Email</TableHead>
          <TableHead>Display name</TableHead>
          <TableHead>Role</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {users.map((u) => (
          <TableRow key={u.id}>
            <TableCell>
              <span className="font-medium">{u.name}</span>
            </TableCell>
            <TableCell className="text-muted-foreground">{u.email}</TableCell>
            <TableCell>{u.displayName ?? "—"}</TableCell>
            <TableCell>
              <Select
                value={u.roles[0] ?? ROLES.USER}
                onValueChange={(value) => onRoleChange(u.id, value)}
                disabled={updatingId === u.id}
              >
                <SelectTrigger className="w-[120px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ROLES.USER}>User</SelectItem>
                  <SelectItem value={ROLES.ADMIN}>Admin</SelectItem>
                </SelectContent>
              </Select>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

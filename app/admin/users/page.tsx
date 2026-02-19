import { getAdminUsers } from "@/app/actions/admin";
import { UsersTable } from "./users-table";

export default async function AdminUsersPage() {
  const result = await getAdminUsers();
  const users = result.ok ? result.users : [];

  return (
    <div>
      <h1 className="font-serif font-semibold tracking-tight text-foreground text-2xl mb-6">
        Users
      </h1>
      <UsersTable initialUsers={users} />
    </div>
  );
}

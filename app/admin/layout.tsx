import { redirect } from "next/navigation";
import Link from "next/link";
import { getSessionWithProfileAndRoles } from "@/lib/session";
import { userHasPermission } from "@/lib/rbac";
import { PERMISSIONS } from "@/lib/permissions";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSessionWithProfileAndRoles();
  if (!session) {
    redirect("/?signin=1");
  }
  const canAccessAdmin = await userHasPermission(
    session.userId,
    PERMISSIONS.ADMIN_USERS_READ
  );
  if (!canAccessAdmin) {
    redirect("/");
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="absolute inset-0 -z-10 bg-atmosphere" aria-hidden />
      <header className="border-b border-border/50 bg-background/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
          <nav className="flex items-center gap-4">
            <Link
              href="/admin"
              className="text-muted-foreground hover:text-foreground text-sm font-medium"
            >
              Admin
            </Link>
            <Link
              href="/admin/users"
              className="text-muted-foreground hover:text-foreground text-sm font-medium"
            >
              Users
            </Link>
          </nav>
          <Link
            href="/"
            className="text-muted-foreground hover:text-foreground text-sm"
          >
            Back to site
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-8">{children}</main>
    </div>
  );
}

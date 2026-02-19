import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function AdminPage() {
  return (
    <div>
      <h1 className="font-serif font-semibold tracking-tight text-foreground text-2xl mb-4">
        Admin
      </h1>
      <p className="text-muted-foreground mb-6">
        Manage users and roles.
      </p>
      <Button asChild>
        <Link href="/admin/users">Manage users</Link>
      </Button>
    </div>
  );
}

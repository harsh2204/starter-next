import { redirect } from "next/navigation";
import { getProfile } from "@/app/actions/profile";
import { isAuthError } from "@/lib/auth-errors";
import { ProfileForm } from "./profile-form";

export default async function ProfilePage() {
  const result = await getProfile();
  if (!result.ok) {
    if (isAuthError(result.error)) {
      redirect("/?signin=1");
    }
    redirect("/");
  }

  const profile = result.profile;
  return (
    <div className="min-h-screen bg-background">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_80%_50%_at_50%_0%,oklch(0.78_0.16_75/0.06),transparent)]" aria-hidden />
      <div className="mx-auto max-w-2xl px-6 py-16">
        <h1 className="font-serif font-semibold tracking-tight text-foreground text-2xl mb-6">
          Profile
        </h1>
        <ProfileForm
          initialDisplayName={profile.displayName ?? ""}
          initialBio={profile.bio ?? ""}
          initialAvatarUrl={profile.avatarUrl ?? ""}
        />
      </div>
    </div>
  );
}

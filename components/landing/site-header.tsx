"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { LoginDialog } from "./login-dialog";
import { SignupDialog } from "./signup-dialog";
import { authClient } from "@/lib/auth-client";

export function SiteHeader({
  isAdmin,
}: {
  isAdmin?: boolean;
}) {
  const [loginOpen, setLoginOpen] = useState(false);
  const [signupOpen, setSignupOpen] = useState(false);
  const { data: session, isPending } = authClient.useSession();

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-40 border-b border-border/50 bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link
            href="/"
            className="font-serif font-semibold tracking-tight text-foreground no-underline transition-opacity hover:opacity-80"
          >
            Starter
          </Link>
          <nav className="flex items-center gap-3">
            {isPending ? (
              <span className="text-muted-foreground text-sm">Loading…</span>
            ) : session?.user ? (
              <div className="flex items-center gap-3">
                <Link
                  href="/profile"
                  className="text-muted-foreground hover:text-foreground text-sm"
                >
                  Profile
                </Link>
                {isAdmin && (
                  <Link
                    href="/admin"
                    className="text-muted-foreground hover:text-foreground text-sm"
                  >
                    Admin
                  </Link>
                )}
                <span className="text-muted-foreground text-sm">
                  {session.user.name}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => authClient.signOut()}
                >
                  Sign out
                </Button>
              </div>
            ) : (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setLoginOpen(true)}
                >
                  Log in
                </Button>
                <Button size="sm" onClick={() => setSignupOpen(true)}>
                  Sign up
                </Button>
              </>
            )}
          </nav>
        </div>
      </header>
      <LoginDialog open={loginOpen} onOpenChange={setLoginOpen} />
      <SignupDialog open={signupOpen} onOpenChange={setSignupOpen} />
    </>
  );
}

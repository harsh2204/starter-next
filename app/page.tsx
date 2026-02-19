import Link from "next/link";
import { ArrowRight, Shield, Zap, Layers } from "lucide-react";
import { SiteHeader } from "@/components/landing/site-header";
import { Button } from "@/components/ui/button";
import { getSessionWithProfileAndRoles } from "@/lib/session";
import { hasRole, ROLES } from "@/lib/rbac";

export default async function Home() {
  const session = await getSessionWithProfileAndRoles();
  const isAdmin = hasRole(session, ROLES.ADMIN);
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader isAdmin={isAdmin} />
      <main className="pt-16">
        <section className="relative overflow-hidden border-b border-border/50">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_100%_80%_at_50%_-30%,oklch(0.78_0.16_75/0.18),transparent_50%)]" />
          <div className="absolute inset-0 -z-10 bg-atmosphere" aria-hidden />
          <div className="mx-auto max-w-6xl px-6 py-28 sm:py-36 lg:py-44">
            <div className="mx-auto max-w-2xl text-center">
              <h1 className="font-serif font-semibold tracking-tight text-foreground text-4xl sm:text-5xl lg:text-6xl animate-reveal-up reveal-delay-1">
                Build faster with a solid foundation
              </h1>
              <p className="mt-6 text-lg text-muted-foreground leading-8 animate-reveal-up reveal-delay-2">
                Next.js, Drizzle, and better-auth wired up and ready. Focus on
                your product, not boilerplate.
              </p>
              <div className="mt-10 flex flex-wrap items-center justify-center gap-4 animate-reveal-up reveal-delay-3">
                <Button size="lg" asChild className="transition-transform hover:scale-[1.02]">
                  <Link href="#features">
                    See what&apos;s included
                    <ArrowRight className="ml-2 size-4" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild className="transition-transform hover:scale-[1.02]">
                  <Link href="https://github.com" target="_blank" rel="noopener noreferrer">
                    View on GitHub
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="mx-auto max-w-6xl px-6 py-20 sm:py-28">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-serif font-semibold tracking-tight text-foreground text-3xl sm:text-4xl">
              Everything you need to ship
            </h2>
            <p className="mt-4 text-muted-foreground text-lg">
              Authentication, database, and UI components ready out of the box.
            </p>
          </div>
          <div className="mx-auto mt-16 grid max-w-4xl gap-8 sm:grid-cols-3">
            {[
              {
                icon: Shield,
                title: "Auth ready",
                description:
                  "better-auth with email/password, sessions, and Drizzle. Add OAuth and 2FA when you need them.",
                delay: "reveal-delay-1",
              },
              {
                icon: Zap,
                title: "Type-safe DB",
                description:
                  "Drizzle ORM with SQLite/Turso. Run migrations with drizzle-kit and keep schema in code.",
                delay: "reveal-delay-2",
              },
              {
                icon: Layers,
                title: "shadcn/ui",
                description:
                  "Accessible, customizable components. Dialogs, forms, and layout primitives included.",
                delay: "reveal-delay-3",
              },
            ].map(({ icon: Icon, title, description, delay }) => (
              <div
                key={title}
                className={`rounded-xl border border-border/80 bg-card p-6 shadow-sm transition-all duration-300 hover:border-primary/30 hover:shadow-md hover:shadow-primary/5 animate-reveal-up ${delay}`}
              >
                <div className="flex size-11 items-center justify-center rounded-lg bg-primary/15 text-primary">
                  <Icon className="size-5" />
                </div>
                <h3 className="mt-4 font-serif font-semibold text-foreground">{title}</h3>
                <p className="mt-2 text-muted-foreground text-sm leading-6">{description}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="relative border-t border-border/50 bg-gradient-to-b from-muted/20 to-background">
          <div className="mx-auto max-w-6xl px-6 py-20 sm:py-28">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="font-serif font-semibold tracking-tight text-foreground text-3xl sm:text-4xl">
                Ready to build?
              </h2>
              <p className="mt-4 text-muted-foreground text-lg">
                Sign up or log in from the header and start from a clean slate.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <Button size="lg" asChild className="transition-transform hover:scale-[1.02]">
                  <Link href="/">
                    Get started
                    <ArrowRight className="ml-2 size-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        <footer className="border-t border-border/50 py-8">
          <div className="mx-auto max-w-6xl px-6 text-center text-muted-foreground text-sm">
            Next.js starter with Drizzle and better-auth
          </div>
        </footer>
      </main>
    </div>
  );
}

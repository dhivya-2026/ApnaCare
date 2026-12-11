import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Sparkle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EcosystemAppsCards } from "@/components/site/EcosystemAppsCards";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/login/")({
  head: () =>
    seo(
      "Welcome to LifeSakhi — Unified Authentication Portal",
      "Sign in to your LifeSakhi account. Access dedicated standalone portals for families, Saha care attendants, partners, and administrators.",
      { canonical: "https://apna-care.vercel.app/login" }
    ),
  component: LoginPage,
});

function LoginPage() {
  return (
    <div className="relative overflow-hidden bg-background py-16 md:py-24">
      <div className="container-page max-w-6xl mx-auto space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary-soft/80 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-primary">
            <Sparkle className="size-3.5 fill-primary" />
            ACCESS YOUR LIFESAKHI PORTAL
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-display font-semibold text-foreground tracking-tight">
            Welcome to LifeSakhi
          </h1>
          <p className="text-muted-foreground text-sm sm:text-base leading-relaxed">
            Sign in via Get Started for automatic role routing, or select your dedicated LifeSakhi portal below.
          </p>
          <div className="pt-2">
            <Button asChild size="lg" variant="warm" className="rounded-full font-semibold">
              <Link to="/get-started">
                Sign In to Your Portal
                <ArrowRight className="size-4 ml-1.5" />
              </Link>
            </Button>
          </div>
        </div>

        <EcosystemAppsCards />

        <div className="rounded-2xl bg-secondary/40 p-4 border border-border/60 text-center max-w-xl mx-auto text-xs text-muted-foreground">
          Protected by unified authentication and role-based access control.
        </div>
      </div>
    </div>
  );
}

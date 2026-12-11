import { Link } from "@tanstack/react-router";
import { ArrowRight, Layers, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EcosystemAppsCards } from "@/components/site/EcosystemAppsCards";

export function ConnectedEcosystemSection() {
  return (
    <section
      id="digital-ecosystem"
      aria-labelledby="connected-ecosystem-heading"
      className="section-spacing border-t border-border bg-background scroll-mt-20"
    >
      <div className="container-page space-y-10">
        {/* Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="eyebrow text-wine inline-flex items-center gap-1.5">
              <Layers className="size-3.5" />
              LifeSakhi Applications
            </span>
            <h2
              id="connected-ecosystem-heading"
              className="mt-2 font-display text-fluid-section font-semibold text-foreground"
            >
              One ecosystem. Different ways to make a difference.
            </h2>
            <p className="mt-2 text-sm sm:text-base text-muted-foreground">
              Explore dedicated portals crafted for families seeking care, Saha care companions, collaborating organisations, and authorised operations teams.
            </p>
          </div>
          <Button asChild variant="warm" className="rounded-full font-semibold shrink-0 self-start md:self-auto">
            <Link to="/get-started">
              Sign In or Register
              <ArrowRight className="size-4 ml-1.5" />
            </Link>
          </Button>
        </div>

        {/* Four Specialised Application Portals */}
        <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-2xs space-y-6">
          <EcosystemAppsCards compact />

          <div className="pt-4 border-t border-border/80 flex flex-wrap items-center justify-center gap-2 text-xs text-muted-foreground text-center">
            <ShieldCheck className="size-4 text-primary shrink-0" />
            <span>
              One unified LifeSakhi account with role-verified access across Customer, Saha, Partner, and Operations portals.
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

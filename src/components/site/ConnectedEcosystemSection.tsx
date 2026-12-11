import { Link } from "@tanstack/react-router";
import { ArrowRight, Database, Globe, Layers } from "lucide-react";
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
              Connected Digital Architecture
            </span>
            <h2
              id="connected-ecosystem-heading"
              className="mt-2 font-display text-fluid-section font-semibold text-foreground"
            >
              One ecosystem. Different ways to make a difference.
            </h2>
            <p className="mt-2 text-sm sm:text-base text-muted-foreground">
              The public website introduces families, Sahas, and organisations—connecting seamlessly into four specialised, independently deployed applications powered by one shared Supabase backend.
            </p>
          </div>
          <Button asChild variant="warm" className="rounded-full font-semibold shrink-0 self-start md:self-auto">
            <Link to="/get-started">
              Open Central Get Started Hub
              <ArrowRight className="size-4 ml-1.5" />
            </Link>
          </Button>
        </div>

        {/* Visual Architecture Flow Diagram */}
        <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-2xs">
          <div className="flex flex-col items-center text-center gap-5">
            {/* Top Node: Digital Presence */}
            <div className="inline-flex items-center gap-2.5 rounded-2xl border border-primary/30 bg-primary text-primary-foreground px-5 py-3 shadow-soft">
              <Globe className="size-4 text-gold" />
              <div className="text-left">
                <p className="text-[10px] font-bold uppercase tracking-widest text-primary-foreground/75">
                  Central Discovery Gateway
                </p>
                <p className="font-display text-sm sm:text-base font-semibold">
                  LifeSakhi Digital Presence (apna-care.vercel.app)
                </p>
              </div>
            </div>

            {/* Connecting Vertical Stem */}
            <div className="h-6 w-0.5 bg-gradient-to-b from-primary to-border" aria-hidden />

            {/* 4 Standalone Application Cards */}
            <div className="w-full text-left">
              <EcosystemAppsCards compact />
            </div>

            {/* Connecting Vertical Stem to Backend */}
            <div className="h-6 w-0.5 bg-gradient-to-b from-border to-wine" aria-hidden />

            {/* Bottom Node: Shared Supabase Backend */}
            <div className="inline-flex items-center gap-3 rounded-2xl border border-wine/30 bg-wine-soft px-5 py-3 text-wine">
              <Database className="size-4 shrink-0" />
              <p className="text-xs sm:text-sm font-semibold">
                Shared Supabase Backend · Single Identity, Row-Level Security, Service Catalogue &amp; Audit Trail
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { Users, HeartHandshake, ShieldCheck, Building2, ArrowRight, UserPlus, LogIn, Sparkle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { seo } from "@/lib/seo";
import {
  getCustomerAppUrl,
  getSahaAppUrl,
  getAdminAppUrl,
  getPartnerAppUrl,
} from "@/lib/ecosystemApps";

export const Route = createFileRoute("/login/")({
  head: () =>
    seo(
      "Welcome to LifeSakhi — Unified Authentication Portal",
      "Sign in to your LifeSakhi account. Access dedicated standalone portals for families, Saha care attendants, administrators, and ecosystem partners.",
      { canonical: "https://apna-care.vercel.app/login" }
    ),
  component: LoginPage,
});

function LoginPage() {
  return (
    <div className="relative overflow-hidden bg-background py-16 md:py-24">
      <div className="container-page max-w-6xl mx-auto space-y-12">
        {/* Portal Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary-soft/80 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-primary">
            <Sparkle className="size-3.5 fill-primary" />
            ACCESS YOUR LIFESAKHI PORTAL
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-display font-semibold text-foreground tracking-tight">
            Welcome to LifeSakhi
          </h1>
          <p className="text-muted-foreground text-sm sm:text-base leading-relaxed">
            Choose your dedicated LifeSakhi application below. All portals share one secure central identity.
          </p>
        </div>

        {/* 4 Distinct Standalone Application Cards */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {/* Card 1: Customer Application */}
          <div className="card-soft p-7 flex flex-col justify-between border-border/80 hover:border-primary/50 hover:shadow-lift transition-all duration-300">
            <div className="space-y-5">
              <div className="size-14 rounded-2xl bg-primary-soft text-primary grid place-items-center">
                <Users className="size-7" />
              </div>
              <div className="space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
                  For Families &amp; Care Seekers
                </span>
                <h2 className="text-2xl font-display font-semibold text-foreground">Customer App</h2>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  Book care services, manage family beneficiaries, track assigned Sahas, and view invoices.
                </p>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-border space-y-3">
              <Button asChild variant="warm" className="w-full justify-between font-semibold shadow-soft">
                <a href={getCustomerAppUrl("/login")}>
                  <span>Customer Login</span>
                  <LogIn className="size-4" />
                </a>
              </Button>
              <Button asChild variant="outline" className="w-full justify-between font-medium">
                <a href={getCustomerAppUrl("/register")}>
                  <span>Create Account</span>
                  <UserPlus className="size-4" />
                </a>
              </Button>
            </div>
          </div>

          {/* Card 2: Saha Attendant Application */}
          <div className="card-soft p-7 flex flex-col justify-between border-border/80 hover:border-primary/50 hover:shadow-lift transition-all duration-300">
            <div className="space-y-5">
              <div className="size-14 rounded-2xl bg-emerald-500/10 text-emerald-600 grid place-items-center">
                <HeartHandshake className="size-7" />
              </div>
              <div className="space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">
                  For Verified Caregivers
                </span>
                <h2 className="text-2xl font-display font-semibold text-foreground">Saha App</h2>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  Manage availability, accept duty assignments, record GPS shift attendance, and track payouts.
                </p>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-border space-y-3">
              <Button asChild variant="default" className="w-full justify-between font-semibold shadow-soft bg-emerald-700 hover:bg-emerald-800 text-white">
                <a href={getSahaAppUrl("/login")}>
                  <span>Saha Login</span>
                  <LogIn className="size-4" />
                </a>
              </Button>
              <Button asChild variant="outline" className="w-full justify-between font-medium">
                <a href={getSahaAppUrl("/register")}>
                  <span>Register as Saha</span>
                  <ArrowRight className="size-4" />
                </a>
              </Button>
            </div>
          </div>

          {/* Card 3: Admin Command Centre */}
          <div className="card-soft p-7 flex flex-col justify-between border-border/80 hover:border-primary/50 hover:shadow-lift transition-all duration-300">
            <div className="space-y-5">
              <div className="size-14 rounded-2xl bg-amber-500/10 text-amber-600 grid place-items-center">
                <ShieldCheck className="size-7" />
              </div>
              <div className="space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                  Operations &amp; Oversight
                </span>
                <h2 className="text-2xl font-display font-semibold text-foreground">Admin App</h2>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  Central command centre for booking allocation, Saha verification, finance, and audit governance.
                </p>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-border space-y-3">
              <Button asChild variant="outline" className="w-full justify-between font-semibold border-amber-600/30 text-amber-900 dark:text-amber-300 hover:bg-amber-500/10">
                <a href={getAdminAppUrl("/login")}>
                  <span>Admin Login</span>
                  <LogIn className="size-4" />
                </a>
              </Button>
              <p className="text-[11px] text-center text-muted-foreground">
                Provisioned administrative roles only. No self-registration.
              </p>
            </div>
          </div>

          {/* Card 4: Partner Portal */}
          <div className="card-soft p-7 flex flex-col justify-between border-border/80 hover:border-primary/50 hover:shadow-lift transition-all duration-300">
            <div className="space-y-5">
              <div className="size-14 rounded-2xl bg-sky-500/10 text-sky-700 grid place-items-center">
                <Building2 className="size-7" />
              </div>
              <div className="space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-sky-700">
                  NGOs, Hospitals &amp; Institutions
                </span>
                <h2 className="text-2xl font-display font-semibold text-foreground">Partner Portal</h2>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  Submit candidate and care referrals, manage MoUs, and track collaborative impact.
                </p>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-border space-y-3">
              <Button asChild variant="default" className="w-full justify-between font-semibold bg-sky-700 hover:bg-sky-800 text-white">
                <a href={getPartnerAppUrl("/login")}>
                  <span>Partner Login</span>
                  <LogIn className="size-4" />
                </a>
              </Button>
              <Button asChild variant="outline" className="w-full justify-between font-medium">
                <a href={getPartnerAppUrl("/register")}>
                  <span>Register Organisation</span>
                  <ArrowRight className="size-4" />
                </a>
              </Button>
            </div>
          </div>
        </div>

        {/* Security & Reassurance note */}
        <div className="rounded-2xl bg-secondary/40 p-4 border border-border/60 text-center max-w-xl mx-auto text-xs text-muted-foreground">
          Protected by central Supabase authentication, role-based access control, and strict Row Level Security.
        </div>
      </div>
    </div>
  );
}

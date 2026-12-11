import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Award,
  BadgeCheck,
  HeartHandshake,
  Info,
  Languages,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SAHA_BRAND } from "@/data/sahaBrand";
import { ATTENDANTS } from "@/data/site";

import hero1 from "@/assets/hero-1.jpg";
import hero2 from "@/assets/hero-2.jpg";
import hero6 from "@/assets/hero-6.jpg";

export function SahaShowcaseSection() {
  const representativeProfiles = ATTENDANTS.slice(0, 3);

  return (
    <section
      id="saha-experience"
      aria-labelledby="saha-showcase-heading"
      className="section-spacing border-t border-border bg-card scroll-mt-20"
    >
      <div className="container-page space-y-12">
        {/* Split Editorial Introduction */}
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="eyebrow text-terracotta inline-flex items-center gap-1.5">
              <HeartHandshake className="size-3.5" />
              Saha Workforce &amp; Dignity
            </span>
            <h2
              id="saha-showcase-heading"
              className="font-display text-fluid-section font-semibold text-foreground"
            >
              Meet the people behind your peace of mind.
            </h2>
            <p className="text-fluid-body text-muted-foreground leading-relaxed">
              Every Saha is a trained, vetted care companion building dignified, transparent livelihood while supporting Indian families through elderly living, hospital bedside recovery, postnatal wellness, and safe transit.
            </p>

            {/* Dual Journey Entry Points: Find Support vs Become a Saha */}
            <div className="grid gap-4 sm:grid-cols-2 pt-2">
              <div className="rounded-2xl border border-border bg-background p-5 flex flex-col justify-between space-y-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
                    Journey 01 · For Families
                  </span>
                  <h3 className="mt-1 font-display text-lg font-semibold text-foreground">
                    Find Verified Support
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                    Match with screened Saha companions fluent in regional South Indian languages and verified care competencies.
                  </p>
                </div>
                <Button asChild size="sm" variant="warm" className="rounded-full w-full justify-between">
                  <Link to="/booking">
                    <span>Find Support</span>
                    <ArrowRight className="size-3.5" />
                  </Link>
                </Button>
              </div>

              <div className="rounded-2xl border border-primary/25 bg-primary-soft/35 p-5 flex flex-col justify-between space-y-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-wine">
                    Journey 02 · For Women Caregivers
                  </span>
                  <h3 className="mt-1 font-display text-lg font-semibold text-foreground">
                    Join as a Saha
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                    Gain structured geriatric &amp; bedside training, official vetting credentials, and predictable monthly compensation.
                  </p>
                </div>
                <Button asChild size="sm" variant="default" className="rounded-full w-full justify-between">
                  <Link to="/become-an-attendant">
                    <span>Become a Saha</span>
                    <ArrowRight className="size-3.5" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>

          {/* Authentic South Indian Visual Grid */}
          <div className="lg:col-span-6 grid grid-cols-12 gap-3.5">
            <div className="col-span-7 overflow-hidden rounded-3xl border border-border bg-muted shadow-soft">
              <img
                src={hero2}
                alt="LifeSakhi Saha care professional supporting patient comfort with attentiveness"
                className="aspect-[4/5] w-full object-cover"
                loading="lazy"
              />
            </div>
            <div className="col-span-5 flex flex-col gap-3.5">
              <div className="overflow-hidden rounded-3xl border border-border bg-muted shadow-soft">
                <img
                  src={hero6}
                  alt="Compassionate Saha companion offering dignified assistance"
                  className="aspect-square w-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="flex-1 rounded-3xl border border-border bg-primary p-5 text-primary-foreground flex flex-col justify-between">
                <ShieldCheck className="size-6 text-gold" />
                <div>
                  <p className="font-display text-lg font-semibold leading-snug">
                    5-Stage Screening &amp; Training
                  </p>
                  <p className="mt-1 text-xs text-primary-foreground/80">
                    Government Photo ID verification, police filings, address checks &amp; skills review prior to placement.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Representative Saha Role Showcase (Truthfully Labeled per CLM-002) */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="eyebrow">Illustrative Care Specialist Roles</span>
              <h3 className="mt-1 font-display text-xl sm:text-2xl font-semibold text-foreground">
                Verified Competencies &amp; Multilingual Familiarity
              </h3>
            </div>
            <Button asChild variant="outline" size="sm" className="rounded-full">
              <Link to="/safety">
                Inspect 5-Stage Verification Standards
                <ArrowRight className="size-3.5 ml-1" />
              </Link>
            </Button>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {representativeProfiles.map((profile, idx) => (
              <article
                key={profile.id}
                className="rounded-3xl border border-border bg-background p-6 shadow-2xs flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <img
                        src={[hero1, hero2, hero6][idx] || hero1}
                        alt={`Representative ${profile.role} role illustration`}
                        className="size-12 rounded-2xl object-cover border border-border"
                        loading="lazy"
                      />
                      <div>
                        <p className="font-display text-base font-semibold text-foreground">
                          {profile.name}
                        </p>
                        <p className="text-xs text-primary font-medium">{profile.role}</p>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-muted-foreground leading-relaxed">{profile.bio}</p>

                  <div className="flex flex-wrap gap-1.5">
                    {profile.certifications.map((cert) => (
                      <span
                        key={cert}
                        className="rounded-full border border-border bg-card px-2.5 py-0.5 text-[11px] font-medium text-foreground"
                      >
                        {cert}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-border space-y-2 text-xs">
                  <div className="flex items-center gap-1.5 text-primary font-semibold">
                    <BadgeCheck className="size-4 shrink-0" />
                    <span>{profile.verification}</span>
                  </div>
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <Languages className="size-3.5" />
                      {profile.languages.join(", ")}
                    </span>
                    <span className="font-semibold text-foreground">{profile.city} Cluster</span>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Transparent Disclaimers (CLM-002 & CLM-004) */}
          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-2xl border border-border bg-secondary/40 p-4 text-xs text-muted-foreground flex items-start gap-2.5">
              <Info className="size-4 text-primary shrink-0 mt-0.5" />
              <p>
                <strong>Representative Care Specialist Profiles:</strong> Profiles illustrate verified caregiver roles, certifications, and regional clusters. Actual assigned Saha profiles with verification dossiers are shared with customers upon booking confirmation inside the Customer App.
              </p>
            </div>
            <div className="rounded-2xl border border-amber-600/25 bg-amber-500/10 p-4 text-xs text-amber-950 dark:text-amber-200 flex items-start gap-2.5">
              <Award className="size-4 text-amber-700 dark:text-amber-300 shrink-0 mt-0.5" />
              <p>
                <strong>Clinical vs Saha Boundary:</strong> {SAHA_BRAND.clinicalBoundaryNotice}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

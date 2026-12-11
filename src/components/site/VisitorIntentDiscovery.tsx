import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Building2,
  Compass,
  Cpu,
  Heart,
  HeartHandshake,
  Info,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";

export interface VisitorJourneyOption {
  id: string;
  badge: string;
  title: string;
  headline: string;
  description: string;
  highlights: string[];
  primaryLabel: string;
  primaryTo: string;
  secondaryLabel: string;
  secondaryTo: string;
  icon: React.ElementType;
  accentBg: string;
  accentText: string;
  accentBorder: string;
}

export const VISITOR_JOURNEYS: VisitorJourneyOption[] = [
  {
    id: "need-support",
    badge: "Families & Care Seekers",
    title: "I need support for my family.",
    headline: "Trusted in-home, bedside, nursing & maternal care tailored to your family.",
    description:
      "Connect with police-verified Saha care companions and licensed GNM/B.Sc nurses for ageing parents, hospital recovery, newborn support, or safe assisted transit across South India.",
    highlights: [
      "Elderly care, hospital bedside vigil, registered nursing & postnatal support",
      "Transparent day/shift rates with 18% GST tax invoices & zero agency markups",
      "Priority 90-minute cluster standby backup in active operating cities",
    ],
    primaryLabel: "Request Care Assistance",
    primaryTo: "/booking",
    secondaryLabel: "Browse Service Catalogue",
    secondaryTo: "/services",
    icon: Heart,
    accentBg: "bg-terracotta/12",
    accentText: "text-terracotta",
    accentBorder: "border-terracotta/30",
  },
  {
    id: "explore-opportunities",
    badge: "Skills, Growth & Technology",
    title: "I want to explore opportunities.",
    headline: "Vocational empowerment, life-stage development & connected care technology.",
    description:
      "Discover skill-building pathways for young women, community development programmes, and assisted-living technologies designed to support independence across every stage of life.",
    highlights: [
      "Explore our 6-stage framework from early childhood through senior dignity",
      "Discover Women Self-Help Group (SHG) upskilling and financial agency pathways",
      "Evaluate Remote Patient Monitoring, wearables & privacy-safe home sensors",
    ],
    primaryLabel: "Explore Life Stages",
    primaryTo: "/life-stages",
    secondaryLabel: "Explore Assisted Living Tech",
    secondaryTo: "/offerings/assisted-living-technology",
    icon: Cpu,
    accentBg: "bg-wine-soft",
    accentText: "text-wine",
    accentBorder: "border-wine/25",
  },
  {
    id: "collaborate",
    badge: "Hospitals, NGOs, SHGs & CSR",
    title: "I want to collaborate.",
    headline: "Partner with LifeSakhi to scale dignified care, workforce readiness & community impact.",
    description:
      "We work alongside hospitals, women's Self-Help Groups, nursing institutions, NGOs, and corporate CSR teams to expand verified care delivery and women's employment.",
    highlights: [
      "Dedicated Partner Portal for workforce nominations, capacity & settlements",
      "Hospital post-discharge transition and ward bedside coordination",
      "District SHG training & community child-protection alliances",
    ],
    primaryLabel: "Open Partner Collaboration",
    primaryTo: "/ecosystem-partners",
    secondaryLabel: "Partner Portal Sign In",
    secondaryTo: "/get-started?app=partner",
    icon: Building2,
    accentBg: "bg-primary-soft",
    accentText: "text-primary",
    accentBorder: "border-primary/25",
  },
  {
    id: "become-saha",
    badge: "Saha Careers & SHG Workforce",
    title: "I want to become a Saha.",
    headline: "Build a respected, verified healthcare & caregiving career with fair pay.",
    description:
      "Join our community of trained Saha professionals supporting families with pride. Receive structured onboarding, background certification, fair transparent compensation, and coordinator backing.",
    highlights: [
      "Open to aspiring companions, GNM/B.Sc nurses & grassroots SHG members",
      "Clear shift choices: day, night, 24-hour live-in or short transit support",
      "Dedicated Saha Portal for schedule availability, assignments & payouts",
    ],
    primaryLabel: "Apply as a Saha",
    primaryTo: "/become-an-attendant",
    secondaryLabel: "Saha Portal Sign In",
    secondaryTo: "/get-started?app=saha",
    icon: Users,
    accentBg: "bg-gold-soft",
    accentText: "text-gold-foreground",
    accentBorder: "border-gold/40",
  },
  {
    id: "know-lifesakhi",
    badge: "Mission, Governance & Trust",
    title: "I want to know about LifeSakhi.",
    headline: "Women-led governance uniting family wellbeing with women's empowerment.",
    description:
      "Learn about our founding journey from ApnaCare to LifeSakhi, our women executive and grassroots outreach leadership, strategic alliance with TRUSTGRID.AI, and verified safety standards.",
    highlights: [
      "Guided by COO Rohini Sankaranarayanan & SHG Outreach Manager Prof. Shoba T",
      "Backed strategically by TRUSTGRID.AI for dependable digital coordination",
      "Active hubs in Bengaluru, Chennai, Hyderabad & Coimbatore",
    ],
    primaryLabel: "Read Our Story & Leadership",
    primaryTo: "/about",
    secondaryLabel: "Explore 6 Ecosystem Pillars",
    secondaryTo: "/pillars",
    icon: Info,
    accentBg: "bg-secondary",
    accentText: "text-foreground",
    accentBorder: "border-border",
  },
];

export function VisitorIntentDiscovery() {
  const [selectedId, setSelectedId] = useState<string>(VISITOR_JOURNEYS[0].id);
  const active = VISITOR_JOURNEYS.find((j) => j.id === selectedId) ?? VISITOR_JOURNEYS[0];
  const ActiveIcon = active.icon;

  return (
    <section
      id="how-can-we-help"
      aria-labelledby="visitor-intent-heading"
      className="section-spacing border-b border-border bg-card/85 scroll-mt-20"
    >
      <div className="container-page space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="eyebrow text-wine inline-flex items-center gap-1.5">
              <Compass className="size-3.5" />
              Guided Discovery
            </span>
            <h2
              id="visitor-intent-heading"
              className="mt-2 font-display text-fluid-section font-semibold text-foreground"
            >
              How can LifeSakhi help you today?
            </h2>
            <p className="mt-2 text-sm sm:text-base text-muted-foreground">
              Choose what brings you here—each pathway connects directly to relevant services, programmes, or your dedicated LifeSakhi portal.
            </p>
          </div>
          <span className="text-xs font-semibold text-muted-foreground hidden sm:inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3.5 py-1.5">
            <Sparkles className="size-3.5 text-gold" />
            5 Tailored Journeys
          </span>
        </div>

        <div className="grid gap-6 lg:grid-cols-12 items-stretch">
          {/* Interactive 5-Journey Selector */}
          <div
            role="tablist"
            aria-label="Select how LifeSakhi can help you"
            className="lg:col-span-5 flex flex-col gap-2.5"
          >
            {VISITOR_JOURNEYS.map((journey, index) => {
              const Icon = journey.icon;
              const isSelected = journey.id === active.id;
              return (
                <button
                  key={journey.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    setSelectedId(journey.id);
                    track("consultation_cta_clicked", {
                      journey_id: journey.id,
                      cta_text: journey.title,
                    });
                  }}
                  className={cn(
                    "group flex items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-left transition-all touch-target",
                    isSelected
                      ? "border-primary bg-primary text-primary-foreground shadow-lift translate-x-0.5"
                      : "border-border bg-background/80 text-foreground hover:border-primary/40 hover:bg-card"
                  )}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span
                      className={cn(
                        "grid size-10 shrink-0 place-items-center rounded-xl transition-colors",
                        isSelected
                          ? "bg-primary-foreground/15 text-primary-foreground"
                          : cn(journey.accentBg, journey.accentText)
                      )}
                    >
                      <Icon className="size-4.5" />
                    </span>
                    <div className="min-w-0">
                      <span
                        className={cn(
                          "block text-[10px] font-bold uppercase tracking-widest",
                          isSelected ? "text-primary-foreground/75" : "text-muted-foreground"
                        )}
                      >
                        0{index + 1} · {journey.badge}
                      </span>
                      <span className="mt-0.5 block font-display text-sm sm:text-base font-semibold leading-snug">
                        {journey.title}
                      </span>
                    </div>
                  </div>
                  <ArrowRight
                    className={cn(
                      "size-4 shrink-0 transition-transform",
                      isSelected
                        ? "translate-x-0.5 text-gold"
                        : "text-muted-foreground group-hover:translate-x-1 group-hover:text-primary"
                    )}
                  />
                </button>
              );
            })}
          </div>

          {/* Active Pathway Destination Panel */}
          <div
            role="tabpanel"
            aria-label={active.title}
            className="lg:col-span-7 flex flex-col justify-between rounded-3xl border border-border bg-background p-6 sm:p-8 lg:p-10 shadow-soft animate-fade-in"
          >
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-wider",
                    active.accentBg,
                    active.accentText,
                    active.accentBorder
                  )}
                >
                  <ActiveIcon className="size-3.5" />
                  {active.badge}
                </span>
                <span className="text-xs font-semibold text-muted-foreground">
                  Direct Ecosystem Routing
                </span>
              </div>

              <div>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-foreground leading-snug">
                  {active.headline}
                </h3>
                <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed">
                  {active.description}
                </p>
              </div>

              <div className="rounded-2xl border border-border/80 bg-card p-5 space-y-2.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-primary">
                  What you can do on this pathway
                </p>
                <ul className="space-y-2">
                  {active.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-xs sm:text-sm text-foreground"
                    >
                      <ShieldCheck className="size-4 shrink-0 text-primary mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-border flex flex-wrap items-center gap-3">
              <Button asChild size="lg" variant="warm" className="rounded-full px-6 font-semibold">
                <Link to={active.primaryTo as any}>
                  {active.primaryLabel}
                  <ArrowRight className="size-4 ml-1" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="rounded-full px-6">
                <Link to={active.secondaryTo as any}>{active.secondaryLabel}</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

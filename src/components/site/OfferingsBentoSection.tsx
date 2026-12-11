import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Activity,
  ArrowRight,
  Baby,
  Building2,
  CheckCircle2,
  Cpu,
  Heart,
  HeartHandshake,
  Plane,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SERVICES, formatINR } from "@/data/site";
import { TECHNOLOGY_CATEGORIES, type TechSolutionCategory } from "@/data/offerings";
import { cn } from "@/lib/utils";

import hero1 from "@/assets/hero-1.jpg";
import hero4 from "@/assets/hero-4.jpg";
import nursingCare from "@/assets/nursing-care.jpg";

export type OfferingDiscoveryGroup =
  | "care-assistance"
  | "healthcare-support"
  | "technology-solutions"
  | "women-children-dev"
  | "community-partnerships";

const OFFERING_GROUPS: Array<{
  id: OfferingDiscoveryGroup;
  title: string;
  shortLabel: string;
  subtitle: string;
  icon: React.ElementType;
}> = [
  {
    id: "care-assistance",
    title: "Care & Assistance",
    shortLabel: "Care & Assistance",
    subtitle: "Elderly Care, Hospital Assistance, Travel, Bedside & Respite Support",
    icon: Heart,
  },
  {
    id: "healthcare-support",
    title: "Healthcare Support",
    shortLabel: "Healthcare Support",
    subtitle: "Registered Nursing (GNM / B.Sc), Postnatal Care & Newborn Support",
    icon: Stethoscope,
  },
  {
    id: "technology-solutions",
    title: "Technology Solutions",
    shortLabel: "Technology",
    subtitle: "Digital Coordination, RPM Telemetry, Smart-Home Sensors & SOS Wearables",
    icon: Cpu,
  },
  {
    id: "women-children-dev",
    title: "Women & Children Development",
    shortLabel: "Women & Child",
    subtitle: "SHG Livelihoods, Maternal Health Literacy & Girl-Child Initiatives",
    icon: Users,
  },
  {
    id: "community-partnerships",
    title: "Community & Partnerships",
    shortLabel: "Partnerships",
    subtitle: "Hospitals, NGOs, Self-Help Group Federations & Institutional Alliances",
    icon: Building2,
  },
];

interface OfferingsBentoSectionProps {
  onOpenTechModal: (tech: TechSolutionCategory) => void;
  onOpenBusinessModal: () => void;
}

export function OfferingsBentoSection({
  onOpenTechModal,
  onOpenBusinessModal,
}: OfferingsBentoSectionProps) {
  const [activeGroup, setActiveGroup] = useState<OfferingDiscoveryGroup>("care-assistance");

  const elderly = SERVICES.find((s) => s.slug === "elderly-care");
  const hospital = SERVICES.find((s) => s.slug === "hospital-attendants");
  const travel = SERVICES.find((s) => s.slug === "travel-assistance");
  const respite = SERVICES.find((s) => s.slug === "home-personal-care");
  const nursing = SERVICES.find((s) => s.slug === "nursing-services");
  const postnatal = SERVICES.find((s) => s.slug === "post-natal-care");
  const featuredTech = TECHNOLOGY_CATEGORIES.slice(0, 4);

  return (
    <div className="space-y-8">
      {/* Header + 5 Logical Offering Category Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <span className="eyebrow text-primary">Integrated Ecosystem Offerings</span>
          <h2 className="mt-2 font-display text-fluid-section font-semibold text-foreground">
            Support tailored to every family &amp; institution
          </h2>
          <p className="mt-2 text-sm sm:text-base text-muted-foreground">
            Every offering preserves transparent daily pricing, statutory GST invoicing (SAC 9993), and strict separation between personal Saha support and licensed clinical care.
          </p>
        </div>
        <Button asChild variant="outline" className="rounded-full shrink-0 self-start lg:self-auto">
          <Link to="/offerings">
            View Full Offerings Architecture
            <ArrowRight className="size-4 ml-1.5" />
          </Link>
        </Button>
      </div>

      {/* Category Pills */}
      <div
        role="tablist"
        aria-label="LifeSakhi Offering Categories"
        className="flex flex-wrap gap-2"
      >
        {OFFERING_GROUPS.map((grp) => {
          const Icon = grp.icon;
          const isSelected = activeGroup === grp.id;
          return (
            <button
              key={grp.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveGroup(grp.id)}
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-xs sm:text-sm font-semibold transition-all touch-target",
                isSelected
                  ? "border-primary bg-primary text-primary-foreground shadow-soft"
                  : "border-border bg-card text-foreground hover:border-primary/40 hover:bg-secondary/40"
              )}
            >
              <Icon className="size-4 shrink-0" />
              <span>{grp.shortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* A. CARE & ASSISTANCE — Differentiated Bento Layout */}
      {activeGroup === "care-assistance" && (
        <div className="grid gap-5 lg:grid-cols-12 animate-fade-in">
          {/* Spotlight Card: Elderly Care */}
          {elderly && (
            <article className="lg:col-span-6 flex flex-col justify-between overflow-hidden rounded-3xl border border-border bg-card shadow-soft hover:shadow-lift transition-all">
              <div className="relative h-56 sm:h-64 overflow-hidden bg-muted">
                <img
                  src={hero1}
                  alt="Verified Saha companion supporting an elderly woman with dignity at home"
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/25 to-transparent" />
                <div className="absolute top-4 left-4 flex items-center gap-2">
                  <span className="rounded-full bg-primary px-3 py-1 text-[11px] font-bold text-primary-foreground">
                    Operational Now
                  </span>
                  <span className="rounded-full bg-card/95 px-3 py-1 text-[11px] font-semibold text-foreground">
                    Day / Night / 24-Hr
                  </span>
                </div>
                <div className="absolute bottom-4 left-5 right-5 text-white">
                  <p className="text-xs font-semibold uppercase tracking-wider text-gold">
                    For Seniors Living Alone or Recovering at Home
                  </p>
                  <h3 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-white">
                    {elderly.name}
                  </h3>
                </div>
              </div>

              <div className="p-6 flex flex-1 flex-col justify-between space-y-5">
                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {elderly.shortDesc}
                  </p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {elderly.benefits.map((b) => (
                      <div key={b} className="flex items-start gap-2 text-xs text-foreground">
                        <CheckCircle2 className="size-3.5 text-primary shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-border flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-semibold uppercase text-muted-foreground block">
                      Starting Rate (+ 18% GST)
                    </span>
                    <span className="font-display text-2xl font-semibold text-foreground">
                      {formatINR(elderly.startingPrice)}
                      <span className="text-xs font-normal text-muted-foreground">
                        /{elderly.pricingUnit}
                      </span>
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button asChild variant="outline" size="sm" className="rounded-full">
                      <Link to="/services/$slug" params={{ slug: elderly.slug }}>
                        Explore Details
                      </Link>
                    </Button>
                    <Button asChild variant="warm" size="sm" className="rounded-full">
                      <Link to="/booking" search={{ service: elderly.slug }}>
                        Request Assistance
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>
            </article>
          )}

          {/* Right Column Bento Cluster */}
          <div className="lg:col-span-6 grid gap-5 sm:grid-cols-2">
            {hospital && (
              <article className="sm:col-span-2 rounded-3xl border border-border bg-card p-6 shadow-soft hover:border-primary/40 transition-all flex flex-col justify-between">
                <div className="flex items-start justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-[11px] font-bold text-primary">
                    <Activity className="size-3.5" />
                    Hospital &amp; Bedside Vigil
                  </span>
                  <span className="text-xs font-bold text-foreground">
                    From {formatINR(hospital.startingPrice)}/{hospital.pricingUnit}
                  </span>
                </div>
                <div className="mt-4">
                  <h3 className="font-display text-xl font-semibold text-foreground">
                    {hospital.name}
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    {hospital.shortDesc}
                  </p>
                  <p className="mt-2 text-xs font-medium text-wine">
                    Beneficiary: Admitted patients needing continuous 12-hr or 24-hr bedside companionship &amp; discharge handover.
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-border flex flex-wrap items-center justify-between gap-2">
                  <Link
                    to="/services/$slug"
                    params={{ slug: hospital.slug }}
                    className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
                  >
                    Explore Details <ArrowRight className="size-3.5" />
                  </Link>
                  <Button asChild size="sm" variant="default" className="rounded-full text-xs">
                    <Link to="/booking" search={{ service: hospital.slug }}>
                      Book Now
                    </Link>
                  </Button>
                </div>
              </article>
            )}

            {travel && (
              <article className="rounded-3xl border border-border bg-background p-5 shadow-2xs hover:border-primary/40 transition-all flex flex-col justify-between">
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-0.5 text-[10px] font-bold uppercase text-foreground">
                    <Plane className="size-3" /> Safe Transit
                  </span>
                  <h3 className="mt-3 font-display text-lg font-semibold text-foreground">
                    {travel.name}
                  </h3>
                  <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">
                    {travel.shortDesc}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-border flex items-center justify-between text-xs">
                  <span className="font-bold text-foreground">
                    {formatINR(travel.startingPrice)}/{travel.pricingUnit}
                  </span>
                  <Link
                    to="/services/$slug"
                    params={{ slug: travel.slug }}
                    className="font-bold text-primary hover:underline inline-flex items-center gap-1"
                  >
                    Details <ArrowRight className="size-3" />
                  </Link>
                </div>
              </article>
            )}

            {respite && (
              <article className="rounded-3xl border border-border bg-background p-5 shadow-2xs hover:border-primary/40 transition-all flex flex-col justify-between">
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-gold-soft px-2.5 py-0.5 text-[10px] font-bold uppercase text-gold-foreground">
                    <HeartHandshake className="size-3" /> Family Respite
                  </span>
                  <h3 className="mt-3 font-display text-lg font-semibold text-foreground">
                    {respite.name}
                  </h3>
                  <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">
                    {respite.shortDesc}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-border flex items-center justify-between text-xs">
                  <span className="font-bold text-foreground">
                    {formatINR(respite.startingPrice)}/{respite.pricingUnit}
                  </span>
                  <Link
                    to="/services/$slug"
                    params={{ slug: respite.slug }}
                    className="font-bold text-primary hover:underline inline-flex items-center gap-1"
                  >
                    Details <ArrowRight className="size-3" />
                  </Link>
                </div>
              </article>
            )}
          </div>
        </div>
      )}

      {/* B. HEALTHCARE SUPPORT */}
      {activeGroup === "healthcare-support" && (
        <div className="grid gap-6 md:grid-cols-2 animate-fade-in">
          {nursing && (
            <article className="overflow-hidden rounded-3xl border border-border bg-card shadow-soft flex flex-col justify-between">
              <div className="grid sm:grid-cols-12">
                <div className="sm:col-span-5 relative min-h-[210px] bg-muted">
                  <img
                    src={nursingCare}
                    alt="Licensed GNM/B.Sc female nurse preparing clinical home care procedures"
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>
                <div className="sm:col-span-7 p-6 flex flex-col justify-between">
                  <div>
                    <span className="rounded-full bg-primary-soft px-3 py-1 text-[11px] font-bold text-primary">
                      Licensed GNM / B.Sc Nursing
                    </span>
                    <h3 className="mt-3 font-display text-2xl font-semibold text-foreground">
                      {nursing.name}
                    </h3>
                    <p className="mt-2 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                      {nursing.shortDesc}
                    </p>
                    <p className="mt-2 text-[11px] font-medium text-wine">
                      Doctor-prescribed clinical care: wound dressings, IV infusion monitoring &amp; catheter care.
                    </p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-border flex flex-wrap items-center justify-between gap-2">
                    <span className="font-display text-xl font-bold text-foreground">
                      From {formatINR(nursing.startingPrice)}/{nursing.pricingUnit}
                    </span>
                    <div className="flex gap-2">
                      <Button asChild size="sm" variant="outline" className="rounded-full text-xs">
                        <Link to="/services/$slug" params={{ slug: nursing.slug }}>
                          Explore
                        </Link>
                      </Button>
                      <Button asChild size="sm" variant="warm" className="rounded-full text-xs">
                        <Link to="/booking" search={{ service: nursing.slug }}>
                          Book Nurse
                        </Link>
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </article>
          )}

          {postnatal && (
            <article className="overflow-hidden rounded-3xl border border-border bg-card shadow-soft flex flex-col justify-between">
              <div className="grid sm:grid-cols-12">
                <div className="sm:col-span-5 relative min-h-[210px] bg-muted">
                  <img
                    src={hero4}
                    alt="New mother and infant supported with postnatal care at home"
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>
                <div className="sm:col-span-7 p-6 flex flex-col justify-between">
                  <div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-wine-soft px-3 py-1 text-[11px] font-bold text-wine">
                      <Baby className="size-3.5" /> Maternal &amp; Newborn Support
                    </span>
                    <h3 className="mt-3 font-display text-2xl font-semibold text-foreground">
                      {postnatal.name}
                    </h3>
                    <p className="mt-2 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                      {postnatal.shortDesc}
                    </p>
                    <p className="mt-2 text-[11px] font-medium text-primary">
                      Beneficiary: New mothers &amp; infants during fourth-trimester rest &amp; recovery.
                    </p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-border flex flex-wrap items-center justify-between gap-2">
                    <span className="font-display text-xl font-bold text-foreground">
                      From {formatINR(postnatal.startingPrice)}/{postnatal.pricingUnit}
                    </span>
                    <div className="flex gap-2">
                      <Button asChild size="sm" variant="outline" className="rounded-full text-xs">
                        <Link to="/services/$slug" params={{ slug: postnatal.slug }}>
                          Explore
                        </Link>
                      </Button>
                      <Button asChild size="sm" variant="warm" className="rounded-full text-xs">
                        <Link to="/booking" search={{ service: postnatal.slug }}>
                          Request Support
                        </Link>
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </article>
          )}
        </div>
      )}

      {/* C. TECHNOLOGY SOLUTIONS */}
      {activeGroup === "technology-solutions" && (
        <div className="space-y-5 animate-fade-in">
          <div className="rounded-3xl border border-primary/25 bg-primary-soft/35 p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1 max-w-2xl">
              <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
                Technology for Assisted Living (10 Areas)
              </span>
              <p className="text-xs sm:text-sm text-foreground leading-relaxed">
                Uniting Remote Patient Monitoring, ambient home safety sensors, wearable SOS bands, and connected family visibility alongside verified human care.
              </p>
            </div>
            <Button asChild variant="warm" size="sm" className="rounded-full font-semibold shrink-0">
              <Link to="/offerings/assisted-living-technology">
                Explore Assisted Living Tech
                <ArrowRight className="size-3.5 ml-1" />
              </Link>
            </Button>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featuredTech.map((tech) => (
              <div
                key={tech.id}
                className="flex flex-col justify-between rounded-3xl border border-border bg-card p-6 shadow-2xs hover:border-primary/40 transition-all group"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                      Area {tech.number}
                    </span>
                    <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[10px] font-semibold text-foreground">
                      {tech.status}
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
                    {tech.title}
                  </h3>
                  <p className="mt-1 text-xs text-primary font-medium">{tech.subtitle}</p>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground line-clamp-3">
                    {tech.whatItDoes}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-border">
                  <Button
                    type="button"
                    size="sm"
                    variant="warm"
                    onClick={() => onOpenTechModal(tech)}
                    className="w-full rounded-full text-xs font-semibold"
                  >
                    {tech.ctaLabel}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* D. WOMEN & CHILDREN DEVELOPMENT */}
      {activeGroup === "women-children-dev" && (
        <div className="grid gap-6 md:grid-cols-3 animate-fade-in">
          <div className="rounded-3xl border border-border bg-card p-6 shadow-soft flex flex-col justify-between">
            <div>
              <span className="rounded-full bg-terracotta/15 px-3 py-1 text-[11px] font-bold text-terracotta">
                Active Outreach &amp; Expanding
              </span>
              <h3 className="mt-3 font-display text-xl font-semibold text-foreground">
                Women SHG Care Livelihoods
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Partnering with grassroots Women&apos;s Self-Help Groups across South India under Prof. Shoba T to train and deploy certified Saha professionals with transparent wages.
              </p>
            </div>
            <Button asChild variant="outline" size="sm" className="mt-6 rounded-full self-start">
              <Link to="/become-an-attendant">Explore Saha Pathway</Link>
            </Button>
          </div>

          <div className="rounded-3xl border border-border bg-card p-6 shadow-soft flex flex-col justify-between">
            <div>
              <span className="rounded-full bg-wine-soft px-3 py-1 text-[11px] font-bold text-wine">
                Proposed Programme
              </span>
              <h3 className="mt-3 font-display text-xl font-semibold text-foreground">
                Girl-Child &amp; Adolescent Development
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Structured community modules in nutrition awareness, menstrual health literacy, foundational learning encouragement, and safety resilience for young girls.
              </p>
            </div>
            <Button asChild variant="outline" size="sm" className="mt-6 rounded-full self-start">
              <Link to="/life-stages/$stage" params={{ stage: "childhood-development" }}>
                Explore Child Development
              </Link>
            </Button>
          </div>

          <div className="rounded-3xl border border-border bg-card p-6 shadow-soft flex flex-col justify-between">
            <div>
              <span className="rounded-full bg-primary-soft px-3 py-1 text-[11px] font-bold text-primary">
                Educational Resource
              </span>
              <h3 className="mt-3 font-display text-xl font-semibold text-foreground">
                Preventive Health &amp; Family Guides
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Practical Knowledge Hub guides empowering mothers, commuters, and family caregivers with clear safety protocols and clinical boundaries.
              </p>
            </div>
            <Button asChild variant="outline" size="sm" className="mt-6 rounded-full self-start">
              <Link to="/knowledge-hub">Browse Knowledge Hub</Link>
            </Button>
          </div>
        </div>
      )}

      {/* E. COMMUNITY & PARTNERSHIPS */}
      {activeGroup === "community-partnerships" && (
        <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-soft grid gap-6 lg:grid-cols-12 items-center animate-fade-in">
          <div className="lg:col-span-7 space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-bold text-primary">
              <Sparkles className="size-3.5" />
              Partner Network &amp; Community Alliances
            </span>
            <h3 className="font-display text-2xl sm:text-3xl font-semibold text-foreground">
              Collaborate with LifeSakhi for Workforce, Hospitals &amp; Community Impact
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Hospitals, nursing schools, NGOs, and Self-Help Group federations can collaborate with LifeSakhi through our dedicated Partner Portal—managing workforce referrals, structured capacity, settlements, and social impact.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button asChild variant="default" className="rounded-full">
                <Link to="/ecosystem-partners">
                  Explore Partner Programme
                  <ArrowRight className="size-4 ml-1" />
                </Link>
              </Button>
              <Button type="button" variant="outline" onClick={onOpenBusinessModal} className="rounded-full">
                Submit Partnership Enquiry
              </Button>
            </div>
          </div>
          <div className="lg:col-span-5 grid gap-3 rounded-2xl border border-border bg-background p-5 text-xs">
            {[
              "Hospital post-discharge & inpatient bedside desk alliances",
              "SHG & nursing college vocational certification pipelines",
              "CSR sponsorships for rural women's skills & elder care access",
              "Unified Partner Portal for candidate nominations & settlements",
            ].map((item) => (
              <div key={item} className="flex items-start gap-2.5 text-foreground">
                <ShieldCheck className="size-4 shrink-0 text-primary mt-0.5" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Catalogue Footer Row */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-border/70">
        <Button asChild variant="outline" className="rounded-full">
          <Link to="/services">
            Browse Complete 6-Portfolio Service Catalogue
            <ArrowRight className="size-4 ml-1.5" />
          </Link>
        </Button>
        <Button asChild variant="warm" className="rounded-full">
          <Link to="/booking">Request Immediate Care Support</Link>
        </Button>
      </div>
    </div>
  );
}

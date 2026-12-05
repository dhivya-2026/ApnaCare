import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Cpu,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { LIFE_STAGES, LIFESAKHI_BRAND, type LifeStage } from "@/data/lifesakhi";
import { SERVICES, formatINR } from "@/data/site";
import { TECHNOLOGY_CATEGORIES } from "@/data/offerings";
import { seo } from "@/lib/seo";

const STAGE_SLUG_ALIASES: Record<string, string> = {
  "birth-early-childhood": "birth-early-childhood",
  "childhood-development": "childhood-development",
  adolescence: "adolescence-growing-up",
  "adolescence-growing-up": "adolescence-growing-up",
  "young-adulthood": "young-adulthood-independence",
  "young-adulthood-independence": "young-adulthood-independence",
  "womanhood-motherhood": "womanhood-motherhood",
  "ageing-elderhood": "ageing-elderhood",
};

const STAGE_SERVICE_SLUGS: Record<string, string[]> = {
  "birth-early-childhood": ["post-natal-care", "nursing-services"],
  "childhood-development": ["post-natal-care", "travel-assistance"],
  "adolescence-growing-up": ["travel-assistance", "airport-pickup"],
  "young-adulthood-independence": ["travel-assistance", "hospital-attendants"],
  "womanhood-motherhood": ["post-natal-care", "hospital-attendants", "nursing-services"],
  "ageing-elderhood": ["elderly-care", "hospital-attendants", "nursing-services"],
};

const STAGE_TECH_IDS: Record<string, string[]> = {
  "birth-early-childhood": ["care-management-platforms", "telehealth-consultations"],
  "childhood-development": ["care-management-platforms", "telehealth-consultations"],
  "adolescence-growing-up": ["wearable-technology", "care-management-platforms"],
  "young-adulthood-independence": ["care-management-platforms", "wearable-technology"],
  "womanhood-motherhood": ["remote-patient-monitoring", "telehealth-consultations", "care-management-platforms"],
  "ageing-elderhood": [
    "remote-patient-monitoring",
    "smart-home-sensors",
    "fall-detection-prevention",
    "wearable-technology",
  ],
};

function resolveStage(slug: string): LifeStage | undefined {
  const canonical = STAGE_SLUG_ALIASES[slug] || slug;
  return LIFE_STAGES.find((s) => s.id === canonical);
}

export const Route = createFileRoute("/life-stages/$stage")({
  loader: ({ params }) => {
    const stage = resolveStage(params.stage);
    if (!stage) throw notFound();
    return { stage };
  },
  head: ({ loaderData }) => {
    const s = loaderData?.stage;
    return seo(
      s ? `${s.stageName} — Life Stages | LifeSakhi` : "Life Stage — LifeSakhi",
      s
        ? `${s.headline} ${s.howLifeSakhiContributes}`
        : "Explore how LifeSakhi supports girls and women across every stage of life."
    );
  },
  component: LifeStageDetailPage,
});

function LifeStageDetailPage() {
  const { stage } = Route.useLoaderData();
  const stageIdx = LIFE_STAGES.findIndex((s) => s.id === stage.id);
  const prevStage = stageIdx > 0 ? LIFE_STAGES[stageIdx - 1] : null;
  const nextStage = stageIdx < LIFE_STAGES.length - 1 ? LIFE_STAGES[stageIdx + 1] : null;

  const relatedServiceSlugs = STAGE_SERVICE_SLUGS[stage.id] || [];
  const relatedServices = SERVICES.filter((svc) => relatedServiceSlugs.includes(svc.slug));

  const relatedTechIds = STAGE_TECH_IDS[stage.id] || [];
  const relatedTech = TECHNOLOGY_CATEGORIES.filter((t) => relatedTechIds.includes(t.id));

  const primaryBookingService =
    stage.id === "ageing-elderhood"
      ? "elderly-care"
      : stage.id === "womanhood-motherhood" || stage.id === "birth-early-childhood"
      ? "post-natal-care"
      : undefined;

  return (
    <div className="bg-background">
      {/* Hero */}
      <section className="border-b border-border bg-gradient-to-b from-primary-soft/45 via-background to-background py-14 sm:py-20">
        <div className="container-page max-w-5xl">
          <Link
            to="/life-stages"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
          >
            <ArrowLeft className="size-3.5" />
            All 6 Life Stages
          </Link>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-card px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-primary">
              <Sparkles className="size-3.5 text-terracotta" />
              Stage {stage.stepNumber} · {stage.ageContext}
            </span>
            <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-foreground">
              {stage.status}
            </span>
          </div>

          <h1 className="mt-4 font-display text-fluid-hero font-semibold text-foreground">
            {stage.stageName}
          </h1>
          <p className="mt-3 max-w-3xl text-lg sm:text-xl font-medium text-foreground/90">
            {stage.headline}
          </p>
          <p className="mt-3 max-w-3xl text-sm sm:text-base text-muted-foreground leading-relaxed">
            {LIFESAKHI_BRAND.supportingMessage} — {stage.howLifeSakhiContributes}
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            {primaryBookingService ? (
              <Button asChild size="lg" variant="warm" className="rounded-full font-semibold">
                <Link to="/get-started" search={{ intent: "booking", service: primaryBookingService }}>
                  Request Support via Customer App
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            ) : stage.id === "young-adulthood-independence" ? (
              <Button asChild size="lg" variant="warm" className="rounded-full font-semibold">
                <Link to="/get-started" search={{ app: "saha" }}>
                  Apply via Saha App
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            ) : (
              <Button asChild size="lg" variant="warm" className="rounded-full font-semibold">
                <Link to="/get-involved">
                  Collaborate on This Stage
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            )}
            <Button asChild size="lg" variant="outline" className="rounded-full font-semibold">
              <Link to={stage.ctaTo as any}>{stage.ctaLabel}</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Needs, Support & LifeSakhi Role */}
      <section className="container-page max-w-5xl py-12 sm:py-16">
        <div className="grid gap-6 md:grid-cols-3">
          <div className="card-soft p-6 space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-wider text-terracotta">
              Real-World Challenges
            </p>
            <h2 className="font-display text-xl font-semibold text-foreground">
              What Families &amp; Women Face
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">{stage.challenges}</p>
          </div>

          <div className="card-soft p-6 space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-wider text-primary">
              Essential Support Needed
            </p>
            <h2 className="font-display text-xl font-semibold text-foreground">
              What Creates Dignity &amp; Safety
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">{stage.supportNeeded}</p>
          </div>

          <div className="card-soft p-6 space-y-2.5 border-primary/25 bg-primary-soft/20">
            <p className="text-xs font-bold uppercase tracking-wider text-primary">
              How LifeSakhi Supports
            </p>
            <h2 className="font-display text-xl font-semibold text-foreground">
              Programmes &amp; Active Pathways
            </h2>
            <ul className="space-y-2 text-sm text-foreground">
              {stage.programmesOrServices.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="size-4 text-primary shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Relevant Care & Assistance Services */}
      {relatedServices.length > 0 && (
        <section className="border-t border-border bg-card py-12 sm:py-16">
          <div className="container-page max-w-5xl">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="eyebrow">Care &amp; Assistance Offerings</p>
                <h2 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-foreground">
                  Relevant Services for {stage.stageName}
                </h2>
              </div>
              <Link
                to="/services"
                className="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1"
              >
                Explore all services <ArrowRight className="size-3.5" />
              </Link>
            </div>

            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {relatedServices.map((svc) => (
                <div
                  key={svc.slug}
                  className="rounded-3xl border border-border bg-background p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
                        {svc.category}
                      </span>
                      <span className="text-xs font-semibold text-foreground">
                        From {formatINR(svc.startingPrice)}/{svc.pricingUnit}
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-xl font-semibold text-foreground">
                      {svc.name}
                    </h3>
                    <p className="mt-2 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                      {svc.shortDesc}
                    </p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-border flex items-center justify-between gap-2">
                    <Link
                      to="/services/$slug"
                      params={{ slug: svc.slug }}
                      className="text-xs font-semibold text-foreground hover:text-primary"
                    >
                      View details
                    </Link>
                    <Link
                      to="/get-started"
                      search={{ intent: "booking", service: svc.slug }}
                      className="text-xs font-bold text-terracotta hover:underline inline-flex items-center gap-1"
                    >
                      Book in App <ArrowRight className="size-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Relevant Technology Solutions */}
      {relatedTech.length > 0 && (
        <section className="border-t border-border bg-background py-12 sm:py-16">
          <div className="container-page max-w-5xl">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="eyebrow flex items-center gap-1.5">
                  <Cpu className="size-3.5 text-primary" /> Technology-Enabled Support
                </p>
                <h2 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-foreground">
                  Smart Solutions Complementing Human Care
                </h2>
              </div>
              <Link
                to="/offerings/assisted-living-technology"
                className="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1"
              >
                Explore all technology <ArrowRight className="size-3.5" />
              </Link>
            </div>

            <div className="mt-8 grid gap-5 md:grid-cols-2">
              {relatedTech.map((tech) => (
                <div key={tech.id} className="card-soft p-6 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-lg font-semibold text-foreground">{tech.title}</h3>
                    <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      {tech.status}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    {tech.shortDesc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Connected Ecosystem Next Action & Stage Navigation */}
      <section className="border-t border-border bg-primary-soft/30 py-12">
        <div className="container-page max-w-5xl space-y-8">
          <div className="rounded-3xl border border-primary/20 bg-card p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
                <ShieldCheck className="size-4" /> Connected LifeSakhi Experience
              </p>
              <h2 className="font-display text-2xl font-semibold text-foreground">
                Ready to take the next step for {stage.stageName}?
              </h2>
              <p className="text-sm text-muted-foreground">
                Sign in once through Get Started to access the Customer App for bookings, the Saha App to join our workforce, or the Partner App for institutional collaboration.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Button asChild variant="warm" className="rounded-full font-semibold">
                <Link
                  to="/get-started"
                  search={
                    primaryBookingService
                      ? { intent: "booking", service: primaryBookingService }
                      : {}
                  }
                >
                  <HeartHandshake className="size-4" />
                  Get Started
                </Link>
              </Button>
              <Button asChild variant="outline" className="rounded-full font-semibold">
                <Link to="/contact">
                  <Users className="size-4" />
                  Speak to Coordinator
                </Link>
              </Button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 pt-2">
            {prevStage ? (
              <Link
                to="/life-stages/$stage"
                params={{ stage: prevStage.id }}
                className="inline-flex items-center gap-2 text-sm font-semibold text-foreground hover:text-primary"
              >
                <ArrowLeft className="size-4" />
                <span>
                  Stage {prevStage.stepNumber}: {prevStage.stageName}
                </span>
              </Link>
            ) : (
              <span />
            )}

            {nextStage && (
              <Link
                to="/life-stages/$stage"
                params={{ stage: nextStage.id }}
                className="inline-flex items-center gap-2 text-sm font-semibold text-foreground hover:text-primary text-right"
              >
                <span>
                  Stage {nextStage.stepNumber}: {nextStage.stageName}
                </span>
                <ArrowRight className="size-4" />
              </Link>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

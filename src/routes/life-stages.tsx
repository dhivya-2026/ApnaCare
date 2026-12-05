import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LifeStagesJourney } from "@/components/site/LifeStagesJourney";
import { LIFESAKHI_BRAND, LIFE_STAGES } from "@/data/lifesakhi";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/life-stages")({
  head: () =>
    seo(
      "Every Stage of Her Life — LifeSakhi",
      "Explore how LifeSakhi supports girls and women across six life stages: birth and early childhood, childhood, adolescence, young adulthood, motherhood, and elderhood.",
      {
        canonical: "https://apna-care.vercel.app/life-stages",
        keywords: [
          "LifeSakhi life stages",
          "women and child development India",
          "girl child development",
          "maternal wellbeing South India",
          "elderly women dignity",
        ],
      }
    ),
  component: LifeStagesPage,
});

function LifeStagesPage() {
  return (
    <div className="bg-background">
      {/* Header */}
      <section className="border-b border-border bg-primary-soft/35 section-spacing">
        <div className="container-page max-w-4xl">
          <p className="eyebrow">{LIFESAKHI_BRAND.supportingMessage}</p>
          <h1 className="mt-3 font-display text-fluid-hero font-semibold text-foreground">
            A Lifelong Commitment — Not Just a Single Service
          </h1>
          <p className="mt-4 text-fluid-body text-muted-foreground">
            {LIFESAKHI_BRAND.heroDescription} Select any stage below to see the challenges women and children face, the support needed, and how LifeSakhi contributes today and as we grow.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild size="lg" className="rounded-full">
              <Link to="/booking">
                Request Support Now
                <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="rounded-full">
              <Link to="/get-involved">Join or Partner With Us</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Interactive Journey */}
      <section className="section-spacing">
        <div className="container-page">
          <LifeStagesJourney />
        </div>
      </section>

      {/* Full Six-Stage Narrative Grid */}
      <section id="early-stages" className="border-t border-border bg-card section-spacing">
        <div className="container-page">
          <div className="max-w-2xl">
            <p className="eyebrow">All Six Chapters</p>
            <h2 className="mt-2 font-display text-fluid-section font-semibold text-foreground">
              Connected Across Generations
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {LIFE_STAGES.map((stage) => {
              const stageAliases: Record<string, string> = {
                "birth-early-childhood": "stage-birth",
                "childhood-development": "stage-childhood",
                "adolescence-growing-up": "stage-adolescence",
                "young-adulthood-independence": "stage-young-adulthood",
                "womanhood-motherhood": "stage-motherhood",
                "ageing-elderhood": "stage-elderhood",
              };
              const aliasId = stageAliases[stage.id];

              return (
                <article
                  key={stage.id}
                  id={aliasId || stage.id}
                  className="flex flex-col justify-between rounded-3xl border border-border bg-background p-6 scroll-mt-24"
                >
                  <div>
                    {/* Anchor support for both direct ID and alias */}
                    <span id={stage.id} className="sr-only" />
                    {stage.id === "young-adulthood-independence" && (
                      <span id="adulthood" className="sr-only" />
                    )}
                    {stage.id === "ageing-elderhood" && (
                      <span id="elderhood" className="sr-only" />
                    )}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-widest text-primary">
                      Stage {stage.stepNumber} · {stage.ageContext}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-semibold text-foreground">
                      <Sparkles className="size-3 text-primary" />
                      {stage.status}
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-xl font-semibold text-foreground">
                    {stage.stageName}
                  </h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {stage.howLifeSakhiContributes}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-border flex items-center justify-between gap-2">
                  <Link
                    to="/life-stages/$stage"
                    params={{ stage: stage.id }}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
                  >
                    Explore Stage Guide
                    <ArrowRight className="size-4" />
                  </Link>
                  <Link
                    to={stage.ctaTo as any}
                    className="text-xs font-medium text-muted-foreground hover:text-foreground"
                  >
                    {stage.ctaLabel}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
        </div>
      </section>
    </div>
  );
}


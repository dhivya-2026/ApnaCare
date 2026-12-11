import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import { LIFE_STAGES, type LifeStage } from "@/data/lifesakhi";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import hero1 from "@/assets/hero-1.jpg";
import hero2 from "@/assets/hero-2.jpg";
import hero3 from "@/assets/hero-3.jpg";
import hero4 from "@/assets/hero-4.jpg";
import hero5 from "@/assets/hero-5.jpg";
import nursingCare from "@/assets/nursing-care.jpg";

const STAGE_IMAGES: Record<string, { src: string; alt: string }> = {
  "birth-early-childhood": {
    src: hero4,
    alt: "South Indian mother and newborn supported tenderly at home by a trained companion",
  },
  "childhood-development": {
    src: hero3,
    alt: "Safe, nurturing Indian family environment supporting children's learning and growth",
  },
  "adolescence-growing-up": {
    src: hero5,
    alt: "Young Indian woman commuting safely with LifeSakhi support",
  },
  "young-adulthood-independence": {
    src: hero2,
    alt: "Trained Indian Saha care professional delivering attentive healthcare assistance",
  },
  "womanhood-motherhood": {
    src: nursingCare,
    alt: "Professional nurse supporting maternal wellbeing and family recovery",
  },
  "ageing-elderhood": {
    src: hero1,
    alt: "Senior South Indian woman enjoying dignified daily care and companionship at home",
  },
};

function getBadgeClasses(status: LifeStage["status"]) {
  if (status === "Operational Now") {
    return "bg-primary/12 text-primary border-primary/25";
  }
  if (status === "Active Outreach & Expanding") {
    return "bg-terracotta/15 text-terracotta border-terracotta/30";
  }
  return "bg-wine-soft text-wine border-wine/25";
}

export function LifeStagesJourney({ compact = false }: { compact?: boolean }) {
  const [selectedId, setSelectedId] = useState<string>(LIFE_STAGES[0].id);
  const currentIndex = Math.max(
    0,
    LIFE_STAGES.findIndex((s) => s.id === selectedId)
  );
  const activeStage = LIFE_STAGES[currentIndex] ?? LIFE_STAGES[0];
  const stageVisual = STAGE_IMAGES[activeStage.id] ?? STAGE_IMAGES["ageing-elderhood"];

  const goPrev = () => {
    const prevIdx = (currentIndex - 1 + LIFE_STAGES.length) % LIFE_STAGES.length;
    setSelectedId(LIFE_STAGES[prevIdx].id);
  };

  const goNext = () => {
    const nextIdx = (currentIndex + 1) % LIFE_STAGES.length;
    setSelectedId(LIFE_STAGES[nextIdx].id);
  };

  return (
    <div className="space-y-6">
      {/* Progress & Previous/Next Interactive Timeline Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center rounded-full bg-wine text-wine-foreground px-3 py-1 text-xs font-bold tracking-wider">
            Chapter {activeStage.stepNumber} / 0{LIFE_STAGES.length}
          </span>
          <span className="text-xs font-semibold text-muted-foreground hidden sm:inline">
            {activeStage.ageContext}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={goPrev}
            aria-label="Previous life stage"
            className="size-10 rounded-full"
          >
            <ChevronLeft className="size-4" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={goNext}
            aria-label="Next life stage"
            className="size-10 rounded-full"
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>

      {/* Horizontal Scrollable / Responsive 6-Stage Timeline Strip */}
      <div
        role="tablist"
        aria-label="Life stages supported by LifeSakhi"
        className="flex gap-2.5 overflow-x-auto pb-2 snap-x snap-mandatory lg:grid lg:grid-cols-6 lg:overflow-visible lg:pb-0"
      >
        {LIFE_STAGES.map((stage, idx) => {
          const isSelected = stage.id === activeStage.id;
          return (
            <button
              key={stage.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setSelectedId(stage.id)}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight") {
                  e.preventDefault();
                  setSelectedId(LIFE_STAGES[(idx + 1) % LIFE_STAGES.length].id);
                } else if (e.key === "ArrowLeft") {
                  e.preventDefault();
                  setSelectedId(
                    LIFE_STAGES[(idx - 1 + LIFE_STAGES.length) % LIFE_STAGES.length].id
                  );
                }
              }}
              className={cn(
                "group relative min-w-[180px] lg:min-w-0 snap-start flex flex-col items-start rounded-2xl border p-3.5 text-left transition-all touch-target",
                isSelected
                  ? "border-primary bg-primary text-primary-foreground shadow-lift"
                  : "border-border bg-card text-foreground hover:border-primary/40 hover:bg-primary-soft/35"
              )}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span
                  className={cn(
                    "text-[11px] font-bold tracking-widest uppercase",
                    isSelected ? "text-gold" : "text-primary"
                  )}
                >
                  Stage {stage.stepNumber}
                </span>
                <span
                  className={cn(
                    "size-2 rounded-full transition-colors",
                    isSelected ? "bg-gold" : "bg-border group-hover:bg-primary/50"
                  )}
                />
              </div>
              <span className="mt-1.5 font-display text-sm font-semibold leading-snug">
                {stage.stageName}
              </span>
              <span
                className={cn(
                  "mt-1 text-[11px]",
                  isSelected ? "text-primary-foreground/80" : "text-muted-foreground"
                )}
              >
                {stage.ageContext}
              </span>
            </button>
          );
        })}
      </div>

      {/* Editorial Stage Detail Showcase */}
      <div
        role="tabpanel"
        aria-label={activeStage.stageName}
        className="overflow-hidden rounded-3xl border border-border bg-card shadow-soft"
      >
        <div className="grid lg:grid-cols-12">
          {/* Visual Column */}
          <div className="relative lg:col-span-5 min-h-[260px] lg:min-h-full bg-muted overflow-hidden">
            <img
              src={stageVisual.src}
              alt={stageVisual.alt}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/25 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 text-white space-y-2">
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded-full border bg-card/95 px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur",
                  getBadgeClasses(activeStage.status)
                )}
              >
                <Sparkles className="size-3" />
                {activeStage.status}
              </span>
              <p className="font-display text-lg sm:text-xl font-semibold leading-snug text-white">
                {activeStage.stageName} · {activeStage.ageContext}
              </p>
            </div>
          </div>

          {/* Content Column */}
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
                <div>
                  <span className="eyebrow text-wine">
                    Stage {activeStage.stepNumber} · {activeStage.ageContext}
                  </span>
                  <h3 className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold text-foreground leading-tight">
                    {activeStage.headline}
                  </h3>
                </div>
              </div>

              <div className={cn("mt-5 grid gap-4", compact ? "sm:grid-cols-2" : "sm:grid-cols-3")}>
                <div className="rounded-2xl bg-background/80 border border-border/70 p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    Key Challenges
                  </p>
                  <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-foreground">
                    {activeStage.challenges}
                  </p>
                </div>

                <div className="rounded-2xl bg-background/80 border border-border/70 p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    Support &amp; Opportunity Needed
                  </p>
                  <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-foreground">
                    {activeStage.supportNeeded}
                  </p>
                </div>

                {!compact && (
                  <div className="rounded-2xl bg-primary-soft/45 border border-primary/20 p-4 sm:col-span-3 lg:col-span-1">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-primary">
                      How LifeSakhi Contributes
                    </p>
                    <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-foreground">
                      {activeStage.howLifeSakhiContributes}
                    </p>
                  </div>
                )}
              </div>

              {compact && (
                <div className="mt-4 rounded-2xl bg-primary-soft/45 border border-primary/20 p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-primary">
                    How LifeSakhi Contributes
                  </p>
                  <p className="mt-1 text-xs sm:text-sm leading-relaxed text-foreground">
                    {activeStage.howLifeSakhiContributes}
                  </p>
                </div>
              )}

              <div className="mt-5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-2">
                  Applicable Programmes &amp; Services
                </p>
                <div className="flex flex-wrap gap-2">
                  {activeStage.programmesOrServices.map((item) => (
                    <span
                      key={item}
                      className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-foreground"
                    >
                      <CheckCircle2 className="size-3.5 text-primary shrink-0" />
                      <span>{item}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-border flex flex-wrap items-center justify-between gap-3">
              <Button asChild size="lg" variant="default" className="rounded-full px-6">
                <Link to="/life-stages/$stage" params={{ stage: activeStage.id }}>
                  Explore More
                  <ArrowRight className="size-4 ml-1" />
                </Link>
              </Button>
              <Button asChild size="default" variant="outline" className="rounded-full">
                <Link to={activeStage.ctaTo as any}>{activeStage.ctaLabel}</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

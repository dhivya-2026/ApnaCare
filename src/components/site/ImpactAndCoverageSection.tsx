import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Clock,
  Compass,
  MapPin,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Button } from "@/components/ui/button";
import { SERVICES } from "@/data/site";
import { TECHNOLOGY_CATEGORIES } from "@/data/offerings";
import {
  getOperationalCities,
  getPlannedExpansionCities,
  type CityClusterConfig,
} from "@/data/cityAvailability";
import { LIFESAKHI_PILLARS } from "@/data/lifesakhi";
import { cn } from "@/lib/utils";

function AnimatedCounter({ target, suffix = "" }: { target: number; suffix?: string }) {
  const [display, setDisplay] = useState<number>(target);
  const hasAnimated = useRef(false);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const prefersReduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || hasAnimated.current) return;

    if (typeof IntersectionObserver === "undefined") return;
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;
          const duration = 700;
          const start = performance.now();
          const tick = (now: number) => {
            const progress = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - progress, 3);
            setDisplay(Math.round(target * eased));
            if (progress < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [target]);

  return (
    <span ref={ref}>
      {display}
      {suffix}
    </span>
  );
}

const CITY_MAP_POSITIONS: Record<string, { x: number; y: number; labelOffsetY?: number }> = {
  hyderabad: { x: 185, y: 82, labelOffsetY: -14 },
  bengaluru: { x: 158, y: 174, labelOffsetY: -14 },
  chennai: { x: 256, y: 170, labelOffsetY: -14 },
  coimbatore: { x: 132, y: 238, labelOffsetY: 22 },
  pune: { x: 86, y: 54, labelOffsetY: -14 },
  mysuru: { x: 112, y: 196, labelOffsetY: 20 },
  kochi: { x: 96, y: 268, labelOffsetY: 20 },
};

export function ImpactAndCoverageSection() {
  const operationalCities = getOperationalCities();
  const plannedCities = getPlannedExpansionCities();
  const [selectedCitySlug, setSelectedCitySlug] = useState<string>(
    operationalCities[0]?.slug || "bengaluru"
  );
  const [canRenderChart, setCanRenderChart] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && typeof ResizeObserver !== "undefined") {
      setCanRenderChart(true);
    }
  }, []);

  const selectedCity: CityClusterConfig =
    operationalCities.find((c) => c.slug === selectedCitySlug) ||
    plannedCities.find((c) => c.slug === selectedCitySlug) ||
    operationalCities[0];

  // Strictly factual readiness metrics derived from live repo configuration
  const techOperationalCount = TECHNOLOGY_CATEGORIES.filter(
    (t) => t.status === "Operational"
  ).length;
  const techPartnerCount = TECHNOLOGY_CATEGORIES.filter(
    (t) => t.status === "Available Through Partners"
  ).length;
  const techEvalCount = TECHNOLOGY_CATEGORIES.filter(
    (t) => t.status === "Under Evaluation" || t.status === "Planned"
  ).length;

  const chartData = [
    {
      name: "Core Care Services",
      count: SERVICES.length,
      status: "Operational Now",
      color: "#344C42",
    },
    {
      name: "Active Metro Hubs",
      count: operationalCities.length,
      status: "Operational Now",
      color: "#B9583F",
    },
    {
      name: "Tech (Operational / Partner)",
      count: techOperationalCount + techPartnerCount,
      status: "Deployed / Partner",
      color: "#742F43",
    },
    {
      name: "Tech (Pilot / Roadmap)",
      count: techEvalCount,
      status: "Under Evaluation",
      color: "#D9A94D",
    },
    {
      name: "Ecosystem Pillars",
      count: LIFESAKHI_PILLARS.length,
      status: "Strategic Architecture",
      color: "#5E7A6D",
    },
  ];

  const allCitiesForMap = [...operationalCities, ...plannedCities.slice(0, 3)];

  return (
    <>
      {/* ─── VERIFIED IMPACT & ECOSYSTEM READINESS VISUALIZATION ────────────── */}
      <section
        id="impact"
        aria-labelledby="impact-viz-heading"
        className="section-spacing border-t border-border bg-primary-soft/25 scroll-mt-20"
      >
        <div className="container-page space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <span className="eyebrow text-primary inline-flex items-center gap-1.5">
                <BarChart3 className="size-3.5" />
                Verified Footprint &amp; Readiness
              </span>
              <h2
                id="impact-viz-heading"
                className="mt-2 font-display text-fluid-section font-semibold text-foreground"
              >
                Transparent milestones grounded in real operations.
              </h2>
              <p className="mt-2 text-sm sm:text-base text-muted-foreground">
                Every indicator reflects verified operational infrastructure—clearly separating active services and metros from programmes under evaluation or planned expansion.
              </p>
            </div>
            <Button asChild variant="outline" className="rounded-full shrink-0 self-start md:self-auto">
              <Link to="/pillars">
                Explore 6 Strategic Pillars
                <ArrowRight className="size-4 ml-1.5" />
              </Link>
            </Button>
          </div>

          {/* 4 Verified KPI Counters */}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-3xl border border-border bg-card p-6 shadow-2xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
                Documented Milestone
              </span>
              <p className="mt-2 font-display text-4xl font-bold text-foreground">
                <AnimatedCounter target={142} suffix="+" />
              </p>
              <p className="mt-1.5 text-sm font-semibold text-foreground">Families Supported</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Verified engagements coordinated across active South India hubs.
              </p>
            </div>

            <div className="rounded-3xl border border-border bg-card p-6 shadow-2xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-terracotta">
                Police &amp; ID Screened
              </span>
              <p className="mt-2 font-display text-4xl font-bold text-foreground">
                <AnimatedCounter target={48} suffix="+" />
              </p>
              <p className="mt-1.5 text-sm font-semibold text-foreground">
                Verified Saha Companions
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Completed 5-stage identity, address &amp; skills screening prior to duty.
              </p>
            </div>

            <div className="rounded-3xl border border-border bg-card p-6 shadow-2xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-wine">
                South India Operations
              </span>
              <p className="mt-2 font-display text-4xl font-bold text-foreground">
                <AnimatedCounter target={operationalCities.length} /> Metros
              </p>
              <p className="mt-1.5 text-sm font-semibold text-foreground">
                Active Operating Clusters
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Bengaluru, Chennai, Hyderabad &amp; Coimbatore with local coordinators.
              </p>
            </div>

            <div className="rounded-3xl border border-border bg-card p-6 shadow-2xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
                Cluster Standby Protocol
              </span>
              <p className="mt-2 font-display text-4xl font-bold text-primary">
                &lt; <AnimatedCounter target={90} /> min
              </p>
              <p className="mt-1.5 text-sm font-semibold text-foreground">
                Replacement Response Goal
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Localized standby priority dispatch in core operating sectors.
              </p>
            </div>
          </div>

          {/* Interactive Portfolio & Readiness Chart + Breakdown */}
          <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-soft grid gap-8 lg:grid-cols-12 items-center">
            <div className="lg:col-span-5 space-y-4">
              <span className="eyebrow text-wine">Ecosystem Readiness Audit</span>
              <h3 className="font-display text-2xl font-semibold text-foreground">
                Live Capabilities vs Expanding Programmes
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Our architecture transparently distinguishes immediately bookable care operations ({SERVICES.length} verified services across {operationalCities.length} metro hubs) from partner-delivered technology ({techOperationalCount + techPartnerCount} domains) and pilot/evaluation areas ({techEvalCount} domains).
              </p>
              <ul className="space-y-2 text-xs text-foreground pt-2">
                <li className="flex items-center gap-2">
                  <span className="size-2.5 rounded-full bg-[#344C42]" />
                  <span>
                    <strong>{SERVICES.length} Care Portfolios:</strong> Operational &amp; bookable online
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="size-2.5 rounded-full bg-[#742F43]" />
                  <span>
                    <strong>{techOperationalCount + techPartnerCount} Tech Areas:</strong> Live digital platforms &amp; partner devices
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="size-2.5 rounded-full bg-[#D9A94D]" />
                  <span>
                    <strong>{techEvalCount} Tech Areas:</strong> Ambient sensors &amp; AI analytics in pilot evaluation
                  </span>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-7 min-h-[270px] w-full min-w-0 flex flex-col justify-center">
              {canRenderChart ? (
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart
                    data={chartData}
                    layout="vertical"
                    margin={{ top: 8, right: 24, left: 12, bottom: 8 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2D5C8" horizontal={false} />
                    <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: "#302B2B" }} />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={165}
                      tick={{ fontSize: 11, fill: "#302B2B", fontWeight: 600 }}
                    />
                    <Tooltip
                      cursor={{ fill: "rgba(52, 76, 66, 0.06)" }}
                      contentStyle={{
                        borderRadius: "14px",
                        border: "1px solid #E2D5C8",
                        backgroundColor: "#FFFDFB",
                        fontSize: "12px",
                      }}
                    />
                    <Bar dataKey="count" radius={[0, 8, 8, 0]} barSize={24}>
                      {chartData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="space-y-3" aria-label="Ecosystem capability summary bars">
                  {chartData.map((item) => (
                    <div key={item.name} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span>{item.name}</span>
                        <span>{item.count}</span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-secondary overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.min(100, Math.round((item.count / 12) * 100))}%`,
                            backgroundColor: item.color,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ─── SOUTH INDIA GEOGRAPHIC COVERAGE EXPLORER ───────────────────────── */}
      <section
        id="south-india-coverage"
        aria-labelledby="south-india-coverage-heading"
        className="section-spacing border-t border-border bg-card scroll-mt-20"
      >
        <div className="container-page space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <span className="eyebrow text-terracotta inline-flex items-center gap-1.5">
                <Compass className="size-3.5" />
                South India Footprint
              </span>
              <h2
                id="south-india-coverage-heading"
                className="mt-2 font-display text-fluid-section font-semibold text-foreground"
              >
                Localized care hubs across South India.
              </h2>
              <p className="mt-2 text-sm sm:text-base text-muted-foreground">
                We expand deliberately—launching direct bookings only after local Saha vetting and standby cluster coverage are verified in each city sector.
              </p>
            </div>
            <Button asChild variant="outline" className="rounded-full shrink-0 self-start md:self-auto">
              <Link to="/cities">
                Explore All City Hubs
                <ArrowRight className="size-4 ml-1.5" />
              </Link>
            </Button>
          </div>

          <div className="grid gap-8 lg:grid-cols-12 items-stretch">
            {/* Interactive SVG Regional Network Map */}
            <div className="lg:col-span-5 rounded-3xl border border-border bg-background p-6 flex flex-col justify-between">
              <div className="flex items-center justify-between text-xs mb-3">
                <span className="font-bold uppercase tracking-wider text-primary">
                  Interactive Hub Selector
                </span>
                <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <span className="size-2.5 rounded-full bg-primary" /> Active
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="size-2.5 rounded-full bg-gold" /> Planned
                  </span>
                </div>
              </div>

              <div className="relative mx-auto w-full max-w-[340px]">
                <svg
                  viewBox="0 0 320 310"
                  role="img"
                  aria-label="Map of LifeSakhi operational hubs across South India: Bengaluru, Chennai, Hyderabad, and Coimbatore"
                  className="w-full h-auto"
                >
                  {/* Stylized Peninsular India outline */}
                  <path
                    d="M52,22 L248,22 L274,108 L268,184 L212,248 L156,296 L118,284 L74,218 L48,132 Z"
                    fill="#EFE5DB"
                    stroke="#DCCEC0"
                    strokeWidth="2"
                  />
                  {/* Hub network lines connecting active 4 metros */}
                  <line x1="185" y1="82" x2="158" y2="174" stroke="#344C42" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.45" />
                  <line x1="185" y1="82" x2="256" y2="170" stroke="#344C42" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.45" />
                  <line x1="158" y1="174" x2="256" y2="170" stroke="#344C42" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.45" />
                  <line x1="158" y1="174" x2="132" y2="238" stroke="#344C42" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.45" />
                  <line x1="256" y1="170" x2="132" y2="238" stroke="#344C42" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.45" />

                  {allCitiesForMap.map((city) => {
                    const pos = CITY_MAP_POSITIONS[city.slug];
                    if (!pos) return null;
                    const isSelected = selectedCity.slug === city.slug;
                    const isActive = city.tier === "ACTIVE_METRO";
                    return (
                      <g
                        key={city.slug}
                        onClick={() => setSelectedCitySlug(city.slug)}
                        className="cursor-pointer"
                        role="button"
                        tabIndex={0}
                        aria-label={`Inspect ${city.name} service coverage`}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setSelectedCitySlug(city.slug);
                          }
                        }}
                      >
                        {isSelected && (
                          <circle
                            cx={pos.x}
                            cy={pos.y}
                            r="16"
                            fill={isActive ? "#344C42" : "#D9A94D"}
                            opacity="0.18"
                          />
                        )}
                        <circle
                          cx={pos.x}
                          cy={pos.y}
                          r={isSelected ? 8 : 6}
                          fill={isActive ? (isSelected ? "#B9583F" : "#344C42") : "#D9A94D"}
                          stroke="#FFFDFB"
                          strokeWidth="2"
                        />
                        <text
                          x={pos.x}
                          y={pos.y + (pos.labelOffsetY ?? -12)}
                          textAnchor="middle"
                          fontSize="11"
                          fontWeight={isSelected ? "700" : "600"}
                          fill="#302B2B"
                        >
                          {city.name}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5 justify-center">
                {operationalCities.map((c) => (
                  <button
                    key={c.slug}
                    type="button"
                    onClick={() => setSelectedCitySlug(c.slug)}
                    className={cn(
                      "rounded-full px-3 py-1.5 text-xs font-semibold transition-all",
                      selectedCity.slug === c.slug
                        ? "bg-primary text-primary-foreground shadow-2xs"
                        : "border border-border bg-card text-foreground hover:border-primary/40"
                    )}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Selected Hub Details Panel */}
            <div className="lg:col-span-7 rounded-3xl border border-border bg-background p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-wine">
                      {selectedCity.state} ·{" "}
                      {selectedCity.tier === "ACTIVE_METRO"
                        ? "Direct Metro Hub"
                        : "Planned Expansion Evaluation"}
                    </span>
                    <h3 className="mt-1 font-display text-3xl font-semibold text-foreground">
                      {selectedCity.name}
                    </h3>
                  </div>

                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold",
                      selectedCity.tier === "ACTIVE_METRO"
                        ? "border-primary/25 bg-primary-soft text-primary"
                        : "border-gold/50 bg-gold-soft text-gold-foreground"
                    )}
                  >
                    <span
                      className={cn(
                        "size-2 rounded-full",
                        selectedCity.tier === "ACTIVE_METRO" ? "bg-primary" : "bg-gold"
                      )}
                    />
                    {selectedCity.statusBadge}
                  </span>
                </div>

                {selectedCity.commandCenterAddress && (
                  <p className="text-xs sm:text-sm text-muted-foreground flex items-start gap-2">
                    <MapPin className="size-4 text-primary shrink-0 mt-0.5" />
                    <span>
                      <strong>Care Desk:</strong> {selectedCity.commandCenterAddress}
                    </span>
                  </p>
                )}

                {selectedCity.expansionEvaluationNotes && (
                  <p className="rounded-2xl border border-gold/40 bg-gold-soft/50 p-4 text-xs sm:text-sm text-foreground">
                    {selectedCity.expansionEvaluationNotes}
                  </p>
                )}

                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-2.5">
                    Verified Sectors &amp; Readiness Zones ({selectedCity.coverageZones.length})
                  </p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {selectedCity.coverageZones.slice(0, 6).map((zone) => (
                      <div
                        key={zone.name}
                        className="flex items-center justify-between gap-2 rounded-xl border border-border bg-card px-3 py-2 text-xs"
                      >
                        <span className="font-medium text-foreground truncate">{zone.name}</span>
                        <span
                          className={cn(
                            "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold",
                            zone.readiness === "Operational"
                              ? "bg-primary-soft text-primary"
                              : zone.readiness === "Assessment required"
                              ? "bg-amber-500/15 text-amber-800"
                              : "bg-secondary text-muted-foreground"
                          )}
                        >
                          {zone.readiness}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 pt-2 text-xs">
                  <div className="rounded-2xl border border-border bg-card p-3.5 flex items-center gap-2.5">
                    <Clock className="size-4 text-primary shrink-0" />
                    <div>
                      <span className="block text-[10px] font-bold uppercase text-muted-foreground">
                        Continuity Protocol
                      </span>
                      <span className="font-semibold text-foreground">
                        {selectedCity.operationalClusterSLA || "Pre-launch Cluster Evaluation"}
                      </span>
                    </div>
                  </div>
                  <div className="rounded-2xl border border-border bg-card p-3.5 flex items-center gap-2.5">
                    <ShieldCheck className="size-4 text-primary shrink-0" />
                    <div>
                      <span className="block text-[10px] font-bold uppercase text-muted-foreground">
                        Sector Availability Notice
                      </span>
                      <span className="font-semibold text-foreground">
                        Peripheral corridors verified prior to shift confirmation
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-border flex flex-wrap gap-3">
                {selectedCity.tier === "ACTIVE_METRO" ? (
                  <>
                    <Button asChild variant="warm" className="rounded-full">
                      <Link to="/booking" search={{ city: selectedCity.name }}>
                        Request Support in {selectedCity.name}
                        <ArrowRight className="size-4 ml-1.5" />
                      </Link>
                    </Button>
                    <Button asChild variant="outline" className="rounded-full">
                      <Link to="/cities/$city" params={{ city: selectedCity.slug }}>
                        Inspect Full {selectedCity.name} Coverage
                      </Link>
                    </Button>
                  </>
                ) : (
                  <Button asChild variant="default" className="rounded-full">
                    <Link to="/contact" search={{ city: selectedCity.name }}>
                      Register City Expansion Interest
                      <ArrowRight className="size-4 ml-1.5" />
                    </Link>
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

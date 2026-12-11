import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Clock,
  FileCheck2,
  HeartHandshake,
  MessageCircle,
  ReceiptIndianRupee,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const TRUST_PILLARS = [
  {
    step: "01",
    title: "Verified People",
    detail:
      "Every placed Saha undergoes government photo ID verification, police clearance filing, residential address screening, and practical skills evaluation prior to home assignment.",
    badge: "5-Stage Vetting",
    icon: ShieldCheck,
  },
  {
    step: "02",
    title: "Right-Fit Matching",
    detail:
      "Requirements are matched against verified competencies, South Indian language familiarity (Tamil, Kannada, Telugu, Malayalam, Hindi, English), and local cluster proximity.",
    badge: "Competency + Language",
    icon: UserCheck,
  },
  {
    step: "03",
    title: "Clear Responsibilities",
    detail:
      "Strict statutory scope separation: non-clinical Saha companions handle daily living and bedside vigilance; licensed GNM/B.Sc nurses perform clinical procedures under doctor orders.",
    badge: "Clinical Safety",
    icon: FileCheck2,
  },
  {
    step: "04",
    title: "Predictable Continuity",
    detail:
      "Active South Indian metro clusters maintain a localized 90-minute regional standby backup protocol to coordinate replacement if an assigned caregiver faces an emergency.",
    badge: "Cluster Standby SLA",
    icon: Clock,
  },
  {
    step: "05",
    title: "Transparent Pricing",
    detail:
      "Upfront per-day, per-shift, and monthly schedules with zero agency commissions, zero deposits, and compliant 18% GST tax invoices (SAC 9993) on every confirmed booking.",
    badge: "SAC 9993 GST",
    icon: ReceiptIndianRupee,
  },
  {
    step: "06",
    title: "Ongoing Coordination",
    detail:
      "Structured daily WhatsApp care summaries paired with 24/7 South Indian coordinator desks ensure families living across cities or abroad never feel out of touch.",
    badge: "Daily WhatsApp Updates",
    icon: MessageCircle,
  },
];

export function TrustCredibilitySection() {
  return (
    <section
      id="trust-framework"
      aria-labelledby="trust-framework-heading"
      className="section-spacing border-t border-border bg-background scroll-mt-20"
    >
      <div className="container-page space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="eyebrow text-primary inline-flex items-center gap-1.5">
              <HeartHandshake className="size-3.5" />
              Trust &amp; Operational Governance
            </span>
            <h2
              id="trust-framework-heading"
              className="mt-2 font-display text-fluid-section font-semibold text-foreground"
            >
              Built on six measurable commitments of trust.
            </h2>
            <p className="mt-2 text-sm sm:text-base text-muted-foreground">
              Inviting support into a family&apos;s home or hospital ward demands complete transparency. Here is how our verification, clinical boundaries, and continuity processes work in practice.
            </p>
          </div>
          <Button asChild variant="outline" className="rounded-full shrink-0 self-start md:self-auto">
            <Link to="/safety">
              Full Safety &amp; Screening Protocol
              <ArrowRight className="size-4 ml-1.5" />
            </Link>
          </Button>
        </div>

        {/* 6-Commitment Trust Grid */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {TRUST_PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.step}
                className="rounded-3xl border border-border bg-card p-6 shadow-2xs hover:border-primary/40 hover:shadow-lift transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="grid size-11 place-items-center rounded-2xl bg-primary-soft text-primary">
                      <Icon className="size-5" />
                    </span>
                    <span className="rounded-full border border-border bg-background px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-wine">
                      {item.badge}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-xl font-semibold text-foreground">
                    {item.step}. {item.title}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

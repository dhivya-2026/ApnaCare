import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  MessageCircle,
  Phone,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { EnquiryForm } from "@/components/site/EnquiryForm";
import { VisitorIntentDiscovery } from "@/components/site/VisitorIntentDiscovery";
import { LifeStagesJourney } from "@/components/site/LifeStagesJourney";
import { OfferingsBentoSection } from "@/components/site/OfferingsBentoSection";
import { SupportDivisionsSection } from "@/components/site/SupportDivisionsSection";
import { UniversalCareConfigurator } from "@/components/site/UniversalCareConfigurator";
import { SahaShowcaseSection } from "@/components/site/SahaShowcaseSection";
import { TrustCredibilitySection } from "@/components/site/TrustCredibilitySection";
import { ImpactAndCoverageSection } from "@/components/site/ImpactAndCoverageSection";
import { ConnectedEcosystemSection } from "@/components/site/ConnectedEcosystemSection";
import { PillarsGrid } from "@/components/site/PillarsGrid";
import { CareRecoveryStory } from "@/components/site/CareRecoveryStory";
import { BusinessEnquiryModal } from "@/components/site/BusinessEnquiryModal";
import { TechEnquiryModal } from "@/components/site/TechEnquiryModal";
import { SITE, buildWhatsAppUrl } from "@/data/site";
import { LIFESAKHI_BRAND } from "@/data/lifesakhi";
import { type TechSolutionCategory } from "@/data/offerings";
import { WOMEN_LEADERSHIP, STRATEGIC_INVESTOR_PARTNER } from "@/routes/about";
import { seo } from "@/lib/seo";
import { buildOrganizationSchema, buildFaqPageSchema } from "@/data/enterprise-content";

import hero1 from "@/assets/hero-1.jpg";
import hero2 from "@/assets/hero-2.jpg";
import hero4 from "@/assets/hero-4.jpg";
import hero5 from "@/assets/hero-5.jpg";

const FAQS = [
  {
    q: "What is LifeSakhi and what does it stand for?",
    a: "LifeSakhi is an integrated women-and-child development and lifelong wellbeing organisation. We unite verified, human-led Care & Assistance services (elderly companionship, hospital bedside assistance, registered nursing, and postnatal support) with modern health-tech solutions, women Self-Help Group (SHG) employment, and community child protection initiatives across South India.",
  },
  {
    q: "How are LifeSakhi Saha care companions vetted and trained?",
    a: "Every Saha care companion completes our rigorous 5-stage background verification protocol: government photo ID authentication, official police verification filing, residential address checks, professional reference reviews, and practical caregiving skills evaluation before assignment.",
  },
  {
    q: "What is the difference between a Saha care companion and a registered nurse?",
    a: "A Saha companion provides empathetic personal care—daily living support, mobility assistance, hospital bedside vigilance, feeding accompaniment, and oral medication logging. Registered nurses (GNM / B.Sc Nursing) are medically licensed for clinical procedures including sterile wound dressings, IV infusions, and catheter management under physician prescription.",
  },
  {
    q: "How do your Technology Solutions integrate with home care?",
    a: "Our Technology Solutions (Remote Patient Monitoring, Telehealth, Smart-Home Sensors, Wearable SOS Bands, and Fall Prevention) complement our human caregivers. Sensors monitor safety risks while wearable bands and RPM feed vitals into coordinated portals so visiting nurses and remote family members stay informed.",
  },
  {
    q: "Are care service rates transparent with statutory invoicing?",
    a: "Yes. All care service rates are published transparently on a per-day, per-shift, or monthly basis with zero agency markups or hidden fees. Every confirmed booking includes statutory 18% GST tax invoices (SAC 9993).",
  },
];

export const Route = createFileRoute("/")({
  head: () =>
    seo(
      "LifeSakhi — Empowering Women. Enriching Lives.",
      "Every stage of life deserves support, dignity and opportunity. LifeSakhi brings together care, assistance, opportunities and technology to support women, children and families across South India.",
      {
        canonical: "https://apna-care.vercel.app",
        keywords: [
          "LifeSakhi",
          "women empowerment South India",
          "women and child development India",
          "elderly care at home Bengaluru Chennai Hyderabad Coimbatore",
          "remote patient monitoring India",
          "hospital bedside attendant",
          "postnatal and newborn care",
          "women self help group employment",
        ],
        schema: [buildOrganizationSchema(), buildFaqPageSchema(FAQS)],
      }
    ),
  component: HomePage,
});

export function HomePage() {
  const [homeBizOpen, setHomeBizOpen] = useState(false);
  const [techModalOpen, setTechModalOpen] = useState(false);
  const [selectedTech, setSelectedTech] = useState<TechSolutionCategory | null>(null);
  const [showConfigurator, setShowConfigurator] = useState(false);

  const waUrl = buildWhatsAppUrl("Hi LifeSakhi! I would like to learn more or request support.");

  return (
    <div className="bg-background">
      {/* ─── 1. EDITORIAL HERO SECTION ─────────────────────────────────────────── */}
      <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-ivory-deep/55 via-background to-background py-14 sm:py-20 lg:py-24">
        <div className="container-page grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 animate-fade-up">
            <div className="inline-flex items-center gap-2 rounded-full border border-wine/20 bg-card px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-wine shadow-2xs">
              <Sparkles className="size-3.5 text-gold" />
              <span>{LIFESAKHI_BRAND.tagline}</span>
            </div>

            <h1 className="mt-5 font-display text-fluid-hero font-semibold text-foreground text-balance">
              Every stage of life deserves support, dignity and opportunity.
            </h1>

            <p className="mt-5 max-w-2xl text-fluid-body text-muted-foreground leading-relaxed">
              LifeSakhi brings together care, assistance, opportunities and technology to support women, children and families through every stage of life.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Button asChild size="lg" variant="default" className="rounded-full px-7 min-h-[48px]">
                <a href="#how-can-we-help">
                  Explore LifeSakhi
                  <ArrowRight className="size-4 ml-1.5" />
                </a>
              </Button>
              <Button asChild size="lg" variant="warm" className="rounded-full px-7 min-h-[48px]">
                <Link to="/booking">Request Assistance</Link>
              </Button>
            </div>

            <div className="mt-8 pt-6 border-t border-border/80 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs font-medium text-muted-foreground">
              <span className="inline-flex items-center gap-1.5 text-foreground">
                <CheckCircle2 className="size-4 text-primary shrink-0" />
                Bengaluru · Chennai · Hyderabad · Coimbatore
              </span>
              <span className="inline-flex items-center gap-1.5 text-foreground">
                <ShieldCheck className="size-4 text-primary shrink-0" />
                Police &amp; Photo ID Verified Sahas
              </span>
              <span className="inline-flex items-center gap-1.5 text-foreground">
                <BadgeCheck className="size-4 text-wine shrink-0" />
                Women-Led &amp; SHG Connected
              </span>
            </div>
          </div>

          {/* Authentic South Indian Visual Editorial Collage */}
          <div className="lg:col-span-5 grid grid-cols-12 gap-3.5 animate-fade-in">
            <div className="col-span-6 space-y-3.5">
              <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-soft">
                <img
                  src={hero4}
                  alt="South Indian mother and newborn cared for by a trained LifeSakhi companion"
                  width={600}
                  height={750}
                  fetchPriority="high"
                  className="aspect-[4/5] w-full object-cover"
                />
              </div>
              <div className="rounded-2xl border border-wine/20 bg-card p-4 shadow-2xs">
                <p className="text-[11px] font-bold uppercase tracking-wider text-wine">
                  Two-Way Impact
                </p>
                <p className="mt-1 text-xs text-muted-foreground leading-snug">
                  Supporting families across life stages while creating dignified careers for women.
                </p>
              </div>
            </div>

            <div className="col-span-6 space-y-3.5 pt-6">
              <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-soft">
                <img
                  src={hero1}
                  alt="Elderly South Indian woman supported with warmth and dignity by a Saha companion"
                  width={600}
                  height={750}
                  fetchPriority="high"
                  className="aspect-[4/5] w-full object-cover"
                />
              </div>
              <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xs">
                <img
                  src={hero5}
                  alt="Indian woman commuter travelling safely with confidence"
                  width={600}
                  height={375}
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 2. VISITOR-INTENT DISCOVERY ("How can LifeSakhi help you today?") ─── */}
      <VisitorIntentDiscovery />

      {/* ─── 3. INTERACTIVE LIFE STAGES EXPERIENCE ─────────────────────────────── */}
      <section
        id="life-stages"
        aria-labelledby="life-stages-heading"
        className="section-spacing border-b border-border bg-background scroll-mt-20"
      >
        <div className="container-page space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <span className="eyebrow text-wine">Lifelong Continuum</span>
              <h2
                id="life-stages-heading"
                className="mt-2 font-display text-fluid-section font-semibold text-foreground"
              >
                LifeSakhi – A journey through every stage.
              </h2>
              <p className="mt-2 text-sm sm:text-base text-muted-foreground">
                Move chapter by chapter from early childhood through senior dignity to discover needs, active care services, and developing community programmes.
              </p>
            </div>
            <Button asChild variant="outline" className="rounded-full shrink-0 self-start md:self-auto">
              <Link to="/life-stages">
                Explore All 6 Chapters
                <ArrowRight className="size-4 ml-1.5" />
              </Link>
            </Button>
          </div>

          <LifeStagesJourney compact />
        </div>
      </section>

      {/* ─── 4. OFFERINGS & SERVICE DISCOVERY BENTO SHOWCASE ───────────────────── */}
      <section id="offerings" className="section-spacing bg-card/60 scroll-mt-20">
        <div className="container-page space-y-12">
          <OfferingsBentoSection
            onOpenTechModal={(tech) => {
              setSelectedTech(tech);
              setTechModalOpen(true);
            }}
            onOpenBusinessModal={() => setHomeBizOpen(true)}
          />

          {/* Three Support Divisions Discovery */}
          <div className="rounded-3xl border border-border bg-background/80 p-2 sm:p-4">
            <SupportDivisionsSection />
          </div>

          {/* Expandable Universal Care Plan Configurator (keeps homepage clean & interactive) */}
          <div className="rounded-3xl border border-border bg-card shadow-soft overflow-hidden">
            <div className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-primary-soft/45 via-card to-wine-soft/30">
              <div className="space-y-1 max-w-2xl">
                <span className="eyebrow text-primary inline-flex items-center gap-1.5">
                  <SlidersHorizontal className="size-3.5" />
                  Interactive Care Estimator
                </span>
                <h3 className="font-display text-xl sm:text-2xl font-semibold text-foreground">
                  Configure a tailored care schedule &amp; GST estimate
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Select your city, care recipients, shift pattern, and assistance focus to generate an immediate transparent plan.
                </p>
              </div>
              <Button
                type="button"
                variant={showConfigurator ? "outline" : "default"}
                size="lg"
                onClick={() => setShowConfigurator((v) => !v)}
                aria-expanded={showConfigurator}
                className="rounded-full shrink-0"
              >
                <span>{showConfigurator ? "Hide Care Configurator" : "Open Care Plan Builder"}</span>
                <ChevronDown
                  className={`size-4 ml-1.5 transition-transform ${showConfigurator ? "rotate-180" : ""}`}
                />
              </Button>
            </div>

            {showConfigurator && (
              <div className="p-4 sm:p-8 border-t border-border animate-fade-in">
                <UniversalCareConfigurator />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ─── 5. SAHA EXPERIENCE ("Meet the people behind your peace of mind.") ── */}
      <SahaShowcaseSection />

      {/* ─── 6. TRUST & CREDIBILITY FRAMEWORK ──────────────────────────────────── */}
      <TrustCredibilitySection />

      {/* ─── 7 & 8. IMPACT DATA VISUALIZATION & SOUTH INDIA COVERAGE ───────────── */}
      <ImpactAndCoverageSection />

      {/* ─── 9. CONNECTED DIGITAL ECOSYSTEM (4 SPECIALISED APPS) ───────────────── */}
      <ConnectedEcosystemSection />

      {/* ─── 10. EDITORIAL STORYTELLING: LEADERSHIP, SHG OUTREACH & PILLARS ────── */}
      <section id="initiatives" className="section-spacing border-t border-border bg-card scroll-mt-20">
        <div className="container-page space-y-14">
          {/* SHG Grassroots Story */}
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-3xl border border-border shadow-soft">
                <img
                  src={hero2}
                  alt="LifeSakhi Saha care companion delivering warm recovery assistance"
                  loading="lazy"
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
            </div>
            <div className="lg:col-span-6 space-y-4">
              <span className="eyebrow text-terracotta">Our Story &amp; Community Impact</span>
              <h2 className="font-display text-fluid-section font-semibold text-foreground">
                From Grassroots Self-Help Groups to Dignified Care Careers
              </h2>
              <p className="text-fluid-body text-muted-foreground leading-relaxed">
                Led by Women Self-Help Group Outreach Manager <strong>Prof. Shoba T</strong>, LifeSakhi partners with community women&apos;s groups across South India to train women in practical caregiving, patient safety, and respectful bedside care—creating verified, fair-wage livelihood pathways.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <Button asChild size="lg" className="rounded-full">
                  <Link to="/become-an-attendant">
                    Become a Saha
                    <ArrowRight className="size-4 ml-1.5" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="rounded-full">
                  <Link to="/about">Read Our Full Story</Link>
                </Button>
              </div>
            </div>
          </div>

          {/* Women Leadership & TRUSTGRID.AI Strategic Alliance */}
          <div id="trust" className="space-y-8 scroll-mt-20">
            <div className="max-w-2xl">
              <span className="eyebrow text-wine">Women-Led Governance</span>
              <h2 className="mt-2 font-display text-fluid-section font-semibold text-foreground">
                Guided by Women Leadership &amp; Strategic Partners
              </h2>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {WOMEN_LEADERSHIP.map((leader) => (
                <article
                  key={leader.id}
                  className="rounded-3xl border border-border bg-background p-6 sm:p-8 shadow-2xs"
                >
                  <div className="flex items-center gap-4">
                    <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground font-display text-lg font-bold">
                      {leader.initials}
                    </div>
                    <div>
                      <h3 className="font-display text-xl font-semibold text-foreground">
                        {leader.name}
                      </h3>
                      <p className="text-sm font-medium text-wine">{leader.designation}</p>
                    </div>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                    {leader.roleDescription}
                  </p>
                  {leader.quote && (
                    <blockquote className="mt-4 border-l-2 border-gold pl-4 text-sm italic text-foreground">
                      &ldquo;{leader.quote}&rdquo;
                    </blockquote>
                  )}
                </article>
              ))}
            </div>

            {/* Strategic Investor & Partner Spotlight — TRUSTGRID.AI */}
            <div className="rounded-3xl border border-border bg-primary-soft/35 p-6 sm:p-10 shadow-2xs">
              <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-4 flex flex-col items-start">
                  <span className="eyebrow">{STRATEGIC_INVESTOR_PARTNER.sectionEyebrow}</span>
                  <img
                    src={STRATEGIC_INVESTOR_PARTNER.logo}
                    alt="TRUSTGRID.AI official logo"
                    loading="lazy"
                    className="mt-4 h-14 w-auto object-contain"
                  />
                  <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-card px-3 py-1 text-xs font-semibold text-foreground border border-border">
                    <BadgeCheck className="size-3.5 text-primary" />
                    {STRATEGIC_INVESTOR_PARTNER.designation}
                  </span>
                </div>
                <div className="lg:col-span-8">
                  <h3 className="font-display text-2xl font-semibold text-foreground">
                    {STRATEGIC_INVESTOR_PARTNER.heading}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {STRATEGIC_INVESTOR_PARTNER.partnershipStatement}
                  </p>
                  <div className="mt-5">
                    <Button asChild variant="outline" className="rounded-full">
                      <a
                        href={STRATEGIC_INVESTOR_PARTNER.website}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Explore TRUSTGRID.AI
                        <ExternalLink className="size-4 ml-1.5" />
                      </a>
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 6 Organisational Pillars */}
          <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <span className="eyebrow text-primary">Organisational Architecture</span>
                <h2 className="mt-2 font-display text-fluid-section font-semibold text-foreground">
                  Six Connected Pillars of Impact
                </h2>
              </div>
              <Button asChild variant="outline" className="rounded-full">
                <Link to="/pillars">
                  Inspect All Pillars
                  <ArrowRight className="size-4 ml-1.5" />
                </Link>
              </Button>
            </div>
            <PillarsGrid />
          </div>
        </div>
      </section>

      {/* ─── 11. RECOVERY STORY & FREQUENTLY ASKED QUESTIONS ────────────────────── */}
      <section id="stories" className="bg-background scroll-mt-20">
        <CareRecoveryStory />

        <div className="container-page py-16 md:py-20">
          <div className="max-w-4xl mx-auto">
            <div className="text-center">
              <span className="eyebrow text-wine">Clarity &amp; Transparency</span>
              <h2 className="mt-2 font-display text-fluid-section font-semibold text-foreground">
                Frequently Asked Questions
              </h2>
            </div>

            <div className="mt-8 rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-2xs">
              <Accordion type="single" collapsible className="w-full">
                {FAQS.map((faq, idx) => (
                  <AccordionItem
                    key={faq.q}
                    value={`item-${idx}`}
                    className={idx === FAQS.length - 1 ? "border-b-0" : ""}
                  >
                    <AccordionTrigger className="text-left font-semibold text-foreground text-sm sm:text-base py-4 hover:no-underline hover:text-primary">
                      {faq.q}
                    </AccordionTrigger>
                    <AccordionContent className="text-xs sm:text-sm text-muted-foreground leading-relaxed pb-4">
                      {faq.a}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>

              <div className="mt-6 pt-5 border-t border-border flex justify-center">
                <Button asChild variant="outline" size="sm" className="rounded-full">
                  <Link to="/faq">
                    Browse Full FAQ Directory
                    <ArrowRight className="size-3.5 ml-1.5" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 12. DIFFERENTIATED FINAL CTA & COORDINATOR DESK ───────────────────── */}
      <section id="enquiry" className="container-page pb-16 md:pb-24 scroll-mt-20">
        <div className="rounded-[2.5rem] bg-ink p-8 text-ink-foreground md:p-14 shadow-lift border border-white/10">
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
            <div>
              <span className="eyebrow text-coral">LifeSakhi · South India</span>
              <h2 className="mt-3 max-w-lg text-balance font-display text-3xl font-semibold md:text-4xl lg:text-5xl text-white leading-tight">
                Together, We Can Build Stronger Futures.
              </h2>
              <p className="mt-4 max-w-md text-base sm:text-lg text-ink-foreground/80 leading-relaxed">
                Whether your family needs dependable Saha support, you wish to build a dignified caregiving career, or your organisation seeks to collaborate, begin here.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#25D366] bg-[#25D366]/20 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur hover:bg-[#25D366]/30 transition-colors min-h-[48px]"
                >
                  <MessageCircle className="size-4 text-[#25D366]" />
                  Chat on WhatsApp
                </a>
                <Button
                  asChild
                  size="lg"
                  variant="warm"
                  className="rounded-full min-h-[48px]"
                >
                  <Link to="/booking">Request Care Support</Link>
                </Button>
                <Button
                  type="button"
                  size="lg"
                  variant="ghost"
                  onClick={() => setHomeBizOpen(true)}
                  className="rounded-full text-white hover:bg-white/10 min-h-[48px]"
                >
                  Institutional Partnership
                </Button>
              </div>

              <div className="mt-8 pt-6 border-t border-white/15 flex flex-wrap items-center gap-4 text-xs text-white/75">
                <a
                  href={`tel:${SITE.SUPPORT_PHONE_TEL}`}
                  className="flex items-center gap-1.5 font-medium text-white/95 hover:underline"
                >
                  <Phone className="size-3.5 text-coral" />
                  24/7 Coordinator Desk: {SITE.SUPPORT_PHONE}
                </a>
                <span>•</span>
                <span>Bengaluru · Chennai · Hyderabad · Coimbatore</span>
              </div>
            </div>

            <div className="rounded-3xl bg-background p-6 text-foreground shadow-lift">
              <EnquiryForm
                title="Connect With LifeSakhi"
                subtitle="Share your family care requirement, Saha interest, or partnership enquiry."
                className="bg-transparent"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Modals */}
      <BusinessEnquiryModal open={homeBizOpen} onOpenChange={setHomeBizOpen} />
      <TechEnquiryModal
        open={techModalOpen}
        onOpenChange={setTechModalOpen}
        technology={selectedTech}
      />
    </div>
  );
}

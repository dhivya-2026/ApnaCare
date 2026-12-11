import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { z } from "zod";
import {
  Heart,
  Building2,
  Stethoscope,
  Baby,
  Plane,
  MapPin,
  Train,
  Layers,
  Activity,
  ShieldCheck,
  Home,
  AlertCircle,
  Sparkles,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  RefreshCw,
  Phone,
  Users,
  Briefcase,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHero } from "@/components/site/Cards";
import { BusinessEnquiryModal } from "@/components/site/BusinessEnquiryModal";
import {
  DynamicQuestionRenderer,
  type UploadedDocMeta,
} from "@/components/site/booking/DynamicQuestionRenderer";
import {
  RecipientAndScheduleStep,
  type CustomerProfileDraft,
  type RecipientDraft,
  type ScheduleDraft,
} from "@/components/site/booking/RecipientAndScheduleStep";
import {
  DEFAULT_BOOKING_CONFIG,
  resolveBookingOffering,
  validateDynamicQuestions,
  isQuestionVisible,
  type BookingConfigBundle,
  type BookingDomainId,
  type BookingOfferingConfig,
} from "@/data/universalBookingConfig";
import {
  DEFAULT_PRICING_RULES,
  DEFAULT_PRICING_VERSION,
  DEFAULT_CITY_CONFIGS,
  calculateUniversalBookingPrice,
  checkConfigurableCityAvailability,
  type PricingRuleConfig,
  type CityAvailabilityConfig,
} from "@/data/bookingPricingAndCities";
import { SITE, formatINR } from "@/data/site";
import { getCustomerAppUrl, getCustomerBookingHandoffUrl } from "@/lib/ecosystemApps";
import { getSupabaseBrowserClient } from "@/lib/supabaseBrowser";
import { findPromo, getSavedPromo, savePromo } from "@/lib/promo";
import { track, submitLeadWithReliability } from "@/lib/analytics";
import { getSavedCustomer, saveCustomer } from "@/lib/unifiedBookingEngine";
import { seo } from "@/lib/seo";
import { cn } from "@/lib/utils";
import type { FamilyMemberRecord } from "@/server/auth/types";

export const Route = createFileRoute("/booking")({
  validateSearch: z.object({
    domain: z.string().optional(),
    service: z.string().optional(),
    city: z.string().optional(),
    category: z.string().optional(),
    duration: z.string().optional(),
    time: z.string().optional(),
    hours: z.string().optional(),
    shift: z.string().optional(),
    schedule: z.string().optional(),
    planId: z.string().optional(),
    resume: z.string().optional(),
  }),
  head: () =>
    seo(
      "Universal Care & Technology Booking — LifeSakhi",
      "Book verified Saha home care, nursing, postnatal support, travel & railway/airport assistance, or explore assisted living technology in Bengaluru, Chennai, Hyderabad & Coimbatore."
    ),
  component: UniversalBookingPage,
});

const DRAFT_STORAGE_KEY = "lifesakhi_universal_booking_draft_v1";

const STEPS = [
  "Select Domain",
  "Select Offering",
  "Requirements",
  "Who, Where & When",
  "Review & Submit",
];

const ICON_MAP: Record<BookingOfferingConfig["iconName"], React.ElementType> = {
  Heart,
  Building2,
  Stethoscope,
  Baby,
  Plane,
  MapPin,
  Train,
  Layers,
  Activity,
  ShieldCheck,
  Home,
  AlertCircle,
  Sparkles,
};

function UniversalBookingPage() {
  const search = Route.useSearch();

  const [config, setConfig] = useState<BookingConfigBundle>(DEFAULT_BOOKING_CONFIG);
  const [pricingRules, setPricingRules] = useState<PricingRuleConfig[]>(DEFAULT_PRICING_RULES);
  const [pricingVersion, setPricingVersion] = useState<number>(DEFAULT_PRICING_VERSION);
  const [cityConfigs, setCityConfigs] = useState<CityAvailabilityConfig[]>(DEFAULT_CITY_CONFIGS);
  const [savedMembers, setSavedMembers] = useState<FamilyMemberRecord[]>([]);

  const preResolved = useMemo(
    () => resolveBookingOffering(search.service, config),
    [search.service, config]
  );

  // Start at Step 2 (Requirements) when a service is preselected via URL so user never selects twice
  const [step, setStep] = useState<number>(() => {
    if (preResolved) return 2;
    if (search.domain === "technology" || search.domain === "care-and-services") return 1;
    return 0;
  });

  const [domain, setDomain] = useState<BookingDomainId>(() => {
    if (preResolved) return preResolved.domain;
    if (search.domain === "technology") return "technology";
    return "care-and-services";
  });

  const [offeringId, setOfferingId] = useState<string>(() => preResolved?.id || "");
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [customNotes, setCustomNotes] = useState<string>("");
  const [uploadedDocs, setUploadedDocs] = useState<UploadedDocMeta[]>([]);

  const [customer, setCustomer] = useState<CustomerProfileDraft>(() => {
    const saved = typeof window !== "undefined" ? getSavedCustomer() : null;
    return {
      name: saved?.name || "",
      mobile: saved?.phone || "",
      email: saved?.email || "",
      relationship: saved?.relationship || "Daughter / Son",
      preferredChannel: "Phone Call",
      city: search.city || saved?.city || "Bengaluru",
    };
  });

  const [recipients, setRecipients] = useState<RecipientDraft[]>([
    {
      id: "REC-1",
      fullName: "",
      age: "",
      gender: "Female",
      relationship: "Mother",
      mobility: "Independent",
      language: "Tamil",
      emergencyContact: "",
    },
  ]);

  const [schedule, setSchedule] = useState<ScheduleDraft>({
    serviceArea: "",
    fullAddress: "",
    landmark: "",
    startDate: "",
    startTime: search.time || "08:00",
    endDate: "",
    duration: search.duration || "1",
    recurrence: "One-time",
    timingNotes: "",
  });

  const [consentAccepted, setConsentAccepted] = useState(false);
  const [promoInput, setPromoInput] = useState("");
  const [promoCode, setPromoCode] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [bizModalOpen, setBizModalOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [idempotencyToken] = useState(
    () => `IDEMP-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6)}`
  );

  // Load published runtime configuration + saved family members (graceful fallback)
  useEffect(() => {
    fetch("/api/admin/config?public=1")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.config?.offerings) setConfig(data.config);
        if (data?.pricingRules) setPricingRules(data.pricingRules);
        if (data?.pricingVersion) setPricingVersion(data.pricingVersion);
        if (data?.cityConfigs) setCityConfigs(data.cityConfigs);
      })
      .catch(() => {});

    fetch("/api/user/family-members")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data?.members)) setSavedMembers(data.members);
      })
      .catch(() => {});

    const p = getSavedPromo();
    if (p) {
      setPromoInput(p);
      const matched = findPromo(p);
      if (matched) setPromoCode(matched.code);
    }

    const sb = getSupabaseBrowserClient();
    if (sb) {
      sb.auth.getSession().then(({ data }) => {
        setIsAuthenticated(Boolean(data.session?.user));
      }).catch(() => {});
    }
  }, []);

  // Resume saved draft if present and no explicit service override
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (!raw) return;
      const draft = JSON.parse(raw);
      if (!search.service && draft.offeringId) {
        setDomain(draft.domain || "care-and-services");
        setOfferingId(draft.offeringId);
        if (search.resume === "1") setStep(draft.step ?? 2);
      }
      if (draft.answers) setAnswers((prev) => ({ ...draft.answers, ...prev }));
      if (draft.customNotes) setCustomNotes(draft.customNotes);
      if (draft.recipients?.length) setRecipients(draft.recipients);
      if (draft.schedule) setSchedule((prev) => ({ ...prev, ...draft.schedule }));
    } catch {
      // ignore invalid draft
    }
  }, [search.service, search.resume]);

  // Auto-save draft
  useEffect(() => {
    if (typeof window === "undefined" || submittedRef) return;
    try {
      localStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({ domain, offeringId, step, answers, customNotes, recipients, schedule })
      );
    } catch {
      // ignore quota errors
    }
  }, [domain, offeringId, step, answers, customNotes, recipients, schedule, submittedRef]);

  const activeOffering = useMemo(
    () => config.offerings.find((o) => o.id === offeringId) || preResolved,
    [config.offerings, offeringId, preResolved]
  );

  const domainOfferings = useMemo(
    () =>
      config.offerings
        .filter((o) => o.domain === domain && o.active)
        .sort((a, b) => a.displayOrder - b.displayOrder),
    [config.offerings, domain]
  );

  const priceSummary = useMemo(() => {
    const disc = findPromo(promoCode)?.discount ?? 0;
    return calculateUniversalBookingPrice(
      activeOffering?.id || "",
      Number(schedule.duration) || 1,
      disc,
      pricingRules,
      pricingVersion
    );
  }, [activeOffering?.id, schedule.duration, promoCode, pricingRules, pricingVersion]);

  const handleSelectOffering = (o: BookingOfferingConfig) => {
    setOfferingId(o.id);
    setDomain(o.domain);
    setErrors({});
    setStep(2);
    track("booking_offering_selected", { domain: o.domain, offering_id: o.id });
  };

  const handleNext = () => {
    setErrors({});
    if (step === 1 && !offeringId) {
      setErrors({ offering: "Please choose an offering to continue." });
      return;
    }
    if (step === 2 && activeOffering) {
      const qErrs = validateDynamicQuestions(activeOffering.questions, answers);
      if (Object.keys(qErrs).length > 0) {
        setErrors(qErrs);
        return;
      }
    }
    if (step === 3) {
      const sErrs: Record<string, string> = {};
      if (!customer.name.trim() || customer.name.trim().length < 2) {
        sErrs.customer_name = "Please enter your full name.";
      }
      if (customer.mobile.replace(/\D/g, "").length < 10) {
        sErrs.customer_mobile = "Please enter a valid 10-digit mobile number.";
      }
      if (!recipients[0]?.fullName.trim()) {
        sErrs.recipient_name = "Please enter the recipient's name.";
      }
      if (!customer.city) {
        sErrs.city = "Please select a city.";
      }
      if (domain === "care-and-services" && !schedule.fullAddress.trim()) {
        sErrs.address = "Please enter the service or pickup address.";
      }
      if (!schedule.startDate) {
        sErrs.startDate = "Please select a start or consultation date.";
      }
      if (Object.keys(sErrs).length > 0) {
        setErrors(sErrs);
        return;
      }
    }
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  };

  const handleSubmit = async () => {
    if (!consentAccepted) {
      setErrors({ consent: "Please confirm consent before submitting your request." });
      return;
    }
    if (submitting || !activeOffering) return;

    saveCustomer({
      name: customer.name,
      phone: customer.mobile,
      email: customer.email,
      city: customer.city,
      relationship: customer.relationship,
      fullAddress: schedule.fullAddress,
    });

    // Mandatory authentication before final booking submission (preserves selected service & city)
    const sb = getSupabaseBrowserClient();
    const sessionRes = sb ? await sb.auth.getSession() : { data: { session: null } };
    if (!sessionRes.data.session?.user) {
      const params = new URLSearchParams();
      params.set("intent", "booking");
      params.set("service", activeOffering.slug);
      if (customer.city) params.set("city", customer.city);
      if (schedule.duration) params.set("duration", schedule.duration);
      if (schedule.startDate) params.set("date", schedule.startDate);
      if (schedule.startTime) params.set("time", schedule.startTime);
      window.location.href = `/get-started?${params.toString()}`;
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    const ref = `LS-${Date.now().toString(36).toUpperCase().slice(-6)}`;

    const visibleAnswers: Record<string, unknown> = {};
    for (const q of activeOffering.questions) {
      if (isQuestionVisible(q, answers) && answers[q.id] !== undefined) {
        visibleAnswers[q.id] = answers[q.id];
      }
    }

    const cityAvail = checkConfigurableCityAvailability(customer.city, activeOffering.slug, cityConfigs);
    const clinicalFlag = Boolean(activeOffering.requiresClinicalReview);
    const missingDocFlag =
      activeOffering.id === "nursing-services" && uploadedDocs.length === 0;

    // 1. Persist to operational dashboard backend if user session exists
    try {
      await fetch("/api/user/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          domain: activeOffering.domain,
          form_version: config.version,
          pricing_version: priceSummary.version,
          pricing_summary: priceSummary,
          customer_name: customer.name,
          customer_phone: customer.mobile,
          customer_profile: customer,
          recipients,
          patient_details: recipients.map((r) => `${r.fullName} (${r.relationship}${r.age ? `, ${r.age}` : ""})`).join("; "),
          service_category: activeOffering.name,
          service_type: activeOffering.slug,
          division: activeOffering.domain === "technology" ? "assisted-living-technology" : "home-care",
          pickup_location: String(visibleAnswers.pickup_address || visibleAnswers.boarding_station || schedule.fullAddress || ""),
          drop_location: String(visibleAnswers.destination_address || visibleAnswers.drop_address || visibleAnswers.destination_station || ""),
          emergency_contact: recipients[0]?.emergencyContact || customer.mobile,
          city: customer.city,
          service_location: [schedule.serviceArea, schedule.fullAddress, schedule.landmark].filter(Boolean).join(", ") || customer.city,
          start_date: schedule.startDate,
          start_time: schedule.startTime,
          end_date: schedule.endDate || schedule.startDate,
          duration: `${schedule.duration} ${priceSummary.unitLabel}(s)`,
          responses: visibleAnswers,
          documents: uploadedDocs,
          clinical_review_required: clinicalFlag,
          missing_info_flag: missingDocFlag,
          consent_recorded: true,
          special_requirements: customNotes,
          booking_status: clinicalFlag || cityAvail.requiresReview ? "under_review" : "requested",
        }),
      });
    } catch {
      // Guest user continues via lead pipeline
    }

    // 2. Dispatch to reliable Google Sheets / Airtable lead pipeline
    const formattedResponses = Object.entries(visibleAnswers)
      .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : String(v)}`)
      .join(" | ");

    const leadRes = await submitLeadWithReliability(
      {
        event_type: activeOffering.domain === "technology" ? "technology_request" : "booking",
        event_name: "universal_booking_submitted",
        lead_type: activeOffering.domain === "technology" ? "TECHNOLOGY_CONSULTATION" : "BOOKING",
        booking_ref: ref,
        idempotency_token: idempotencyToken,
        form_version: config.version,
        pricing_version: priceSummary.version,
        domain: activeOffering.domain,
        service_id: activeOffering.slug,
        service_name: activeOffering.name,
        customer_name: customer.name,
        phone: customer.mobile,
        email: customer.email,
        city: customer.city,
        service_area: schedule.serviceArea,
        location_address: schedule.fullAddress,
        recipients_count: recipients.length,
        recipient_summary: recipients.map((r) => `${r.fullName} (${r.relationship})`).join(", "),
        start_date: schedule.startDate,
        start_time: schedule.startTime,
        duration_days: schedule.duration,
        recurrence: schedule.recurrence,
        structured_responses: formattedResponses,
        custom_notes: customNotes,
        total_amount: priceSummary.estimatedTotal ?? "Pending Review",
        clinical_review_required: clinicalFlag,
        consent_recorded: true,
      },
      "LS"
    );

    if (leadRes.success) {
      savePromo(null);
      try {
        localStorage.removeItem(DRAFT_STORAGE_KEY);
      } catch {}
      setSubmittedRef(ref);
      track("universal_booking_succeeded", { ref, offering: activeOffering.id, domain: activeOffering.domain });
    } else {
      setSubmitError(
        "We could not reach the coordinator desk right now. Your answers are saved—please click Retry or call our helpline."
      );
    }
    setSubmitting(false);
  };

  if (submittedRef && activeOffering) {
    return (
      <section className="container-page max-w-2xl py-16">
        <div className="card-soft p-8 md:p-10 shadow-soft space-y-6">
          <div className="grid size-14 place-items-center rounded-2xl bg-emerald-500/15 text-emerald-700">
            <CheckCircle2 className="size-8" />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              Request Registered · Reference {submittedRef}
            </span>
            <h1 className="mt-2 font-display text-3xl font-semibold text-foreground">
              {activeOffering.domain === "technology"
                ? "Technology Request Received"
                : "Care Request Submitted"}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
              Thank you, <strong>{customer.name}</strong>. Our coordinator will contact you via{" "}
              <strong>{customer.preferredChannel}</strong> at <strong>{customer.mobile}</strong> to review requirements and confirm next steps.
            </p>
          </div>

          <dl className="grid grid-cols-2 gap-4 rounded-2xl bg-secondary/50 p-5 text-xs sm:text-sm">
            <div>
              <dt className="text-muted-foreground">Offering</dt>
              <dd className="font-semibold text-foreground mt-0.5">{activeOffering.name}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Recipient(s)</dt>
              <dd className="font-semibold text-foreground mt-0.5">{recipients.map((r) => r.fullName).join(", ")}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">City &amp; Date</dt>
              <dd className="font-semibold text-foreground mt-0.5">{customer.city} · {schedule.startDate}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Pricing</dt>
              <dd className="font-semibold text-foreground mt-0.5">
                {priceSummary.estimatedTotal !== null
                  ? formatINR(priceSummary.estimatedTotal)
                  : "Confirmed after review"}
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap gap-3">
            <Button asChild className="flex-1 rounded-full">
              <a href={getCustomerAppUrl("/dashboard")}>Open LifeSakhi Customer Portal</a>
            </Button>
            <Button asChild variant="outline" className="flex-1 rounded-full">
              <Link to="/">Back to Homepage</Link>
            </Button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      <PageHero
        eyebrow="LifeSakhi Universal Support Desk"
        title="How can LifeSakhi support you today?"
        sub="One guided experience for home care, nursing, maternal support, assisted travel, and assisted living technology—showing only the questions relevant to your need."
      />

      <section className="container-page max-w-5xl py-10 space-y-6">
        {/* Authenticated Customer App Handoff Banner */}
        <div className="rounded-2xl border border-primary/25 bg-primary-soft/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-xs font-bold uppercase tracking-wider text-primary">
              LifeSakhi Customer Account
            </p>
            <p className="text-xs sm:text-sm text-foreground">
              Sign in to the <strong>LifeSakhi Customer App</strong> to save beneficiaries, track Saha arrival live, and manage invoices.
            </p>
          </div>
          <Button asChild size="sm" variant="warm" className="rounded-full shrink-0">
            <a href={getCustomerBookingHandoffUrl(activeOffering?.slug, customer.city)}>
              Sign In &amp; Book in Customer App &rarr;
            </a>
          </Button>
        </div>

        {/* Progress Bar */}
        <nav aria-label="Booking progress" className="flex flex-wrap items-center gap-2">
          {STEPS.map((label, idx) => {
            const active = idx === step;
            const past = idx < step;
            return (
              <button
                key={label}
                type="button"
                disabled={!past && !active}
                onClick={() => past && setStep(idx)}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all",
                  active
                    ? "bg-primary text-primary-foreground shadow-2xs"
                    : past
                    ? "bg-primary-soft text-primary hover:bg-primary-soft/80 cursor-pointer"
                    : "bg-muted text-muted-foreground/70 cursor-not-allowed"
                )}
              >
                {idx + 1}. {label}
              </button>
            );
          })}
        </nav>

        <div className="card-soft p-6 sm:p-8 shadow-soft space-y-6">
          {/* SCREEN 1: SELECT DOMAIN */}
          {step === 0 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-2xl font-semibold text-foreground">
                  Choose a support domain
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Select whether you need human care &amp; travel assistance or assisted living technology.
                </p>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                {config.domains.map((dom) => {
                  const previewItems = config.offerings
                    .filter((o) => o.domain === dom.id && o.active)
                    .sort((a, b) => a.displayOrder - b.displayOrder);
                  return (
                    <div
                      key={dom.id}
                      className="rounded-3xl border border-border bg-card p-6 flex flex-col justify-between space-y-5 hover:border-primary/50 transition-all"
                    >
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
                          {dom.id === "care-and-services" ? "Domain A · Human Support" : "Domain B · Connected Safety"}
                        </span>
                        <h3 className="mt-1.5 font-display text-2xl font-semibold text-foreground">{dom.title}</h3>
                        <p className="mt-2 text-xs sm:text-sm text-muted-foreground leading-relaxed">{dom.description}</p>

                        <ul className="mt-4 space-y-1.5 text-xs text-foreground">
                          {previewItems.map((item) => (
                            <li key={item.id} className="flex items-center justify-between gap-2 rounded-lg bg-secondary/40 px-2.5 py-1.5">
                              <span className="font-medium">{item.name}</span>
                              <span className="text-[10px] text-muted-foreground">{item.status}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <Button
                        type="button"
                        variant="warm"
                        className="w-full rounded-full font-semibold"
                        onClick={() => {
                          setDomain(dom.id);
                          setStep(1);
                        }}
                      >
                        Select {dom.title}
                        <ArrowRight className="size-4" />
                      </Button>
                    </div>
                  );
                })}
              </div>

              {/* Separate Institutional & Saha Journeys */}
              <div className="grid gap-3 sm:grid-cols-2 pt-2 border-t border-border/70 text-xs">
                <button
                  type="button"
                  onClick={() => setBizModalOpen(true)}
                  className="flex items-center justify-between rounded-2xl border border-border bg-secondary/30 p-4 text-left hover:border-primary/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Building2 className="size-5 text-primary shrink-0" />
                    <div>
                      <p className="font-semibold text-foreground">Hospitals, NGOs &amp; Institutional Partnerships</p>
                      <p className="text-muted-foreground">Separate B2B &amp; institutional deployment pathway</p>
                    </div>
                  </div>
                  <ArrowRight className="size-4 text-primary shrink-0" />
                </button>

                <Link
                  to="/become-an-attendant"
                  className="flex items-center justify-between rounded-2xl border border-border bg-secondary/30 p-4 hover:border-primary/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Briefcase className="size-5 text-terracotta shrink-0" />
                    <div>
                      <p className="font-semibold text-foreground">Apply to Become a Saha Professional</p>
                      <p className="text-muted-foreground">Caregiver onboarding &amp; credential verification</p>
                    </div>
                  </div>
                  <ArrowRight className="size-4 text-terracotta shrink-0" />
                </Link>
              </div>
            </div>
          )}

          {/* SCREEN 2: SELECT OFFERING */}
          {step === 1 && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-foreground">
                    {domain === "technology"
                      ? "Select an Assisted Living Technology"
                      : "Select a Care or Travel Service"}
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Only questions relevant to your chosen service will appear next.
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="rounded-full text-xs"
                  onClick={() => setDomain(domain === "care-and-services" ? "technology" : "care-and-services")}
                >
                  Switch to {domain === "care-and-services" ? "Technology" : "Care & Services"}
                </Button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {domainOfferings.map((o) => {
                  const Icon = ICON_MAP[o.iconName] || Heart;
                  const selected = offeringId === o.id;
                  return (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => handleSelectOffering(o)}
                      className={cn(
                        "rounded-2xl border p-5 text-left transition-all flex flex-col justify-between space-y-3",
                        selected
                          ? "border-primary bg-primary-soft/50 ring-2 ring-primary/20"
                          : "border-border bg-card hover:border-primary/50"
                      )}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="grid size-9 place-items-center rounded-xl bg-primary-soft text-primary">
                            <Icon className="size-4" />
                          </span>
                          <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[10px] font-bold text-foreground">
                            {o.status}
                          </span>
                        </div>
                        <h3 className="mt-3 font-semibold text-base text-foreground">{o.name}</h3>
                        <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{o.shortDesc}</p>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
                        {o.domain === "technology" ? "Request / Explore" : "Select Service"}
                        <ArrowRight className="size-3.5" />
                      </span>
                    </button>
                  );
                })}
              </div>
              {errors.offering && <p role="alert" className="text-xs font-semibold text-destructive">{errors.offering}</p>}
            </div>
          )}

          {/* SCREEN 3: SERVICE-SPECIFIC REQUIREMENTS */}
          {step === 2 && activeOffering && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border/70 pb-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-primary">
                    {activeOffering.status} · Form v{config.version}
                  </span>
                  <h2 className="mt-1 font-display text-2xl font-semibold text-foreground">
                    {activeOffering.name} Requirements
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-muted-foreground">{activeOffering.shortDesc}</p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="rounded-full text-xs"
                  onClick={() => setStep(1)}
                >
                  Change Service
                </Button>
              </div>

              {activeOffering.requiresClinicalReview && (
                <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-foreground flex items-start gap-2">
                  <AlertCircle className="size-4 shrink-0 text-amber-700 mt-0.5" />
                  <span>
                    <strong>Clinical Scope &amp; Review:</strong> Nursing procedures require a valid doctor prescription and licensed GNM/B.Sc qualification verification. General attendants are never assigned clinical tasks.
                  </span>
                </div>
              )}

              <DynamicQuestionRenderer
                questions={activeOffering.questions}
                answers={answers}
                onChange={(qId, val) => setAnswers((prev) => ({ ...prev, [qId]: val }))}
                city={customer.city || "Bengaluru"}
                errors={errors}
                customNotes={customNotes}
                onCustomNotesChange={setCustomNotes}
                uploadedDocs={uploadedDocs}
                onAddDocument={(doc) => setUploadedDocs((prev) => [...prev, doc])}
                onRemoveDocument={(idx) => setUploadedDocs((prev) => prev.filter((_, i) => i !== idx))}
              />
            </div>
          )}

          {/* SCREEN 4: WHO, WHERE & WHEN */}
          {step === 3 && activeOffering && (
            <div className="space-y-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-foreground">
                  Who, Where &amp; When
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Confirm customer contact details, recipient profile(s), city availability, and schedule.
                </p>
              </div>

              <RecipientAndScheduleStep
                domain={activeOffering.domain}
                offeringSlug={activeOffering.slug}
                customer={customer}
                onCustomerChange={(patch) => setCustomer((prev) => ({ ...prev, ...patch }))}
                recipients={recipients}
                onRecipientsChange={setRecipients}
                savedFamilyMembers={savedMembers}
                schedule={schedule}
                onScheduleChange={(patch) => setSchedule((prev) => ({ ...prev, ...patch }))}
                cityConfigs={cityConfigs}
                errors={errors}
              />
            </div>
          )}

          {/* SCREEN 5: REVIEW & SUBMIT */}
          {step === 4 && activeOffering && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-2xl font-semibold text-foreground">
                  Review Your Request
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Verify your details before submitting. Nothing is charged online until coordinator confirmation.
                </p>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-border bg-secondary/25 p-5 space-y-2 text-xs">
                  <p className="font-bold uppercase tracking-wider text-primary">Selected Service &amp; Schedule</p>
                  <p><strong>Domain:</strong> {activeOffering.domain === "technology" ? "Technology for Assisted Living" : "Care & Services"}</p>
                  <p><strong>Offering:</strong> {activeOffering.name} ({activeOffering.status})</p>
                  <p><strong>Customer:</strong> {customer.name} ({customer.mobile})</p>
                  <p><strong>Recipient(s):</strong> {recipients.map((r) => `${r.fullName} (${r.relationship})`).join(", ")}</p>
                  <p><strong>Location:</strong> {[schedule.serviceArea, schedule.fullAddress, customer.city].filter(Boolean).join(", ")}</p>
                  <p><strong>Schedule:</strong> {schedule.startDate} at {schedule.startTime} · {schedule.recurrence}</p>
                </div>

                {/* Centralised Pricing Summary */}
                <div className="rounded-2xl border border-primary/25 bg-primary-soft/25 p-5 space-y-2 text-xs">
                  <p className="font-bold uppercase tracking-wider text-primary">
                    Transparent Pricing (Config v{priceSummary.version})
                  </p>
                  {priceSummary.isConfigured && priceSummary.estimatedTotal !== null ? (
                    <>
                      <div className="flex justify-between">
                        <span>Base ({schedule.duration} {priceSummary.unitLabel}):</span>
                        <span className="font-semibold">{formatINR(priceSummary.basePrice || 0)}</span>
                      </div>
                      {priceSummary.discount > 0 && (
                        <div className="flex justify-between text-emerald-700">
                          <span>Promo Discount ({promoCode}):</span>
                          <span>-{formatINR(priceSummary.discount)}</span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span>18% Statutory GST:</span>
                        <span>{formatINR(priceSummary.gst || 0)}</span>
                      </div>
                      <div className="flex justify-between border-t border-border pt-2 text-sm font-bold text-foreground">
                        <span>Estimated Total ({priceSummary.isConfirmed ? "Confirmed" : "Indicative"}):</span>
                        <span>{formatINR(priceSummary.estimatedTotal)}</span>
                      </div>
                    </>
                  ) : (
                    <p className="text-sm font-semibold text-foreground py-2">
                      {priceSummary.displayMessage}
                    </p>
                  )}
                  <p className="text-[11px] text-muted-foreground">{priceSummary.displayMessage}</p>

                  {priceSummary.isConfigured && (
                    <div className="flex gap-2 pt-2">
                      <Input
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="Promo code (e.g. CARECOMBO15)"
                        className="h-9 text-xs uppercase rounded-xl"
                      />
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          const m = findPromo(promoInput);
                          if (m) {
                            setPromoCode(m.code);
                            setErrors({});
                          } else {
                            setPromoCode(null);
                            setErrors({ promo: "Promo code not recognised." });
                          }
                        }}
                      >
                        Apply
                      </Button>
                    </div>
                  )}
                  {errors.promo && <p className="text-xs text-destructive">{errors.promo}</p>}
                </div>
              </div>

              {/* Emergency Disclaimer */}
              <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-foreground">
                <strong>Important Safety Notice:</strong> LifeSakhi is not an emergency ambulance or acute emergency-response service. In a medical emergency, call <strong>108 / 112</strong> or go to the nearest hospital emergency room immediately.
              </div>

              {/* Explicit DPDP Consent */}
              <label className="flex items-start gap-2.5 rounded-2xl border border-border bg-card p-4 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentAccepted}
                  onChange={(e) => setConsentAccepted(e.target.checked)}
                  className="mt-0.5 size-4"
                />
                <span className="text-muted-foreground leading-relaxed">
                  I consent to LifeSakhi storing these care/technology requirements so a verified coordinator can review availability, match qualified personnel, and contact me via {customer.preferredChannel}.
                </span>
              </label>
              {errors.consent && <p role="alert" className="text-xs font-semibold text-destructive">{errors.consent}</p>}
            </div>
          )}

          {submitError && (
            <div role="alert" className="rounded-2xl border border-destructive/40 bg-destructive/10 p-4 text-xs text-destructive flex items-start gap-2.5">
              <AlertCircle className="size-4 shrink-0 mt-0.5" />
              <div className="space-y-2">
                <p>{submitError}</p>
                <div className="flex gap-2">
                  <Button type="button" size="sm" onClick={handleSubmit} disabled={submitting}>
                    <RefreshCw className={cn("size-3.5 mr-1", submitting && "animate-spin")} />
                    Retry Submission
                  </Button>
                  <a href={`tel:${SITE.SUPPORT_PHONE_TEL}`} className="inline-flex items-center gap-1 font-semibold underline">
                    <Phone className="size-3" /> {SITE.SUPPORT_PHONE}
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Controls */}
          {step > 0 && (
            <div className="flex items-center justify-between gap-4 border-t border-border pt-5">
              <Button
                type="button"
                variant="outline"
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                className="rounded-full"
              >
                <ArrowLeft className="size-4 mr-1" /> Back
              </Button>

              {step < STEPS.length - 1 ? (
                step >= 2 && (
                  <Button type="button" variant="warm" onClick={handleNext} className="rounded-full font-semibold">
                    Continue
                    <ArrowRight className="size-4 ml-1" />
                  </Button>
                )
              ) : (
                <Button
                  type="button"
                  variant="warm"
                  disabled={submitting}
                  onClick={handleSubmit}
                  className="rounded-full font-semibold"
                >
                  {submitting
                    ? "Submitting..."
                    : isAuthenticated
                    ? "Submit Request"
                    : "Sign In to Complete Booking"}
                  {isAuthenticated ? (
                    <CheckCircle2 className="size-4 ml-1" />
                  ) : (
                    <ArrowRight className="size-4 ml-1" />
                  )}
                </Button>
              )}
            </div>
          )}
        </div>
      </section>

      <BusinessEnquiryModal open={bizModalOpen} onOpenChange={setBizModalOpen} />
    </>
  );
}

import { useState, useEffect } from "react";
import { Plus, Save, UploadCloud, Eye, Trash2, CheckCircle2, Settings2, DollarSign, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import {
  DEFAULT_BOOKING_CONFIG,
  type BookingConfigBundle,
  type DynamicQuestion,
  type QuestionType,
  type OfferingOperationalStatus,
} from "@/data/universalBookingConfig";
import {
  DEFAULT_PRICING_RULES,
  DEFAULT_CITY_CONFIGS,
  type PricingRuleConfig,
  type CityAvailabilityConfig,
} from "@/data/bookingPricingAndCities";
import { DynamicQuestionRenderer } from "@/components/site/booking/DynamicQuestionRenderer";

export function AdminConfigBuilder() {
  const [subTab, setSubTab] = useState<"offerings" | "questions" | "pricing" | "cities" | "preview">("offerings");
  const [publishedVersion, setPublishedVersion] = useState(1);
  const [draftConfig, setDraftConfig] = useState<BookingConfigBundle>(DEFAULT_BOOKING_CONFIG);
  const [pricingRules, setPricingRules] = useState<PricingRuleConfig[]>(DEFAULT_PRICING_RULES);
  const [cityConfigs, setCityConfigs] = useState<CityAvailabilityConfig[]>(DEFAULT_CITY_CONFIGS);
  const [selectedOfferingId, setSelectedOfferingId] = useState("elderly-care");
  const [previewAnswers, setPreviewAnswers] = useState<Record<string, any>>({});
  const [saving, setSaving] = useState(false);

  // New question form
  const [newQLabel, setNewQLabel] = useState("");
  const [newQType, setNewQType] = useState<QuestionType>("text");
  const [newQOptions, setNewQOptions] = useState("");
  const [newQRequired, setNewQRequired] = useState(false);
  const [newQCondField, setNewQCondField] = useState("");
  const [newQCondValue, setNewQCondValue] = useState("");

  useEffect(() => {
    fetch("/api/admin/config")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.config?.version) setPublishedVersion(data.config.version);
        if (data?.draftConfig?.offerings) setDraftConfig(data.draftConfig);
        if (data?.pricingRules) setPricingRules(data.pricingRules);
        if (data?.cityConfigs) setCityConfigs(data.cityConfigs);
      })
      .catch(() => {});
  }, []);

  const selectedOffering =
    draftConfig.offerings.find((o) => o.id === selectedOfferingId) || draftConfig.offerings[0];

  const handleSaveDraft = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ operation: "save_draft", draftConfig }),
      });
      if (res.ok) toast.success("Configuration draft saved.");
    } catch {
      toast.error("Failed to save draft.");
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    setSaving(true);
    try {
      await fetch("/api/admin/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ operation: "save_draft", draftConfig }),
      });
      const res = await fetch("/api/admin/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ operation: "publish" }),
      });
      if (res.ok) {
        const data = await res.json();
        setPublishedVersion(data.config.version);
        toast.success(`Published Form Configuration v${data.config.version}! Historical bookings remain untouched.`);
      }
    } catch {
      toast.error("Failed to publish configuration.");
    } finally {
      setSaving(false);
    }
  };

  const handleAddQuestion = () => {
    if (!newQLabel.trim() || !selectedOffering) return;
    const newQ: DynamicQuestion = {
      id: `custom_${Date.now().toString(36)}`,
      section: "Custom Admin Question",
      label: newQLabel.trim(),
      type: newQType,
      required: newQRequired,
      options:
        newQType === "select" || newQType === "single-select" || newQType === "multi-select"
          ? newQOptions.split(",").map((s) => s.trim()).filter(Boolean)
          : undefined,
      showWhen:
        newQCondField.trim() && newQCondValue.trim()
          ? [{ field: newQCondField.trim(), operator: "equals", value: newQCondValue.trim() }]
          : undefined,
      active: true,
    };

    setDraftConfig((prev) => ({
      ...prev,
      offerings: prev.offerings.map((o) =>
        o.id === selectedOffering.id ? { ...o, questions: [...o.questions, newQ] } : o
      ),
    }));
    setNewQLabel("");
    setNewQOptions("");
    setNewQCondField("");
    setNewQCondValue("");
    toast.success("Question added to draft. Preview or Publish when ready.");
  };

  const handleSavePricing = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ operation: "update_pricing", pricingRules }),
      });
      if (res.ok) toast.success("Pricing rules updated & versioned.");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveCities = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ operation: "update_cities", cityConfigs }),
      });
      if (res.ok) toast.success("City availability configuration saved.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="card-soft p-6 border-border bg-card space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-amber-700 flex items-center gap-1.5">
            <Settings2 className="size-3.5" /> No-Code Booking Configuration Builder
          </span>
          <h2 className="mt-1 font-display text-xl font-semibold text-foreground">
            Offerings, Questions, Conditions, Pricing &amp; Cities (Live v{publishedVersion})
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={handleSaveDraft} disabled={saving}>
            <Save className="size-3.5 mr-1" /> Save Draft
          </Button>
          <Button size="sm" variant="warm" onClick={handlePublish} disabled={saving}>
            <UploadCloud className="size-3.5 mr-1" /> Publish New Version
          </Button>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex flex-wrap gap-2 text-xs font-semibold">
        {[
          { id: "offerings", label: "1. Offerings & Status" },
          { id: "questions", label: "2. Question & Condition Builder" },
          { id: "pricing", label: "3. Central Pricing Rules" },
          { id: "cities", label: "4. City Availability" },
          { id: "preview", label: "5. Live Preview" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id as any)}
            className={`rounded-xl px-3.5 py-2 border transition-colors ${
              subTab === t.id
                ? "bg-amber-600 text-white border-amber-600"
                : "bg-secondary/40 text-foreground border-border hover:border-amber-500/50"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* 1. OFFERINGS */}
      {subTab === "offerings" && (
        <div className="divide-y divide-border text-xs">
          {draftConfig.offerings.map((o) => (
            <div key={o.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="max-w-md">
                <p className="font-semibold text-sm text-foreground">{o.name}</p>
                <p className="text-muted-foreground">{o.shortDesc}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={o.status}
                  onChange={(e) =>
                    setDraftConfig((prev) => ({
                      ...prev,
                      offerings: prev.offerings.map((item) =>
                        item.id === o.id ? { ...item, status: e.target.value as OfferingOperationalStatus } : item
                      ),
                    }))
                  }
                  className="h-8 rounded-lg border border-input bg-background px-2 text-xs"
                >
                  {[
                    "Operational",
                    "Coordinator Review Required",
                    "Available Through Partners",
                    "Under Evaluation",
                    "Future Opportunity",
                  ].map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
                <Button
                  size="sm"
                  variant={o.active ? "outline" : "destructive"}
                  className="h-8 text-xs"
                  onClick={() =>
                    setDraftConfig((prev) => ({
                      ...prev,
                      offerings: prev.offerings.map((item) =>
                        item.id === o.id ? { ...item, active: !item.active } : item
                      ),
                    }))
                  }
                >
                  {o.active ? "Active" : "Inactive"}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 2. QUESTION & CONDITION BUILDER */}
      {subTab === "questions" && selectedOffering && (
        <div className="space-y-5 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <Label>Select Offering to Configure:</Label>
            <select
              value={selectedOfferingId}
              onChange={(e) => setSelectedOfferingId(e.target.value)}
              className="h-9 rounded-xl border border-input bg-background px-3 text-xs font-semibold"
            >
              {draftConfig.offerings.map((o) => (
                <option key={o.id} value={o.id}>{o.name}</option>
              ))}
            </select>
          </div>

          <div className="rounded-2xl border border-border bg-secondary/20 p-4 space-y-3">
            <p className="font-bold uppercase tracking-wider text-primary">Add New Dynamic Question</p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Input
                value={newQLabel}
                onChange={(e) => setNewQLabel(e.target.value)}
                placeholder="Question label"
                className="h-9 rounded-xl text-xs"
              />
              <select
                value={newQType}
                onChange={(e) => setNewQType(e.target.value as QuestionType)}
                className="h-9 rounded-xl border border-input bg-background px-2 text-xs"
              >
                <option value="text">Text</option>
                <option value="select">Dropdown</option>
                <option value="single-select">Single-Select Cards</option>
                <option value="multi-select">Multi-Select</option>
                <option value="yes-no">Yes / No</option>
                <option value="textarea">Free Text</option>
              </select>
              <Input
                value={newQOptions}
                onChange={(e) => setNewQOptions(e.target.value)}
                placeholder="Options (comma-separated)"
                className="h-9 rounded-xl text-xs"
              />
              <label className="flex items-center gap-2 font-medium">
                <input type="checkbox" checked={newQRequired} onChange={(e) => setNewQRequired(e.target.checked)} />
                Required field
              </label>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <Input
                value={newQCondField}
                onChange={(e) => setNewQCondField(e.target.value)}
                placeholder="Show only when field ID equals..."
                className="h-9 rounded-xl text-xs"
              />
              <Input
                value={newQCondValue}
                onChange={(e) => setNewQCondValue(e.target.value)}
                placeholder="Expected answer value"
                className="h-9 rounded-xl text-xs"
              />
              <Button size="sm" variant="warm" onClick={handleAddQuestion} className="h-9">
                <Plus className="size-3.5 mr-1" /> Add Question
              </Button>
            </div>
          </div>

          <div className="divide-y divide-border">
            {selectedOffering.questions.map((q) => (
              <div key={q.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-semibold text-foreground">{q.label}</span>
                  <span className="ml-2 text-[10px] rounded-full bg-secondary px-2 py-0.5">{q.type}</span>
                  {q.showWhen && (
                    <span className="ml-2 text-[10px] text-amber-700 font-medium">
                      Conditional: {q.showWhen[0]?.field} = {String(q.showWhen[0]?.value)}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setDraftConfig((prev) => ({
                      ...prev,
                      offerings: prev.offerings.map((o) =>
                        o.id === selectedOffering.id
                          ? { ...o, questions: o.questions.filter((item) => item.id !== q.id) }
                          : o
                      ),
                    }))
                  }
                  className="text-destructive hover:underline inline-flex items-center gap-1"
                >
                  <Trash2 className="size-3.5" /> Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. PRICING RULES */}
      {subTab === "pricing" && (
        <div className="space-y-4 text-xs">
          <div className="divide-y divide-border">
            {pricingRules.map((rule, idx) => (
              <div key={rule.offeringId} className="py-2.5 grid gap-2 sm:grid-cols-4 items-center">
                <span className="font-semibold text-foreground">{rule.offeringName}</span>
                <Input
                  type="number"
                  value={rule.baseRate ?? ""}
                  placeholder="Custom quote"
                  onChange={(e) => {
                    const val = e.target.value === "" ? null : Number(e.target.value);
                    setPricingRules((prev) =>
                      prev.map((r, i) => (i === idx ? { ...r, baseRate: val } : r))
                    );
                  }}
                  className="h-8 rounded-lg text-xs"
                />
                <span className="text-muted-foreground">Unit: {rule.unitLabel} · GST {Math.round(rule.gstRate * 100)}%</span>
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={rule.isConfirmed}
                    onChange={(e) =>
                      setPricingRules((prev) =>
                        prev.map((r, i) => (i === idx ? { ...r, isConfirmed: e.target.checked } : r))
                      )
                    }
                  />
                  Confirmed Rate
                </label>
              </div>
            ))}
          </div>
          <Button size="sm" variant="warm" onClick={handleSavePricing} disabled={saving}>
            <DollarSign className="size-3.5 mr-1" /> Save Pricing Rules
          </Button>
        </div>
      )}

      {/* 4. CITY AVAILABILITY */}
      {subTab === "cities" && (
        <div className="space-y-4 text-xs">
          <div className="divide-y divide-border">
            {cityConfigs.map((c, idx) => (
              <div key={c.citySlug} className="py-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-semibold text-sm text-foreground flex items-center gap-1.5">
                    <MapPin className="size-3.5 text-primary" /> {c.cityName} ({c.state})
                  </p>
                  <p className="text-muted-foreground">{c.serviceAreas.length} service areas configured</p>
                </div>
                <Button
                  size="sm"
                  variant={c.active ? "outline" : "secondary"}
                  onClick={() =>
                    setCityConfigs((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, active: !item.active } : item))
                    )
                  }
                >
                  {c.active ? "Active Delivery Hub" : "Availability Review Only"}
                </Button>
              </div>
            ))}
          </div>
          <Button size="sm" variant="warm" onClick={handleSaveCities} disabled={saving}>
            <CheckCircle2 className="size-3.5 mr-1" /> Save City Configuration
          </Button>
        </div>
      )}

      {/* 5. LIVE PREVIEW */}
      {subTab === "preview" && selectedOffering && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-primary flex items-center gap-1.5">
              <Eye className="size-4" /> Previewing Draft for: {selectedOffering.name}
            </span>
            <select
              value={selectedOfferingId}
              onChange={(e) => {
                setSelectedOfferingId(e.target.value);
                setPreviewAnswers({});
              }}
              className="h-8 rounded-lg border border-input bg-background px-2"
            >
              {draftConfig.offerings.map((o) => (
                <option key={o.id} value={o.id}>{o.name}</option>
              ))}
            </select>
          </div>
          <DynamicQuestionRenderer
            questions={selectedOffering.questions}
            answers={previewAnswers}
            onChange={(id, val) => setPreviewAnswers((prev) => ({ ...prev, [id]: val }))}
            city="Bengaluru"
            errors={{}}
            customNotes=""
            onCustomNotesChange={() => {}}
            uploadedDocs={[]}
            onAddDocument={() => {}}
            onRemoveDocument={() => {}}
          />
        </div>
      )}
    </div>
  );
}

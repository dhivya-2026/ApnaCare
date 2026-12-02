import { useState } from "react";
import { Plus, Trash2, MapPin, Calendar, UserCheck, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  DEFAULT_CITY_CONFIGS,
  checkConfigurableCityAvailability,
  type CityAvailabilityConfig,
} from "@/data/bookingPricingAndCities";
import type { BookingDomainId } from "@/data/universalBookingConfig";
import type { FamilyMemberRecord } from "@/server/auth/types";
import { LocationPickerInput } from "@/components/site/LocationPickerInput";
import { InlinePinpointMap } from "@/components/site/InlinePinpointMap";
import type { MapCoordinates } from "@/lib/location";

export interface CustomerProfileDraft {
  name: string;
  mobile: string;
  email: string;
  relationship: string;
  preferredChannel: "Phone Call" | "WhatsApp" | "Email";
  city: string;
}

export interface RecipientDraft {
  id: string;
  fullName: string;
  age: string;
  gender: string;
  relationship: string;
  mobility: string;
  language: string;
  emergencyContact: string;
}

export interface ScheduleDraft {
  serviceArea: string;
  fullAddress: string;
  landmark: string;
  startDate: string;
  startTime: string;
  endDate: string;
  duration: string;
  recurrence: "One-time" | "Daily" | "Weekly" | "Recurring" | "Temporary" | "Long-term" | "Custom schedule";
  timingNotes: string;
}

interface Props {
  domain: BookingDomainId;
  offeringSlug: string;
  customer: CustomerProfileDraft;
  onCustomerChange: (patch: Partial<CustomerProfileDraft>) => void;
  recipients: RecipientDraft[];
  onRecipientsChange: (list: RecipientDraft[]) => void;
  savedFamilyMembers?: FamilyMemberRecord[];
  schedule: ScheduleDraft;
  onScheduleChange: (patch: Partial<ScheduleDraft>) => void;
  cityConfigs?: CityAvailabilityConfig[];
  errors: Record<string, string>;
}

const RELATIONSHIP_PRESETS = [
  "Self",
  "Father",
  "Mother",
  "Spouse",
  "Child",
  "Relative",
];

export function RecipientAndScheduleStep({
  domain,
  offeringSlug,
  customer,
  onCustomerChange,
  recipients,
  onRecipientsChange,
  savedFamilyMembers = [],
  schedule,
  onScheduleChange,
  cityConfigs = DEFAULT_CITY_CONFIGS,
  errors,
}: Props) {
  const availability = customer.city
    ? checkConfigurableCityAvailability(customer.city, offeringSlug, cityConfigs)
    : null;
  const [addressCoords, setAddressCoords] = useState<MapCoordinates | undefined>(undefined);

  const updateRecipient = (idx: number, patch: Partial<RecipientDraft>) => {
    onRecipientsChange(recipients.map((r, i) => (i === idx ? { ...r, ...patch } : r)));
  };

  const addRecipient = () => {
    onRecipientsChange([
      ...recipients,
      {
        id: `REC-${Date.now().toString(36)}`,
        fullName: "",
        age: "",
        gender: "Female",
        relationship: "Mother",
        mobility: "Independent",
        language: "Tamil",
        emergencyContact: "",
      },
    ]);
  };

  const removeRecipient = (idx: number) => {
    if (recipients.length <= 1) return;
    onRecipientsChange(recipients.filter((_, i) => i !== idx));
  };

  const applySavedMember = (member: FamilyMemberRecord) => {
    updateRecipient(0, {
      fullName: member.full_name,
      age: String(member.age || ""),
      gender: member.gender || "Female",
      relationship: member.relationship || "Mother",
      mobility: member.mobility_level || "independent",
      language: member.primary_language || "Tamil",
      emergencyContact: member.emergency_contact || "",
    });
  };

  return (
    <div className="space-y-6">
      {/* 1. Customer Profile */}
      <div className="rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-4">
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-primary">
            1. Customer Profile (Person placing the request)
          </h4>
          <p className="text-[11px] text-muted-foreground">
            Your contact details for coordinator updates and booking confirmations.
          </p>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <Label htmlFor="cust-name">Full Name *</Label>
            <Input
              id="cust-name"
              value={customer.name}
              onChange={(e) => onCustomerChange({ name: e.target.value })}
              placeholder="e.g. Priya Sharma"
              className="mt-1 h-11 rounded-xl text-xs sm:text-sm"
            />
            {errors.customer_name && <p role="alert" className="mt-1 text-xs text-destructive">{errors.customer_name}</p>}
          </div>

          <div>
            <Label htmlFor="cust-mobile">Mobile Number *</Label>
            <Input
              id="cust-mobile"
              type="tel"
              value={customer.mobile}
              onChange={(e) => onCustomerChange({ mobile: e.target.value })}
              placeholder="+91 98XXX XXXXX"
              className="mt-1 h-11 rounded-xl text-xs sm:text-sm"
            />
            {errors.customer_mobile && <p role="alert" className="mt-1 text-xs text-destructive">{errors.customer_mobile}</p>}
          </div>

          <div>
            <Label htmlFor="cust-email">Email (Optional)</Label>
            <Input
              id="cust-email"
              type="email"
              value={customer.email}
              onChange={(e) => onCustomerChange({ email: e.target.value })}
              placeholder="family@example.com"
              className="mt-1 h-11 rounded-xl text-xs sm:text-sm"
            />
          </div>

          <div>
            <Label htmlFor="cust-rel">Relationship to recipient</Label>
            <select
              id="cust-rel"
              value={customer.relationship}
              onChange={(e) => onCustomerChange({ relationship: e.target.value })}
              className="mt-1 h-11 w-full rounded-xl border border-input bg-background px-3 text-xs sm:text-sm"
            >
              <option value="Daughter / Son">Daughter / Son</option>
              <option value="Self">Self</option>
              <option value="Spouse">Spouse</option>
              <option value="Relative / Sibling">Relative / Sibling</option>
              <option value="Institutional Coordinator">Institutional Coordinator</option>
            </select>
          </div>

          <div>
            <Label htmlFor="cust-channel">Preferred communication</Label>
            <select
              id="cust-channel"
              value={customer.preferredChannel}
              onChange={(e) => onCustomerChange({ preferredChannel: e.target.value as any })}
              className="mt-1 h-11 w-full rounded-xl border border-input bg-background px-3 text-xs sm:text-sm"
            >
              <option value="Phone Call">Phone Call</option>
              <option value="WhatsApp">WhatsApp</option>
              <option value="Email">Email</option>
            </select>
          </div>
        </div>
      </div>

      {/* 2. Recipient Profile(s) */}
      <div className="rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-primary">
              2. Recipient Profile{recipients.length > 1 ? "s" : ""} (Who receives support)
            </h4>
            <p className="text-[11px] text-muted-foreground">
              Supports self-booking, parents, spouse, child, or multiple recipients in one request.
            </p>
          </div>
          <Button type="button" size="sm" variant="outline" onClick={addRecipient} className="rounded-full text-xs">
            <Plus className="size-3.5 mr-1" /> Add Another Recipient
          </Button>
        </div>

        {/* Saved family member quick-fill when authenticated */}
        {savedFamilyMembers.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 rounded-xl bg-primary-soft/35 p-3 text-xs">
            <span className="font-semibold text-primary flex items-center gap-1">
              <UserCheck className="size-3.5" /> Saved family profiles:
            </span>
            {savedFamilyMembers.map((m) => (
              <button
                key={m.member_id}
                type="button"
                onClick={() => applySavedMember(m)}
                className="rounded-full border border-primary/30 bg-card px-2.5 py-1 text-[11px] font-medium hover:bg-primary hover:text-white transition-colors"
              >
                Use {m.full_name} ({m.relationship})
              </button>
            ))}
          </div>
        )}

        <div className="space-y-4">
          {recipients.map((rec, idx) => (
            <div key={rec.id} className="rounded-2xl border border-border/70 bg-secondary/20 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-foreground">
                  Recipient #{idx + 1}
                </span>
                {recipients.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeRecipient(idx)}
                    className="inline-flex items-center gap-1 text-xs text-destructive hover:underline"
                  >
                    <Trash2 className="size-3.5" /> Remove
                  </button>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <Label htmlFor={`rec-name-${idx}`}>Recipient Full Name *</Label>
                  <Input
                    id={`rec-name-${idx}`}
                    value={rec.fullName}
                    onChange={(e) => updateRecipient(idx, { fullName: e.target.value })}
                    placeholder="e.g. Smt. Saraswathi"
                    className="mt-1 h-10 rounded-xl text-xs"
                  />
                  {idx === 0 && errors.recipient_name && (
                    <p role="alert" className="mt-1 text-xs text-destructive">{errors.recipient_name}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor={`rec-rel-${idx}`}>Who are you booking for?</Label>
                  <select
                    id={`rec-rel-${idx}`}
                    value={rec.relationship}
                    onChange={(e) => updateRecipient(idx, { relationship: e.target.value })}
                    className="mt-1 h-10 w-full rounded-xl border border-input bg-card px-3 text-xs"
                  >
                    {RELATIONSHIP_PRESETS.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <Label htmlFor={`rec-age-${idx}`}>Age (Optional)</Label>
                  <Input
                    id={`rec-age-${idx}`}
                    type="number"
                    value={rec.age}
                    onChange={(e) => updateRecipient(idx, { age: e.target.value })}
                    placeholder="e.g. 76"
                    className="mt-1 h-10 rounded-xl text-xs"
                  />
                </div>

                <div>
                  <Label htmlFor={`rec-gender-${idx}`}>Gender</Label>
                  <select
                    id={`rec-gender-${idx}`}
                    value={rec.gender}
                    onChange={(e) => updateRecipient(idx, { gender: e.target.value })}
                    className="mt-1 h-10 w-full rounded-xl border border-input bg-card px-3 text-xs"
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Prefer not to disclose">Prefer not to disclose</option>
                  </select>
                </div>

                <div>
                  <Label htmlFor={`rec-lang-${idx}`}>Preferred Language</Label>
                  <select
                    id={`rec-lang-${idx}`}
                    value={rec.language}
                    onChange={(e) => updateRecipient(idx, { language: e.target.value })}
                    className="mt-1 h-10 w-full rounded-xl border border-input bg-card px-3 text-xs"
                  >
                    {["Tamil", "Kannada", "Telugu", "Malayalam", "Hindi", "English"].map((l) => (
                      <option key={l} value={l}>{l}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <Label htmlFor={`rec-emg-${idx}`}>Emergency Contact (Optional)</Label>
                  <Input
                    id={`rec-emg-${idx}`}
                    type="tel"
                    value={rec.emergencyContact}
                    onChange={(e) => updateRecipient(idx, { emergencyContact: e.target.value })}
                    placeholder="+91 98XXX XXXXX"
                    className="mt-1 h-10 rounded-xl text-xs"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Location & Scheduling Module */}
      <div className="rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-4">
        <div className="flex items-center gap-2">
          <MapPin className="size-4 text-primary" />
          <h4 className="text-xs font-bold uppercase tracking-wider text-primary">
            3. {domain === "technology" ? "Property Location & Consultation Schedule" : "Location, Schedule & Recurrence"}
          </h4>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          <div>
            <Label htmlFor="sched-city">City *</Label>
            <select
              id="sched-city"
              value={customer.city}
              onChange={(e) => {
                onCustomerChange({ city: e.target.value });
                onScheduleChange({ serviceArea: "" });
              }}
              className="mt-1 h-11 w-full rounded-xl border border-input bg-background px-3 text-xs sm:text-sm"
            >
              <option value="">Select city</option>
              {cityConfigs.map((c) => (
                <option key={c.citySlug} value={c.cityName}>
                  {c.cityName} ({c.state}) {c.active ? "— Active" : "— Availability Review"}
                </option>
              ))}
              <option value="Other City">Other City (Request Availability Review)</option>
            </select>
            {errors.city && <p role="alert" className="mt-1 text-xs text-destructive">{errors.city}</p>}
          </div>

          <div>
            <Label htmlFor="sched-area">Service Area / Locality (Optional)</Label>
            {availability && availability.serviceAreas.length > 0 ? (
              <select
                id="sched-area"
                value={schedule.serviceArea}
                onChange={(e) => onScheduleChange({ serviceArea: e.target.value })}
                className="mt-1 h-11 w-full rounded-xl border border-input bg-background px-3 text-xs sm:text-sm"
              >
                <option value="">Select service area</option>
                {availability.serviceAreas.map((area) => (
                  <option key={area} value={area}>{area}</option>
                ))}
                <option value="Other locality">Other locality</option>
              </select>
            ) : (
              <Input
                id="sched-area"
                value={schedule.serviceArea}
                onChange={(e) => onScheduleChange({ serviceArea: e.target.value })}
                placeholder="Locality / neighbourhood"
                className="mt-1 h-11 rounded-xl text-xs sm:text-sm"
              />
            )}
          </div>

          <div className="sm:col-span-2">
            <Label htmlFor="sched-address">
              {domain === "technology" ? "Property Address (Optional for consultation)" : "Full Address & Landmark *"}
            </Label>
            <div className="mt-1">
              <LocationPickerInput
                id="sched-address"
                value={schedule.fullAddress}
                onChange={(val, coords) => {
                  onScheduleChange({ fullAddress: val });
                  if (coords) setAddressCoords(coords);
                }}
                placeholder="House/Flat no., street, landmark"
                cityHint={customer.city}
              />
            </div>
            {errors.address && <p role="alert" className="mt-1 text-xs text-destructive">{errors.address}</p>}
          </div>

          <div className="sm:col-span-2">
            <InlinePinpointMap
              pins={[
                {
                  id: "fullAddress",
                  label: "Service Address",
                  color: "emerald",
                  coords: addressCoords,
                  address: schedule.fullAddress,
                },
              ]}
              activePinId="fullAddress"
              onPinLocation={(_pinId, address, coords) => {
                setAddressCoords(coords);
                onScheduleChange({ fullAddress: address });
              }}
              cityHint={customer.city}
              heightClassName="h-56 sm:h-64"
            />
          </div>
        </div>

        {/* City Availability Confirmation Card */}
        {availability && (
          <div
            className={`rounded-xl border p-3.5 text-xs flex items-start gap-2.5 ${
              availability.available && !availability.requiresReview
                ? "border-emerald-500/30 bg-emerald-500/10 text-foreground"
                : "border-amber-500/30 bg-amber-500/10 text-foreground"
            }`}
          >
            <AlertCircle className="size-4 shrink-0 text-primary mt-0.5" />
            <div>
              <p className="font-semibold">
                {availability.available && !availability.requiresReview
                  ? `Active in ${availability.cityName}`
                  : `Availability Review Notice for ${availability.cityName}`}
              </p>
              <p className="text-muted-foreground mt-0.5">{availability.message}</p>
            </div>
          </div>
        )}

        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4 pt-2 border-t border-border/60">
          <div>
            <Label htmlFor="sched-date" className="flex items-center gap-1">
              <Calendar className="size-3.5 text-primary" /> Start / Travel Date *
            </Label>
            <Input
              id="sched-date"
              type="date"
              min={new Date().toISOString().slice(0, 10)}
              value={schedule.startDate}
              onChange={(e) => onScheduleChange({ startDate: e.target.value })}
              className="mt-1 h-11 rounded-xl text-xs"
            />
            {errors.startDate && <p role="alert" className="mt-1 text-xs text-destructive">{errors.startDate}</p>}
          </div>

          <div>
            <Label htmlFor="sched-time">Start Time *</Label>
            <Input
              id="sched-time"
              type="time"
              value={schedule.startTime}
              onChange={(e) => onScheduleChange({ startTime: e.target.value })}
              className="mt-1 h-11 rounded-xl text-xs"
            />
          </div>

          <div>
            <Label htmlFor="sched-dur">Duration (Days / Trips) *</Label>
            <Input
              id="sched-dur"
              type="number"
              min={1}
              max={90}
              value={schedule.duration}
              onChange={(e) => onScheduleChange({ duration: e.target.value })}
              className="mt-1 h-11 rounded-xl text-xs"
            />
          </div>

          <div>
            <Label htmlFor="sched-rec">Recurrence</Label>
            <select
              id="sched-rec"
              value={schedule.recurrence}
              onChange={(e) => onScheduleChange({ recurrence: e.target.value as any })}
              className="mt-1 h-11 w-full rounded-xl border border-input bg-background px-3 text-xs"
            >
              {["One-time", "Daily", "Weekly", "Recurring", "Temporary", "Long-term", "Custom schedule"].map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}

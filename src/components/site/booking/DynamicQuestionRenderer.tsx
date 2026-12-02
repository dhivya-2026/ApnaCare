import { useState } from "react";
import { Check, Upload, FileCheck2, Mic, MicOff, AlertCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  isQuestionVisible,
  isQuestionRequired,
  type DynamicQuestion,
} from "@/data/universalBookingConfig";
import { cn } from "@/lib/utils";
import { LocationPickerInput } from "@/components/site/LocationPickerInput";
import { InlinePinpointMap, type MapPinItem } from "@/components/site/InlinePinpointMap";
import { isLocationQuestion, type MapCoordinates } from "@/lib/location";

export interface UploadedDocMeta {
  name: string;
  size: number;
  type: string;
  verified: false; // Never treated as automatically verified
}

interface Props {
  questions: DynamicQuestion[];
  answers: Record<string, any>;
  onChange: (questionId: string, value: any) => void;
  city: string;
  errors: Record<string, string>;
  customNotes: string;
  onCustomNotesChange: (val: string) => void;
  uploadedDocs: UploadedDocMeta[];
  onAddDocument: (doc: UploadedDocMeta) => void;
  onRemoveDocument: (idx: number) => void;
}

const ALLOWED_MIME = ["application/pdf", "image/jpeg", "image/png"];
const MAX_FILE_BYTES = 5 * 1024 * 1024;

export function DynamicQuestionRenderer({
  questions,
  answers,
  onChange,
  city,
  errors,
  customNotes,
  onCustomNotesChange,
  uploadedDocs,
  onAddDocument,
  onRemoveDocument,
}: Props) {
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const [activePinBySection, setActivePinBySection] = useState<Record<string, string>>({});

  function parseCoords(raw: unknown): MapCoordinates | undefined {
    if (typeof raw !== "string" || !raw.includes(",")) return undefined;
    const [latStr, lngStr] = raw.split(",");
    const lat = Number(latStr);
    const lng = Number(lngStr);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return undefined;
    return { lat, lng };
  }

  const visibleQuestions = questions.filter((q) => isQuestionVisible(q, answers));

  // Group by section while preserving question order
  const sections: { title: string; items: DynamicQuestion[] }[] = [];
  for (const q of visibleQuestions) {
    const sec = q.section || "Requirements";
    let group = sections.find((s) => s.title === sec);
    if (!group) {
      group = { title: sec, items: [] };
      sections.push(group);
    }
    group.items.push(q);
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, questionId?: string) => {
    setUploadError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_MIME.includes(file.type)) {
      setUploadError("Only PDF, JPG, or PNG files are accepted.");
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setUploadError("File size must be under 5 MB.");
      return;
    }
    const meta: UploadedDocMeta = {
      name: file.name,
      size: file.size,
      type: file.type,
      verified: false,
    };
    onAddDocument(meta);
    if (questionId) {
      onChange(questionId, file.name);
    }
    e.target.value = "";
  };

  const supportsSpeech =
    typeof window !== "undefined" &&
    Boolean((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);

  const handleVoiceInput = () => {
    if (!supportsSpeech) return;
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const rec = new SpeechRec();
    rec.lang = "en-IN";
    rec.interimResults = false;
    setListening(true);
    rec.onresult = (event: any) => {
      const transcript = event.results?.[0]?.[0]?.transcript || "";
      if (transcript) {
        onCustomNotesChange(customNotes ? `${customNotes} ${transcript}` : transcript);
      }
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    rec.start();
  };

  return (
    <div className="space-y-6">
      {sections.map((sec) => (
        <div key={sec.title} className="rounded-2xl border border-border bg-secondary/20 p-4 sm:p-5 space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-primary">{sec.title}</h4>
          <div className="grid gap-4 sm:grid-cols-2">
            {sec.items.map((q) => {
              const req = isQuestionRequired(q, answers);
              const val = answers[q.id];
              const err = errors[q.id];
              const opts = q.optionsByCity ? q.optionsByCity[city] || q.optionsByCity["Bengaluru"] || [] : q.options || [];

              if (q.type === "multi-select") {
                const selected: string[] = Array.isArray(val) ? val : [];
                return (
                  <div key={q.id} className="sm:col-span-2 space-y-2">
                    <Label>
                      {q.label}
                      {req ? " *" : " (Optional)"}
                    </Label>
                    {q.helpText && <p className="text-[11px] text-muted-foreground">{q.helpText}</p>}
                    <div className="flex flex-wrap gap-2">
                      {opts.map((opt) => {
                        const checked = selected.includes(opt);
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() =>
                              onChange(
                                q.id,
                                checked ? selected.filter((x) => x !== opt) : [...selected, opt]
                              )
                            }
                            aria-pressed={checked}
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                              checked
                                ? "bg-primary text-primary-foreground border-primary"
                                : "bg-card text-foreground border-border hover:border-primary/50"
                            )}
                          >
                            {checked && <Check className="size-3" />}
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>
                    {err && (
                      <p role="alert" className="text-xs font-semibold text-destructive">
                        {err}
                      </p>
                    )}
                  </div>
                );
              }

              if (q.type === "single-select" || q.type === "yes-no") {
                return (
                  <div key={q.id} className="sm:col-span-2 space-y-2">
                    <Label>
                      {q.label}
                      {req ? " *" : " (Optional)"}
                    </Label>
                    {q.helpText && <p className="text-[11px] text-muted-foreground">{q.helpText}</p>}
                    <div className="flex flex-wrap gap-2">
                      {opts.map((opt) => {
                        const active = String(val ?? "") === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => onChange(q.id, opt)}
                            aria-pressed={active}
                            className={cn(
                              "rounded-xl border px-3.5 py-2 text-xs font-medium text-left transition-all",
                              active
                                ? "bg-primary text-primary-foreground border-primary shadow-2xs"
                                : "bg-card text-foreground border-border hover:border-primary/50"
                            )}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {err && (
                      <p role="alert" className="text-xs font-semibold text-destructive">
                        {err}
                      </p>
                    )}
                  </div>
                );
              }

              if (q.type === "select") {
                return (
                  <div key={q.id}>
                    <Label htmlFor={`q-${q.id}`}>
                      {q.label}
                      {req ? " *" : " (Optional)"}
                    </Label>
                    <select
                      id={`q-${q.id}`}
                      value={String(val ?? "")}
                      onChange={(e) => onChange(q.id, e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-xl border border-input bg-card px-3 text-xs sm:text-sm outline-none focus:border-primary"
                    >
                      <option value="">Select {q.label.toLowerCase()}</option>
                      {opts.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                    {q.helpText && <p className="mt-1 text-[11px] text-muted-foreground">{q.helpText}</p>}
                    {err && (
                      <p role="alert" className="mt-1 text-xs font-semibold text-destructive">
                        {err}
                      </p>
                    )}
                  </div>
                );
              }

              if (q.type === "document-upload") {
                return (
                  <div key={q.id} className="sm:col-span-2 space-y-2">
                    <Label htmlFor={`q-${q.id}`}>
                      {q.label}
                      {req ? " *" : " (Optional)"}
                    </Label>
                    <div className="flex flex-wrap items-center gap-3">
                      <label
                        htmlFor={`q-${q.id}`}
                        className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-primary/50 bg-card px-4 py-2.5 text-xs font-semibold text-primary hover:bg-primary-soft/30"
                      >
                        <Upload className="size-4" />
                        <span>Choose File (PDF, JPG, PNG)</span>
                        <input
                          id={`q-${q.id}`}
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png"
                          onChange={(e) => handleFileChange(e, q.id)}
                          className="sr-only"
                        />
                      </label>
                      {val && (
                        <span className="inline-flex items-center gap-1.5 text-xs text-emerald-700 font-medium">
                          <FileCheck2 className="size-4" />
                          {String(val)} (Pending coordinator verification)
                        </span>
                      )}
                    </div>
                  </div>
                );
              }

              if (q.type === "textarea") {
                return (
                  <div key={q.id} className="sm:col-span-2">
                    <Label htmlFor={`q-${q.id}`}>
                      {q.label}
                      {req ? " *" : " (Optional)"}
                    </Label>
                    <Textarea
                      id={`q-${q.id}`}
                      rows={3}
                      value={String(val ?? "")}
                      onChange={(e) => onChange(q.id, e.target.value)}
                      placeholder={q.placeholder}
                      className="mt-1.5 rounded-xl text-xs sm:text-sm"
                    />
                    {err && (
                      <p role="alert" className="mt-1 text-xs font-semibold text-destructive">
                        {err}
                      </p>
                    )}
                  </div>
                );
              }

              if (isLocationQuestion(q)) {
                return (
                  <div key={q.id}>
                    <Label htmlFor={`q-${q.id}`}>
                      {q.label}
                      {req ? " *" : " (Optional)"}
                    </Label>
                    <div className="mt-1.5">
                      <LocationPickerInput
                        id={`q-${q.id}`}
                        value={String(val ?? "")}
                        onChange={(address, coords) => {
                          onChange(q.id, address);
                          if (coords) {
                            onChange(`${q.id}_coords`, `${coords.lat.toFixed(6)},${coords.lng.toFixed(6)}`);
                          }
                        }}
                        placeholder={q.placeholder}
                        cityHint={city}
                      />
                    </div>
                    {q.helpText && <p className="mt-1 text-[11px] text-muted-foreground">{q.helpText}</p>}
                    {err && (
                      <p role="alert" className="mt-1 text-xs font-semibold text-destructive">
                        {err}
                      </p>
                    )}
                  </div>
                );
              }

              return (
                <div key={q.id}>
                  <Label htmlFor={`q-${q.id}`}>
                    {q.label}
                    {req ? " *" : " (Optional)"}
                  </Label>
                  <Input
                    id={`q-${q.id}`}
                    type={q.type === "number" ? "number" : q.type === "date" ? "date" : q.type === "time" ? "time" : q.type === "tel" ? "tel" : "text"}
                    value={String(val ?? "")}
                    onChange={(e) => onChange(q.id, e.target.value)}
                    placeholder={q.placeholder}
                    className="mt-1.5 h-11 rounded-xl text-xs sm:text-sm"
                  />
                  {q.helpText && <p className="mt-1 text-[11px] text-muted-foreground">{q.helpText}</p>}
                  {err && (
                    <p role="alert" className="mt-1 text-xs font-semibold text-destructive">
                      {err}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
          {(() => {
            const locQuestions = sec.items.filter((item) => isLocationQuestion(item));
            if (locQuestions.length === 0) return null;
            const pins: MapPinItem[] = locQuestions.map((lq, idx) => {
              const shortLabel = lq.id.includes("destination") || lq.id.includes("drop")
                ? "Destination"
                : lq.id.includes("pickup") || lq.id.includes("boarding")
                ? "Pickup"
                : lq.label.replace(/\s*\*$/, "").slice(0, 22);
              return {
                id: lq.id,
                label: shortLabel,
                color: idx === 0 ? "emerald" : "terracotta",
                coords: parseCoords(answers[`${lq.id}_coords`]),
                address: String(answers[lq.id] ?? ""),
              };
            });
            const activePinId = activePinBySection[sec.title] && pins.some((p) => p.id === activePinBySection[sec.title])
              ? activePinBySection[sec.title]
              : pins[0].id;
            return (
              <InlinePinpointMap
                pins={pins}
                activePinId={activePinId}
                onSelectPinTarget={(id) => setActivePinBySection((prev) => ({ ...prev, [sec.title]: id }))}
                onPinLocation={(pinId, address, coords) => {
                  onChange(pinId, address);
                  onChange(`${pinId}_coords`, `${coords.lat.toFixed(6)},${coords.lng.toFixed(6)}`);
                }}
                cityHint={city}
                heightClassName="h-64"
              />
            );
          })()}
        </div>
      ))}

      {/* Custom Requirements Builder: "Anything else you would like us to know?" */}
      <div className="rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <Label htmlFor="custom-notes" className="text-sm font-semibold">
              Anything else you would like us to know? (Optional)
            </Label>
            <p className="text-[11px] text-muted-foreground">
              Add special instructions, cultural/dietary preferences, or upload supporting documents.
            </p>
          </div>
          {supportsSpeech && (
            <button
              type="button"
              onClick={handleVoiceInput}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/50 px-3 py-1 text-[11px] font-semibold text-foreground hover:border-primary/50"
            >
              {listening ? <MicOff className="size-3.5 text-destructive" /> : <Mic className="size-3.5 text-primary" />}
              {listening ? "Listening..." : "Voice Input"}
            </button>
          )}
        </div>

        <Textarea
          id="custom-notes"
          rows={3}
          value={customNotes}
          onChange={(e) => onCustomNotesChange(e.target.value)}
          placeholder="Example: Mother prefers Tamil-speaking companion, vegetarian meals, and evening walks."
          className="rounded-xl text-xs sm:text-sm"
        />

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-secondary/40 px-3 py-1.5 text-[11px] font-semibold text-foreground hover:border-primary/50">
            <Upload className="size-3.5 text-primary" />
            <span>Attach Supporting Document</span>
            <input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => handleFileChange(e)} className="sr-only" />
          </label>
          {uploadedDocs.map((doc, idx) => (
            <span
              key={`${doc.name}-${idx}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-[11px] font-medium text-primary"
            >
              <FileCheck2 className="size-3" />
              {doc.name}
              <button
                type="button"
                onClick={() => onRemoveDocument(idx)}
                className="ml-1 text-muted-foreground hover:text-destructive"
                aria-label={`Remove ${doc.name}`}
              >
                ×
              </button>
            </span>
          ))}
        </div>

        {uploadError && (
          <p role="alert" className="text-xs text-destructive flex items-center gap-1.5">
            <AlertCircle className="size-3.5" />
            {uploadError}
          </p>
        )}
      </div>
    </div>
  );
}

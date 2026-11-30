import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { ShieldCheck, AlertCircle, FileText, Clock } from "lucide-react";
import type { BookingRecord } from "@/server/auth/types";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  booking: BookingRecord | null;
}

export function AdminBookingDetailModal({ open, onOpenChange, booking }: Props) {
  if (!booking) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[88vh] overflow-y-auto rounded-3xl p-6">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">
            Booking Detail &amp; Structured Requirements ({booking.booking_id})
          </DialogTitle>
          <DialogDescription className="text-xs">
            Form v{booking.form_version || 1} · Pricing v{booking.pricing_version || 1} · Status:{" "}
            <strong>{booking.booking_status.toUpperCase()}</strong>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 text-xs pt-2">
          {booking.clinical_review_required && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 flex items-start gap-2">
              <AlertCircle className="size-4 text-amber-700 shrink-0 mt-0.5" />
              <span>
                <strong>Clinical Review Required:</strong> Licensed nursing verification mandatory before allocation.
              </span>
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2 rounded-2xl border border-border bg-secondary/25 p-4">
            <div>
              <p className="font-bold uppercase tracking-wider text-primary text-[10px]">Customer &amp; Recipient</p>
              <p className="mt-1"><strong>Customer:</strong> {booking.customer_name} ({booking.customer_phone})</p>
              <p><strong>Recipient(s):</strong> {booking.patient_details}</p>
              <p><strong>City &amp; Location:</strong> {booking.city} — {booking.service_location}</p>
            </div>
            <div>
              <p className="font-bold uppercase tracking-wider text-primary text-[10px]">Service &amp; Schedule</p>
              <p className="mt-1"><strong>Service:</strong> {booking.service_category}</p>
              <p><strong>Schedule:</strong> {booking.start_date} ({booking.start_time}) · {booking.duration}</p>
              <p><strong>Assigned Saha:</strong> {booking.assigned_attendant_name || "Unassigned"}</p>
            </div>
          </div>

          {booking.responses && Object.keys(booking.responses).length > 0 && (
            <div className="rounded-2xl border border-border bg-card p-4 space-y-2">
              <p className="font-bold uppercase tracking-wider text-primary text-[10px]">
                Structured Service Answers (Snapshot)
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {Object.entries(booking.responses).map(([k, v]) => (
                  <div key={k} className="rounded-lg bg-secondary/30 px-2.5 py-1.5">
                    <span className="text-[10px] text-muted-foreground uppercase block">{k.replace(/_/g, " ")}</span>
                    <span className="font-medium text-foreground">
                      {Array.isArray(v) ? v.join(", ") : String(v)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {booking.documents && booking.documents.length > 0 && (
            <div className="rounded-2xl border border-border bg-card p-4 space-y-1.5">
              <p className="font-bold uppercase tracking-wider text-primary text-[10px] flex items-center gap-1">
                <FileText className="size-3.5" /> Uploaded Documents
              </p>
              {booking.documents.map((d, i) => (
                <div key={i} className="flex items-center justify-between">
                  <span>{d.name}</span>
                  <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                    {d.verified ? "Verified" : "Pending Review"}
                  </span>
                </div>
              ))}
            </div>
          )}

          {booking.status_history && booking.status_history.length > 0 && (
            <div className="rounded-2xl border border-border bg-card p-4 space-y-1.5">
              <p className="font-bold uppercase tracking-wider text-primary text-[10px] flex items-center gap-1">
                <Clock className="size-3.5" /> Status History
              </p>
              {booking.status_history.map((h, i) => (
                <p key={i} className="text-muted-foreground">
                  <strong className="text-foreground">{h.status.toUpperCase()}</strong> · {new Date(h.timestamp).toLocaleString()} ({h.actor})
                </p>
              ))}
            </div>
          )}

          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <ShieldCheck className="size-3.5 text-primary" />
            <span>Consent recorded: {booking.consent_recorded ? "Yes" : "Standard"}</span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

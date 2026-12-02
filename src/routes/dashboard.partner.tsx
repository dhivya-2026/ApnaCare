import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { Building2, FileText, Users, PlusCircle, CheckCircle2, Clock, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { seo } from "@/lib/seo";
import { toast } from "sonner";

export const Route = createFileRoute("/dashboard/partner")({
  head: () =>
    seo(
      "Partner Portal Dashboard — LifeSakhi",
      "Manage organisational referrals, Saha candidate pipelines, MoUs, and collaboration metrics.",
      { canonical: "https://apna-care.vercel.app/dashboard/partner" }
    ),
  component: () => (
    <ProtectedRoute allowedRoles={["partner_admin", "partner_member", "admin"]}>
      <PartnerDashboard />
    </ProtectedRoute>
  ),
});

function PartnerDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [referralForm, setReferralForm] = useState({
    referralType: "saha_candidate",
    candidateName: "",
    candidatePhone: "",
    candidateEmail: "",
    city: "Bengaluru",
    notes: "",
  });

  async function loadDashboard() {
    setLoading(true);
    try {
      const res = await fetch("/api/partner/dashboard", { credentials: "include" });
      const json = await res.json();
      if (res.ok && json.success) {
        setData(json);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  async function handleReferralSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/partner/create-referral", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(referralForm),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.error || "Could not submit referral");
        return;
      }
      toast.success(`Referral ${json.referral.referral_code} submitted`);
      setReferralForm({
        referralType: "saha_candidate",
        candidateName: "",
        candidatePhone: "",
        candidateEmail: "",
        city: "Bengaluru",
        notes: "",
      });
      await loadDashboard();
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="container-page py-16 flex items-center justify-center gap-2 text-muted-foreground">
        <Loader2 className="size-5 animate-spin" /> Loading Partner Portal...
      </div>
    );
  }

  const org = data?.organisation;
  const stats = data?.stats || { totalReferrals: 0, verifiedReferrals: 0, pendingReferrals: 0, documentsCount: 0 };
  const referrals = data?.referrals || [];
  const documents = data?.documents || [];

  return (
    <div className="container-page py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border pb-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-700">
            <Building2 className="size-4" /> LifeSakhi Partner Portal
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-semibold text-foreground">
            {org?.name || "Partner Organisation"}
          </h1>
          <p className="text-xs text-muted-foreground">
            Code: <strong>{org?.org_code || "—"}</strong> · Category: <span className="uppercase">{org?.category || "partner"}</span> · City: {org?.city || "—"}
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-700 border border-emerald-500/20">
          {org?.verification_status === "verified" ? <CheckCircle2 className="size-4" /> : <Clock className="size-4" />}
          Verification: {org?.verification_status || "pending"}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card-soft p-5">
          <div className="text-xs text-muted-foreground">Total Referrals</div>
          <div className="text-2xl font-bold mt-1">{stats.totalReferrals}</div>
        </div>
        <div className="card-soft p-5">
          <div className="text-xs text-muted-foreground">Verified / Onboarded</div>
          <div className="text-2xl font-bold text-emerald-700 mt-1">{stats.verifiedReferrals}</div>
        </div>
        <div className="card-soft p-5">
          <div className="text-xs text-muted-foreground">Pending Review</div>
          <div className="text-2xl font-bold text-amber-700 mt-1">{stats.pendingReferrals}</div>
        </div>
        <div className="card-soft p-5">
          <div className="text-xs text-muted-foreground">Partnership Documents</div>
          <div className="text-2xl font-bold text-sky-700 mt-1">{stats.documentsCount}</div>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Submit Referral Form */}
        <div className="card-soft p-6 space-y-4">
          <h2 className="text-lg font-display font-semibold flex items-center gap-2">
            <PlusCircle className="size-5 text-primary" /> Submit New Referral
          </h2>
          <form onSubmit={handleReferralSubmit} className="space-y-3">
            <div className="space-y-1">
              <Label htmlFor="ref-type">Referral Type</Label>
              <select
                id="ref-type"
                className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
                value={referralForm.referralType}
                onChange={(e) => setReferralForm({ ...referralForm, referralType: e.target.value })}
              >
                <option value="saha_candidate">Saha Caregiver Candidate</option>
                <option value="customer_care">Patient / Family Care Referral</option>
              </select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="ref-name">Full Name *</Label>
              <Input id="ref-name" required value={referralForm.candidateName} onChange={(e) => setReferralForm({ ...referralForm, candidateName: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="ref-phone">Phone *</Label>
              <Input id="ref-phone" required value={referralForm.candidatePhone} onChange={(e) => setReferralForm({ ...referralForm, candidatePhone: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="ref-city">City *</Label>
              <Input id="ref-city" required value={referralForm.city} onChange={(e) => setReferralForm({ ...referralForm, city: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="ref-notes">Notes</Label>
              <Input id="ref-notes" value={referralForm.notes} onChange={(e) => setReferralForm({ ...referralForm, notes: e.target.value })} placeholder="Skills, ward/patient need, etc." />
            </div>
            <Button type="submit" disabled={submitting} variant="warm" className="w-full">
              {submitting ? "Submitting..." : "Submit Referral"}
            </Button>
          </form>
        </div>

        {/* Referrals & Documents List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card-soft p-6 space-y-4">
            <h2 className="text-lg font-display font-semibold flex items-center gap-2">
              <Users className="size-5 text-primary" /> Organisation Referrals
            </h2>
            {referrals.length === 0 ? (
              <p className="text-xs text-muted-foreground">No referrals submitted yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="border-b border-border text-muted-foreground">
                    <tr>
                      <th className="py-2 pr-3">Code</th>
                      <th className="py-2 pr-3">Candidate / Family</th>
                      <th className="py-2 pr-3">Type</th>
                      <th className="py-2 pr-3">City</th>
                      <th className="py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {referrals.map((r: any) => (
                      <tr key={r.id} className="border-b border-border/50">
                        <td className="py-2.5 pr-3 font-mono font-semibold">{r.referral_code}</td>
                        <td className="py-2.5 pr-3">
                          <div className="font-medium text-foreground">{r.candidate_name}</div>
                          <div className="text-muted-foreground">{r.candidate_phone}</div>
                        </td>
                        <td className="py-2.5 pr-3">{r.referral_type === "saha_candidate" ? "Saha Candidate" : "Care Referral"}</td>
                        <td className="py-2.5 pr-3">{r.city}</td>
                        <td className="py-2.5">
                          <span className="px-2 py-0.5 rounded-full bg-secondary text-foreground font-medium capitalize">
                            {r.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="card-soft p-6 space-y-4">
            <h2 className="text-lg font-display font-semibold flex items-center gap-2">
              <FileText className="size-5 text-sky-700" /> MoUs &amp; Partnership Documents
            </h2>
            {documents.length === 0 ? (
              <p className="text-xs text-muted-foreground">No partnership documents uploaded yet.</p>
            ) : (
              <ul className="space-y-2 text-xs">
                {documents.map((d: any) => (
                  <li key={d.id} className="flex items-center justify-between p-3 rounded-xl bg-secondary/40">
                    <div>
                      <div className="font-semibold text-foreground">{d.title}</div>
                      <div className="text-muted-foreground uppercase">{d.document_type}</div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 font-semibold">
                      {d.verification_status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Building2, ArrowLeft, Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { seo } from "@/lib/seo";
import { toast } from "sonner";

export const Route = createFileRoute("/register/partner")({
  head: () =>
    seo(
      "Register Partner Organisation — LifeSakhi",
      "Onboard your NGO, hospital, senior living facility, or corporate institution as a LifeSakhi ecosystem partner.",
      { canonical: "https://apna-care.vercel.app/register/partner" }
    ),
  component: PartnerRegisterPage,
});

function PartnerRegisterPage() {
  const [form, setForm] = useState({
    orgName: "",
    category: "ngo",
    contactName: "",
    email: "",
    phone: "",
    city: "Bengaluru",
    state: "Karnataka",
    website: "",
    registrationNumber: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/partner/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast.error(data.error || "Partner registration failed");
        return;
      }
      toast.success("Organisation registered! Redirecting to Partner Portal...");
      window.location.href = data.redirectUrl || "/dashboard/partner";
    } catch {
      toast.error("Unable to complete registration. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container-page max-w-xl mx-auto py-14">
      <Link to="/login" className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="size-3.5" /> Back to Portals
      </Link>

      <div className="card-soft p-8 space-y-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-700">
            <Building2 className="size-4" /> Partner Onboarding
          </div>
          <h1 className="text-2xl font-display font-semibold text-foreground">Register Your Organisation</h1>
          <p className="text-xs text-muted-foreground">
            Create your LifeSakhi Partner Portal account to submit candidate/care referrals, manage MoUs, and track impact.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2 space-y-1.5">
            <Label htmlFor="orgName">Organisation Name *</Label>
            <Input id="orgName" required value={form.orgName} onChange={(e) => setForm({ ...form, orgName: e.target.value })} placeholder="e.g. Seva Trust / Apollo Care" />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="category">Organisation Category *</Label>
            <select
              id="category"
              className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              <option value="ngo">NGO / Community Trust</option>
              <option value="hospital">Hospital / Clinic</option>
              <option value="corporate">Corporate / Employer</option>
              <option value="senior_living">Senior Living Community</option>
              <option value="college">Nursing / Training Institute</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="contactName">Primary Contact Person *</Label>
            <Input id="contactName" required value={form.contactName} onChange={(e) => setForm({ ...form, contactName: e.target.value })} placeholder="Full name" />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="email">Official Email *</Label>
            <Input id="email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="partnerships@org.in" />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="phone">Phone / WhatsApp *</Label>
            <Input id="phone" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91 98XXXXXXXX" />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="city">City *</Label>
            <Input id="city" required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="regNum">Registration / Trust No. (Optional)</Label>
            <Input id="regNum" value={form.registrationNumber} onChange={(e) => setForm({ ...form, registrationNumber: e.target.value })} placeholder="CSR / NGO / CIN" />
          </div>

          <div className="sm:col-span-2 space-y-1.5">
            <Label htmlFor="password">Account Password *</Label>
            <Input id="password" type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Min 8 chars, uppercase, number & symbol" />
          </div>

          <div className="sm:col-span-2 pt-2">
            <Button type="submit" disabled={loading} className="w-full bg-sky-700 hover:bg-sky-800 text-white font-semibold">
              {loading ? <Loader2 className="size-4 animate-spin mr-2" /> : <CheckCircle2 className="size-4 mr-2" />}
              Complete Partner Onboarding
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

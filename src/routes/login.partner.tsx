import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Building2, LogIn, ArrowLeft, Loader2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { seo } from "@/lib/seo";
import { toast } from "sonner";

export const Route = createFileRoute("/login/partner")({
  head: () =>
    seo(
      "Partner Portal Login — LifeSakhi",
      "Sign in to the LifeSakhi Partner Portal for NGOs, hospitals, institutions, and corporate partners.",
      { canonical: "https://apna-care.vercel.app/login/partner" }
    ),
  component: PartnerLoginPage,
});

function PartnerLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/partner/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast.error(data.error || "Invalid partner credentials");
        return;
      }
      toast.success("Signed in to LifeSakhi Partner Portal");
      window.location.href = data.redirectUrl || "/dashboard/partner";
    } catch {
      toast.error("Unable to sign in right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container-page max-w-md mx-auto py-16">
      <Link to="/login" className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="size-3.5" /> Back to Portals
      </Link>

      <div className="card-soft p-8 space-y-6">
        <div className="space-y-2 text-center">
          <div className="size-12 rounded-2xl bg-sky-500/10 text-sky-700 grid place-items-center mx-auto">
            <Building2 className="size-6" />
          </div>
          <h1 className="text-2xl font-display font-semibold text-foreground">Partner Portal Login</h1>
          <p className="text-xs text-muted-foreground">
            For verified NGOs, hospitals, institutions &amp; corporate partners.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="partner-email">Organisation Email</Label>
            <Input
              id="partner-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="partner@organisation.org"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="partner-password">Password</Label>
            <Input
              id="partner-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
            />
          </div>
          <Button type="submit" disabled={loading} className="w-full bg-sky-700 hover:bg-sky-800 text-white font-semibold">
            {loading ? <Loader2 className="size-4 animate-spin mr-2" /> : <LogIn className="size-4 mr-2" />}
            Sign In to Partner Portal
          </Button>
        </form>

        <div className="pt-4 border-t border-border text-center space-y-2">
          <p className="text-xs text-muted-foreground">New partner organisation?</p>
          <Button asChild variant="outline" className="w-full text-xs">
            <Link to="/register/partner">Register Your Organisation</Link>
          </Button>
          <p className="text-[11px] text-muted-foreground flex items-center justify-center gap-1 pt-2">
            <ShieldCheck className="size-3.5 text-primary" /> Organisation-isolated data access
          </p>
        </div>
      </div>
    </div>
  );
}

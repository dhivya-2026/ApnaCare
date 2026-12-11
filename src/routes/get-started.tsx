import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  ShieldAlert,
  ShieldCheck,
  Sparkle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EcosystemAppsCards } from "@/components/site/EcosystemAppsCards";
import {
  ECOSYSTEM_APPS,
  ECOSYSTEM_APP_META,
  buildAppHandoffUrl,
  getAppUrl,
  isAppConfigured,
  isSafeEcosystemRedirect,
  type EcosystemAppKey,
} from "@/lib/ecosystemApps";
import {
  fetchAuthorisedAppRoles,
  getSupabaseBrowserClient,
  issueAuthHandoffCode,
} from "@/lib/supabaseBrowser";
import { seo } from "@/lib/seo";

const searchSchema = z.object({
  app: z.enum(["customer", "saha", "partner", "admin"]).optional(),
  intent: z.string().optional(),
  service: z.string().optional(),
  city: z.string().optional(),
  duration: z.string().optional(),
  date: z.string().optional(),
  time: z.string().optional(),
});

export const Route = createFileRoute("/get-started")({
  validateSearch: searchSchema,
  head: () =>
    seo(
      "Get Started — Central LifeSakhi Entry & Sign In",
      "Sign in once to LifeSakhi to access your authorised Customer, Saha, Partner, or Admin application seamlessly.",
      { canonical: "https://apna-care.vercel.app/get-started" }
    ),
  component: GetStartedPage,
});

function GetStartedPage() {
  const search = Route.useSearch();
  const isBookingIntent = search.intent === "booking";
  const requestedApp: EcosystemAppKey | null =
    search.app || (isBookingIntent ? "customer" : null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [resetSent, setResetSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [accessDeniedMsg, setAccessDeniedMsg] = useState<string | null>(null);
  const [redirectingApp, setRedirectingApp] = useState<EcosystemAppKey | null>(null);

  const [signedInEmail, setSignedInEmail] = useState<string | null>(null);
  const [authorisedRoles, setAuthorisedRoles] = useState<EcosystemAppKey[]>([]);

  // Password Change & Recovery state
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordChangeMsg, setPasswordChangeMsg] = useState<string | null>(null);
  const [passwordChangeErr, setPasswordChangeErr] = useState<string | null>(null);

  const buildNextPath = (appKey: EcosystemAppKey): string => {
    if (appKey === "customer" && isBookingIntent) {
      const params = new URLSearchParams();
      if (search.service) params.set("service", search.service);
      if (search.city) params.set("city", search.city);
      if (search.duration) params.set("duration", search.duration);
      if (search.date) params.set("date", search.date);
      if (search.time) params.set("time", search.time);
      const q = params.toString();
      return q ? `/booking?${q}` : "/booking";
    }
    return ECOSYSTEM_APP_META[appKey].dashboardPath;
  };

  const launchAuthorisedApp = async (appKey: EcosystemAppKey) => {
    setErrorMsg(null);
    setAccessDeniedMsg(null);

    if (!isAppConfigured(appKey)) {
      setErrorMsg(`${ECOSYSTEM_APP_META[appKey].name} is currently being configured and will be available soon.`);
      return;
    }

    const client = getSupabaseBrowserClient();
    if (!client) {
      setErrorMsg("Authentication service is unavailable in this environment.");
      return;
    }

    const { data: sessionData } = await client.auth.getSession();
    const token = sessionData.session?.access_token;
    const targetBase = ECOSYSTEM_APPS[appKey];
    if (!token || !targetBase) {
      setErrorMsg("Your session has expired. Please sign in again.");
      return;
    }

    setRedirectingApp(appKey);
    const nextPath = buildNextPath(appKey);
    const targetOrigin = new URL(targetBase).origin;
    const handoff = await issueAuthHandoffCode(token, targetOrigin, nextPath);

    if ("error" in handoff) {
      setRedirectingApp(null);
      // Graceful fallback to target app login while preserving nextPath (no raw tokens)
      const fallbackUrl = getAppUrl(
        appKey,
        `/login?next=${encodeURIComponent(nextPath)}`
      );
      if (fallbackUrl && isSafeEcosystemRedirect(fallbackUrl)) {
        window.location.href = fallbackUrl;
        return;
      }
      setErrorMsg(handoff.error);
      return;
    }

    const handoffUrl = buildAppHandoffUrl(appKey, handoff.code, nextPath);
    if (handoffUrl && isSafeEcosystemRedirect(handoffUrl)) {
      window.location.href = handoffUrl;
    } else {
      setRedirectingApp(null);
      setErrorMsg("Redirect blocked by security allowlist.");
    }
  };

  // Check if user already has an active Supabase session
  useEffect(() => {
    let active = true;
    async function checkExisting() {
      const client = getSupabaseBrowserClient();
      if (!client) {
        if (active) setCheckingSession(false);
        return;
      }
      try {
        const { data } = await client.auth.getSession();
        const user = data.session?.user;
        if (user && active) {
          setSignedInEmail(user.email || null);
          const roles = await fetchAuthorisedAppRoles(client, user.id, user.app_metadata);
          if (active) setAuthorisedRoles(roles);
        }
      } catch {
        // ignore
      } finally {
        if (active) setCheckingSession(false);
      }
    }
    checkExisting();
    const sb = getSupabaseBrowserClient();
    const sub = sb?.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" && active) {
        if (session?.user?.email) setSignedInEmail(session.user.email);
        setShowChangePassword(true);
      }
    });
    return () => {
      active = false;
      sub?.data.subscription.unsubscribe();
    };
  }, []);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setAccessDeniedMsg(null);
    setResetSent(false);

    const client = getSupabaseBrowserClient();
    if (!client) {
      setErrorMsg("Authentication service is currently unavailable.");
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await client.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error || !data.user || !data.session) {
        setErrorMsg(error?.message || "Invalid email or password.");
        setLoading(false);
        return;
      }

      setSignedInEmail(data.user.email || email.trim());
      const roles = await fetchAuthorisedAppRoles(client, data.user.id, data.user.app_metadata);
      setAuthorisedRoles(roles);

      if (roles.length === 0) {
        setAccessDeniedMsg(
          "Your account is verified, but no active LifeSakhi application role is assigned yet. Please contact poojasri@trustgrid.ai or register via the Customer, Saha, or Partner portal."
        );
        setLoading(false);
        return;
      }

      // If user explicitly requested an app they do NOT have permission for -> clear Access Denied
      if (requestedApp && !roles.includes(requestedApp)) {
        setAccessDeniedMsg(
          `Access Denied: Your account does not have permission to open the ${ECOSYSTEM_APP_META[requestedApp].name}. You are authorised for: ${roles
            .map((r) => ECOSYSTEM_APP_META[r].name)
            .join(", ")}.`
        );
        setLoading(false);
        return;
      }

      // If requested app is authorised -> hand off immediately
      if (requestedApp && roles.includes(requestedApp)) {
        setLoading(false);
        await launchAuthorisedApp(requestedApp);
        return;
      }

      // If user has exactly 1 authorised role -> auto-redirect via auth-handoff
      if (roles.length === 1) {
        setLoading(false);
        await launchAuthorisedApp(roles[0]);
        return;
      }

      // Multiple authorised roles -> show the in-page Application Switcher
      setLoading(false);
    } catch (err: any) {
      setErrorMsg(err?.message || "Sign-in failed. Please try again.");
      setLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    setErrorMsg(null);
    if (!email.trim()) {
      setErrorMsg("Enter your registered email address first to receive a password reset link.");
      return;
    }
    const client = getSupabaseBrowserClient();
    if (!client) return;
    const { error } = await client.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${ECOSYSTEM_APPS.website}/get-started`,
    });
    if (error) {
      setErrorMsg(error.message);
    } else {
      setResetSent(true);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordChangeMsg(null);
    setPasswordChangeErr(null);

    if (newPassword.length < 8) {
      setPasswordChangeErr("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordChangeErr("Passwords do not match.");
      return;
    }

    const client = getSupabaseBrowserClient();
    if (!client) {
      setPasswordChangeErr("Authentication service is unavailable.");
      return;
    }

    setChangingPassword(true);
    try {
      const { error } = await client.auth.updateUser({ password: newPassword });
      if (error) {
        setPasswordChangeErr(error.message);
      } else {
        setPasswordChangeMsg("Your LifeSakhi password has been updated successfully.");
        setNewPassword("");
        setConfirmPassword("");
      }
    } finally {
      setChangingPassword(false);
    }
  };

  const handleSignOut = async () => {
    const client = getSupabaseBrowserClient();
    if (client) await client.auth.signOut();
    setSignedInEmail(null);
    setAuthorisedRoles([]);
    setAccessDeniedMsg(null);
    setErrorMsg(null);
  };

  return (
    <div className="bg-background py-14 sm:py-20">
      <div className="container-page max-w-6xl space-y-12">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary-soft/80 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-primary">
            <Sparkle className="size-3.5 fill-primary" />
            Central LifeSakhi Gateway
          </div>
          <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-semibold text-foreground tracking-tight">
            One Identity. Four Connected Applications.
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            Sign in once below and LifeSakhi will securely verify your role and route you straight into your authorised workspace.
          </p>
        </div>

        {/* Context-Preserving Booking Banner */}
        {isBookingIntent && (
          <div className="max-w-2xl mx-auto rounded-2xl border border-terracotta/30 bg-terracotta/10 p-4 text-xs sm:text-sm text-foreground flex items-start gap-3">
            <CheckCircle2 className="size-5 text-terracotta shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-foreground">
                Sign in required to complete your booking
                {search.service ? ` for ${search.service.replace(/-/g, " ")}` : ""}
                {search.city ? ` in ${search.city}` : ""}.
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Your selected service and city are preserved. Once authenticated, you will continue directly inside the{" "}
                <strong>LifeSakhi Customer App</strong>.
              </p>
            </div>
          </div>
        )}

        {/* Central Authentication Card */}
        <div className="max-w-xl mx-auto card-soft p-6 sm:p-8 shadow-soft space-y-6">
          {checkingSession ? (
            <div className="py-8 flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin text-primary" />
              Checking your LifeSakhi session...
            </div>
          ) : signedInEmail ? (
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-3 rounded-2xl border border-primary/20 bg-primary-soft/35 p-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-primary">
                    Signed In Centrally
                  </p>
                  <p className="mt-1 text-sm font-semibold text-foreground">{signedInEmail}</p>
                </div>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setShowChangePassword((v) => !v);
                        setPasswordChangeMsg(null);
                        setPasswordChangeErr(null);
                      }}
                      className="rounded-full"
                    >
                      <KeyRound className="size-3.5 mr-1" />
                      {showChangePassword ? "Hide Password Form" : "Change Password"}
                    </Button>
                    <Button type="button" variant="outline" size="sm" onClick={handleSignOut} className="rounded-full">
                      <LogOut className="size-3.5 mr-1" /> Sign Out
                    </Button>
                  </div>
              </div>

              {showChangePassword && (
                <form
                  onSubmit={handleChangePassword}
                  className="rounded-2xl border border-border bg-secondary/25 p-4 space-y-3"
                >
                  <p className="text-xs font-bold uppercase tracking-wider text-primary">
                    Update Your LifeSakhi Password
                  </p>
                  {passwordChangeErr && (
                    <div role="alert" className="rounded-xl border border-destructive/40 bg-destructive/10 p-2.5 text-xs text-destructive">
                      {passwordChangeErr}
                    </div>
                  )}
                  {passwordChangeMsg && (
                    <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-2.5 text-xs text-emerald-800">
                      {passwordChangeMsg}
                    </div>
                  )}
                  <div className="space-y-1">
                    <Label htmlFor="gs-new-pw" className="text-xs">New Password (min 8 characters)</Label>
                    <div className="relative">
                      <Input
                        id="gs-new-pw"
                        type={showNewPassword ? "text" : "password"}
                        required
                        minLength={8}
                        autoComplete="new-password"
                        placeholder="Enter new password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="rounded-xl min-h-[42px] pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword((v) => !v)}
                        aria-label={showNewPassword ? "Hide new password" : "Show new password"}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground"
                      >
                        {showNewPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                      </button>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="gs-confirm-pw" className="text-xs">Confirm New Password</Label>
                    <div className="relative">
                      <Input
                        id="gs-confirm-pw"
                        type={showConfirmPassword ? "text" : "password"}
                        required
                        minLength={8}
                        autoComplete="new-password"
                        placeholder="Re-enter new password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="rounded-xl min-h-[42px] pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((v) => !v)}
                        aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground"
                      >
                        {showConfirmPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                      </button>
                    </div>
                  </div>
                  <Button type="submit" size="sm" variant="warm" disabled={changingPassword} className="rounded-full font-semibold">
                    {changingPassword ? "Updating..." : "Save New Password"}
                  </Button>
                </form>
              )}

              {accessDeniedMsg && (
                <div
                  role="alert"
                  className="rounded-2xl border border-destructive/40 bg-destructive/10 p-4 text-xs sm:text-sm text-destructive flex items-start gap-2.5"
                >
                  <ShieldAlert className="size-5 shrink-0 mt-0.5" />
                  <span>{accessDeniedMsg}</span>
                </div>
              )}

              {authorisedRoles.length > 0 && (
                <div className="space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    {authorisedRoles.length > 1
                      ? "Choose Your Authorised LifeSakhi Application"
                      : "Continue to Your Authorised Application"}
                  </p>
                  <div className="grid gap-3">
                    {authorisedRoles.map((roleKey) => {
                      const meta = ECOSYSTEM_APP_META[roleKey];
                      const busy = redirectingApp === roleKey;
                      return (
                        <Button
                          key={roleKey}
                          type="button"
                          variant={roleKey === "customer" ? "warm" : "default"}
                          disabled={Boolean(redirectingApp)}
                          onClick={() => launchAuthorisedApp(roleKey)}
                          className="w-full justify-between rounded-full min-h-[48px] font-semibold"
                        >
                          <span>
                            {busy ? `Opening ${meta.name}...` : `Open ${meta.headerTitle}`}
                          </span>
                          {busy ? (
                            <Loader2 className="size-4 animate-spin" />
                          ) : (
                            <ArrowRight className="size-4" />
                          )}
                        </Button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <form onSubmit={handleSignIn} className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-foreground">
                    Sign In to LifeSakhi
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {requestedApp
                      ? `Requested destination: ${ECOSYSTEM_APP_META[requestedApp].headerTitle}`
                      : "We automatically detect your authorised role and open the right app."}
                  </p>
                </div>
                <span className="size-10 rounded-xl bg-primary-soft text-primary grid place-items-center shrink-0">
                  <KeyRound className="size-5" />
                </span>
              </div>

              {errorMsg && (
                <div role="alert" className="rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive">
                  {errorMsg}
                </div>
              )}

              {accessDeniedMsg && (
                <div role="alert" className="rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive flex items-start gap-2">
                  <ShieldAlert className="size-4 shrink-0 mt-0.5" />
                  <span>{accessDeniedMsg}</span>
                </div>
              )}

              {resetSent && (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-800">
                  Password recovery email sent. Check your inbox to reset your password.
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="gs-email">Email Address</Label>
                <Input
                  id="gs-email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="rounded-xl min-h-[44px]"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="gs-password">Password</Label>
                  <button
                    type="button"
                    onClick={handlePasswordReset}
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Input
                    id="gs-password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="rounded-xl min-h-[44px] pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                variant="warm"
                disabled={loading}
                className="w-full rounded-full min-h-[48px] font-semibold"
              >
                {loading ? (
                  <>
                    <Loader2 className="size-4 animate-spin mr-1.5" />
                    Verifying Role &amp; Signing In...
                  </>
                ) : (
                  <>
                    <span>Sign In &amp; Continue</span>
                    <ArrowRight className="size-4 ml-1.5" />
                  </>
                )}
              </Button>

              {(!requestedApp || requestedApp === "customer") && (
                <div className="text-center pt-1">
                  <a
                    href={
                      getAppUrl(
                        "customer",
                        `/register?next=${encodeURIComponent(buildNextPath("customer"))}`
                      ) || "/get-started?app=customer"
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                  >
                    <span>
                      {isBookingIntent
                        ? "New to LifeSakhi? Create Customer Account & Resume Booking"
                        : "New Customer? Create an Account"}
                    </span>
                    <ArrowRight className="size-3.5" />
                  </a>
                </div>
              )}

              <p className="text-[11px] text-center text-muted-foreground flex items-center justify-center gap-1.5">
                <ShieldCheck className="size-3.5 text-primary" />
                Access permissions are verified securely on our servers.
              </p>
            </form>
          )}
        </div>

        {/* New to LifeSakhi? 4 Standalone Application Pathways */}
        <div className="space-y-6">
          <div className="text-center max-w-2xl mx-auto">
            <p className="eyebrow">New to LifeSakhi or Direct Portal Access</p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-foreground">
              Choose Your LifeSakhi Application
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm text-muted-foreground">
              Create a new Customer, Saha, or Partner account, or jump directly to your portal. Admin access is restricted to provisioned staff.
            </p>
          </div>

          <EcosystemAppsCards selectedApp={requestedApp} />
        </div>

        {/* Security Note */}
        <div className="rounded-2xl bg-secondary/40 p-4 border border-border/60 text-center max-w-2xl mx-auto text-xs text-muted-foreground flex flex-wrap items-center justify-center gap-2">
          <Lock className="size-3.5 text-primary" />
          <span>
            Cross-application transitions use short-lived single-use handoff codes — never raw passwords or access tokens in URLs. Need help?{" "}
            <Link to="/contact" className="font-semibold text-primary hover:underline">
              Contact our 24/7 Desk
            </Link>
            .
          </span>
        </div>
      </div>
    </div>
  );
}

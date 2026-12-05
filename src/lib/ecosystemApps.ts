/**
 * Central LifeSakhi Ecosystem Application Configuration
 * ─────────────────────────────────────────────────────
 * Single source of truth for the public website and all four standalone
 * LifeSakhi applications. URLs are configurable via Vite environment variables
 * (`VITE_PUBLIC_WEBSITE_URL` / `VITE_WEBSITE_URL`, `VITE_CUSTOMER_APP_URL`,
 * `VITE_SAHA_APP_URL`, `VITE_PARTNER_APP_URL`, `VITE_ADMIN_APP_URL`).
 *
 * Set any env var to "unavailable" or "none" to explicitly put that app in a
 * graceful unavailable / coming-soon state without breaking links.
 */

export type EcosystemAppKey = "customer" | "saha" | "partner" | "admin";

function resolveConfiguredUrl(envValue: string | undefined, fallback: string): string | null {
  if (typeof envValue === "string") {
    const trimmed = envValue.trim();
    if (!trimmed) return fallback;
    if (trimmed.toLowerCase() === "unavailable" || trimmed.toLowerCase() === "none") {
      return null;
    }
    return trimmed.replace(/\/+$/, "");
  }
  return fallback.replace(/\/+$/, "");
}

const env = import.meta.env as Record<string, string | undefined>;

export const ECOSYSTEM_APPS = {
  website:
    resolveConfiguredUrl(env.VITE_PUBLIC_WEBSITE_URL || env.VITE_WEBSITE_URL, "https://apna-care.vercel.app") ||
    "https://apna-care.vercel.app",
  customer: resolveConfiguredUrl(env.VITE_CUSTOMER_APP_URL, "https://lifesakhi-customer.vercel.app"),
  saha: resolveConfiguredUrl(env.VITE_SAHA_APP_URL, "https://lifesakhi-saha.vercel.app"),
  partner: resolveConfiguredUrl(env.VITE_PARTNER_APP_URL, "https://lifesakhi-partner.vercel.app"),
  admin: resolveConfiguredUrl(env.VITE_ADMIN_APP_URL, "https://lifesakhi-admin.vercel.app"),
} as const;

export interface EcosystemAppMeta {
  key: EcosystemAppKey;
  role: "customer" | "saha" | "partner" | "admin";
  name: string;
  portalLabel: string;
  headerTitle: string;
  audience: string;
  shortDesc: string;
  primaryCta: string;
  secondaryCta?: string;
  restricted?: boolean;
  loginPath: string;
  registerPath?: string;
  dashboardPath: string;
}

export const ECOSYSTEM_APP_META: Record<EcosystemAppKey, EcosystemAppMeta> = {
  customer: {
    key: "customer",
    role: "customer",
    name: "Customer App",
    portalLabel: "Customer Portal",
    headerTitle: "LifeSakhi | Customer",
    audience: "Families & Care Seekers",
    shortDesc:
      "Access and manage care bookings, family beneficiary profiles, live Saha tracking, and GST invoices.",
    primaryCta: "Customer Login",
    secondaryCta: "Create Customer Account",
    loginPath: "/login",
    registerPath: "/register",
    dashboardPath: "/dashboard",
  },
  saha: {
    key: "saha",
    role: "saha",
    name: "Saha App",
    portalLabel: "Saha Portal",
    headerTitle: "LifeSakhi | Saha",
    audience: "Verified Caregivers & Nurses",
    shortDesc:
      "Register as a Saha, complete onboarding, manage shift availability, accept assignments, and track payouts.",
    primaryCta: "Saha Login",
    secondaryCta: "Register as Saha",
    loginPath: "/login",
    registerPath: "/register",
    dashboardPath: "/dashboard",
  },
  partner: {
    key: "partner",
    role: "partner",
    name: "Partner App",
    portalLabel: "Partner Portal",
    headerTitle: "LifeSakhi | Partner",
    audience: "Hospitals, NGOs, SHGs & Institutions",
    shortDesc:
      "Collaborate on programmes, submit care or Saha referrals, manage MoU documentation, and track impact.",
    primaryCta: "Partner Login",
    secondaryCta: "Register Organisation",
    loginPath: "/login",
    registerPath: "/register",
    dashboardPath: "/dashboard",
  },
  admin: {
    key: "admin",
    role: "admin",
    name: "Admin App",
    portalLabel: "Admin Portal",
    headerTitle: "LifeSakhi | Admin",
    audience: "Authorised LifeSakhi Operations",
    shortDesc:
      "Permission-controlled command centre for booking allocation, Saha verification, governance, and reporting.",
    primaryCta: "Admin Sign In",
    restricted: true,
    loginPath: "/login",
    dashboardPath: "/dashboard",
  },
};

export const ECOSYSTEM_APP_LIST: EcosystemAppMeta[] = [
  ECOSYSTEM_APP_META.customer,
  ECOSYSTEM_APP_META.saha,
  ECOSYSTEM_APP_META.partner,
  ECOSYSTEM_APP_META.admin,
];

function joinAppUrl(base: string, path = "/"): string {
  const cleanBase = base.replace(/\/+$/, "");
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return `${cleanBase}${cleanPath}`;
}

export function isAppConfigured(key: EcosystemAppKey): boolean {
  return Boolean(ECOSYSTEM_APPS[key]);
}

export function getAppUrl(key: EcosystemAppKey, path = "/login"): string | null {
  const base = ECOSYSTEM_APPS[key];
  if (!base) return null;
  return joinAppUrl(base, path);
}

export function getCustomerAppUrl(path = "/login"): string {
  return getAppUrl("customer", path) || "/get-started?app=customer";
}

export function getSahaAppUrl(path = "/login"): string {
  return getAppUrl("saha", path) || "/get-started?app=saha";
}

export function getAdminAppUrl(path = "/login"): string {
  return getAppUrl("admin", path) || "/get-started?app=admin";
}

export function getPartnerAppUrl(path = "/login"): string {
  return getAppUrl("partner", path) || "/get-started?app=partner";
}

/**
 * Builds a context-preserving Customer App booking handoff URL.
 * Never embeds credentials or tokens.
 */
export function getCustomerBookingHandoffUrl(serviceSlug?: string, city?: string): string {
  const params = new URLSearchParams();
  if (serviceSlug) params.set("service", serviceSlug);
  if (city) params.set("city", city);
  const query = params.toString();
  const nextPath = query ? `/booking?${query}` : "/booking";
  const customerLogin = getAppUrl("customer", `/login?next=${encodeURIComponent(nextPath)}`);
  return customerLogin || `/get-started?intent=booking${query ? `&${query}` : ""}`;
}

/**
 * Builds an authenticated one-time handoff URL to a target standalone app
 * using an opaque, short-lived handoff code (never raw access tokens).
 */
export function buildAppHandoffUrl(
  key: EcosystemAppKey,
  handoffCode: string,
  nextPath?: string
): string | null {
  const base = ECOSYSTEM_APPS[key];
  if (!base) return null;
  const params = new URLSearchParams();
  params.set("code", handoffCode);
  if (nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//")) {
    params.set("next", nextPath);
  }
  return joinAppUrl(base, `/auth/handoff?${params.toString()}`);
}

/**
 * Validates that an external redirect URL belongs strictly to one of the
 * configured LifeSakhi ecosystem origins (prevents open-redirect attacks).
 */
export function isSafeEcosystemRedirect(targetUrl: string): boolean {
  if (!targetUrl) return false;
  if (targetUrl.startsWith("/") && !targetUrl.startsWith("//")) return true;
  try {
    const parsed = new URL(targetUrl);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return false;
    const allowedOrigins = [
      ECOSYSTEM_APPS.website,
      ECOSYSTEM_APPS.customer,
      ECOSYSTEM_APPS.saha,
      ECOSYSTEM_APPS.partner,
      ECOSYSTEM_APPS.admin,
    ]
      .filter((u): u is string => Boolean(u))
      .map((u) => new URL(u).origin);
    return allowedOrigins.includes(parsed.origin);
  } catch {
    return false;
  }
}

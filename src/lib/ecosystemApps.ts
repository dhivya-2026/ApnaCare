/**
 * Standalone LifeSakhi Ecosystem Application URLs.
 * Configured via environment variables with deployed Vercel defaults.
 */

export const ECOSYSTEM_APPS = {
  website: import.meta.env.VITE_WEBSITE_URL || "https://apna-care.vercel.app",
  customer: import.meta.env.VITE_CUSTOMER_APP_URL || "https://lifesakhi-customer.vercel.app",
  saha: import.meta.env.VITE_SAHA_APP_URL || "https://lifesakhi-saha.vercel.app",
  admin: import.meta.env.VITE_ADMIN_APP_URL || "https://lifesakhi-admin.vercel.app",
  partner: import.meta.env.VITE_PARTNER_APP_URL || "https://lifesakhi-partner.vercel.app",
} as const;

function joinAppUrl(base: string, path = "/"): string {
  const cleanBase = base.replace(/\/+$/, "");
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return `${cleanBase}${cleanPath}`;
}

export function getCustomerAppUrl(path = "/login"): string {
  return joinAppUrl(ECOSYSTEM_APPS.customer, path);
}

export function getSahaAppUrl(path = "/login"): string {
  return joinAppUrl(ECOSYSTEM_APPS.saha, path);
}

export function getAdminAppUrl(path = "/login"): string {
  return joinAppUrl(ECOSYSTEM_APPS.admin, path);
}

export function getPartnerAppUrl(path = "/login"): string {
  return joinAppUrl(ECOSYSTEM_APPS.partner, path);
}

export function getCustomerBookingHandoffUrl(serviceSlug?: string, city?: string): string {
  const params = new URLSearchParams();
  if (serviceSlug) params.set("service", serviceSlug);
  if (city) params.set("city", city);
  const query = params.toString();
  const nextPath = query ? `/booking?${query}` : "/booking";
  return getCustomerAppUrl(`/login?next=${encodeURIComponent(nextPath)}`);
}

import type { UserRole } from "../session/types";

export type CanonicalRole =
  | "customer"
  | "saha_attendant"
  | "operations_admin"
  | "super_admin"
  | "partner_admin"
  | "partner_member"
  | "finance_admin"
  | "support_agent";

export type Permission =
  | "bookings:create"
  | "bookings:read_own"
  | "bookings:read_assigned"
  | "bookings:read_all"
  | "bookings:manage"
  | "family:manage_own"
  | "saha:manage_own"
  | "saha:manage_all"
  | "attendance:record"
  | "payments:initiate"
  | "payments:reconcile"
  | "invoices:read_own"
  | "invoices:manage"
  | "partner:manage_org"
  | "partner:referrals"
  | "partner:admin_approve"
  | "support:manage"
  | "system:admin";

const ROLE_PERMISSION_MAP: Record<CanonicalRole, Permission[]> = {
  customer: [
    "bookings:create",
    "bookings:read_own",
    "family:manage_own",
    "payments:initiate",
    "invoices:read_own",
  ],
  saha_attendant: [
    "bookings:read_assigned",
    "saha:manage_own",
    "attendance:record",
  ],
  partner_admin: [
    "partner:manage_org",
    "partner:referrals",
  ],
  partner_member: [
    "partner:referrals",
  ],
  finance_admin: [
    "bookings:read_all",
    "payments:reconcile",
    "invoices:read_own",
    "invoices:manage",
  ],
  support_agent: [
    "bookings:read_all",
    "support:manage",
  ],
  operations_admin: [
    "bookings:read_all",
    "bookings:manage",
    "saha:manage_all",
    "partner:admin_approve",
    "support:manage",
  ],
  super_admin: [
    "bookings:create",
    "bookings:read_own",
    "bookings:read_assigned",
    "bookings:read_all",
    "bookings:manage",
    "family:manage_own",
    "saha:manage_own",
    "saha:manage_all",
    "attendance:record",
    "payments:initiate",
    "payments:reconcile",
    "invoices:read_own",
    "invoices:manage",
    "partner:manage_org",
    "partner:referrals",
    "partner:admin_approve",
    "support:manage",
    "system:admin",
  ],
};

export function normalizeRole(role?: string | null): CanonicalRole {
  switch ((role || "").toLowerCase()) {
    case "user":
    case "customer":
      return "customer";
    case "attendant":
    case "saha":
    case "saha_attendant":
      return "saha_attendant";
    case "partner_admin":
      return "partner_admin";
    case "partner":
    case "partner_member":
      return "partner_member";
    case "finance_admin":
      return "finance_admin";
    case "support_agent":
      return "support_agent";
    case "operations_admin":
      return "operations_admin";
    case "admin":
    case "super_admin":
      return "super_admin";
    default:
      return "customer";
  }
}

export function hasPermission(role: UserRole | string | undefined, permission: Permission): boolean {
  const canonical = normalizeRole(role);
  return ROLE_PERMISSION_MAP[canonical]?.includes(permission) ?? false;
}

export function getDashboardPathForRole(role: UserRole | string | undefined): string {
  const canonical = normalizeRole(role);
  switch (canonical) {
    case "super_admin":
    case "operations_admin":
    case "finance_admin":
    case "support_agent":
      return "/dashboard/admin";
    case "saha_attendant":
      return "/dashboard/attendant";
    case "partner_admin":
    case "partner_member":
      return "/dashboard/partner";
    case "customer":
    default:
      return "/dashboard/user";
  }
}

export function isAdminRole(role?: string | null): boolean {
  const c = normalizeRole(role);
  return c === "super_admin" || c === "operations_admin" || c === "finance_admin" || c === "support_agent";
}

export function isPartnerRole(role?: string | null): boolean {
  const c = normalizeRole(role);
  return c === "partner_admin" || c === "partner_member";
}

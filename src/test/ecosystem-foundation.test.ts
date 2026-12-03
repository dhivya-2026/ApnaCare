import { describe, it, expect } from "vitest";
import { normalizeRole, hasPermission, getDashboardPathForRole } from "../server/auth/rbac";
import { handlePartnerAction } from "../server/auth/routes/partner-dispatcher";
import { handlePaymentAction } from "../server/auth/routes/payment-dispatcher";
import { initiateBookingPayment, verifyAndCapturePayment } from "../server/services/payments-dal";
import { getEcosystemIntegrationStatuses } from "../server/integrations";
import {
  isLocationQuestion,
  buildOsmEmbedUrl,
  buildGoogleMapsPinUrl,
  getDefaultCityCoords,
} from "../lib/location";
import {
  getCustomerAppUrl,
  getSahaAppUrl,
  getAdminAppUrl,
  getPartnerAppUrl,
  getCustomerBookingHandoffUrl,
} from "../lib/ecosystemApps";

describe("LifeSakhi Ecosystem — RBAC & 8-Role Authorization", () => {
  it("normalizes legacy and canonical roles accurately", () => {
    expect(normalizeRole("user")).toBe("customer");
    expect(normalizeRole("saha")).toBe("saha_attendant");
    expect(normalizeRole("attendant")).toBe("saha_attendant");
    expect(normalizeRole("admin")).toBe("super_admin");
    expect(normalizeRole("partner_admin")).toBe("partner_admin");
    expect(normalizeRole("finance_admin")).toBe("finance_admin");
  });

  it("enforces strict permission boundaries across roles", () => {
    expect(hasPermission("customer", "bookings:create")).toBe(true);
    expect(hasPermission("customer", "bookings:read_all")).toBe(false);
    expect(hasPermission("customer", "partner:referrals")).toBe(false);

    expect(hasPermission("saha_attendant", "attendance:record")).toBe(true);
    expect(hasPermission("saha_attendant", "payments:reconcile")).toBe(false);

    expect(hasPermission("finance_admin", "payments:reconcile")).toBe(true);
    expect(hasPermission("finance_admin", "system:admin")).toBe(false);

    expect(hasPermission("partner_member", "partner:referrals")).toBe(true);
    expect(hasPermission("partner_member", "partner:admin_approve")).toBe(false);

    expect(hasPermission("super_admin", "system:admin")).toBe(true);
  });

  it("maps roles to their dedicated application dashboards", () => {
    expect(getDashboardPathForRole("customer")).toBe("/dashboard/user");
    expect(getDashboardPathForRole("saha_attendant")).toBe("/dashboard/attendant");
    expect(getDashboardPathForRole("partner_admin")).toBe("/dashboard/partner");
    expect(getDashboardPathForRole("operations_admin")).toBe("/dashboard/admin");
  });
});

describe("LifeSakhi Ecosystem — Partner Portal & Organisation Isolation", () => {
  it("registers a partner organisation, creates isolated referrals, and blocks cross-org access", async () => {
    const regReqA = new Request("http://localhost/api/partner/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orgName: "Asha Women Trust",
        category: "ngo",
        contactName: "Radha Nair",
        email: `asha.${Date.now()}@org.in`,
        phone: "+91 98450 00001",
        city: "Bengaluru",
        password: "PartnerStrong@2026!",
      }),
    });
    const regResA = await handlePartnerAction(regReqA, "register");
    expect(regResA.status).toBe(201);
    const cookieA = regResA.headers.get("set-cookie")?.split(";")[0] || "";
    expect(cookieA).toContain("apnacare_session=");

    const refReqA = new Request("http://localhost/api/partner/create-referral", {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: cookieA },
      body: JSON.stringify({
        referralType: "saha_candidate",
        candidateName: "Geetha Kumari",
        candidatePhone: "+91 99000 11111",
        city: "Bengaluru",
      }),
    });
    const refResA = await handlePartnerAction(refReqA, "create-referral");
    expect(refResA.status).toBe(201);

    // Register Partner B and verify Partner B sees 0 referrals from Partner A
    const regReqB = new Request("http://localhost/api/partner/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orgName: "Kaveri Hospital",
        category: "hospital",
        contactName: "Dr. Suresh",
        email: `kaveri.${Date.now()}@hosp.in`,
        phone: "+91 98450 00002",
        city: "Chennai",
        password: "PartnerStrong@2026!",
      }),
    });
    const regResB = await handlePartnerAction(regReqB, "register");
    expect(regResB.status).toBe(201);
    const cookieB = regResB.headers.get("set-cookie")?.split(";")[0] || "";

    const dashResB = await handlePartnerAction(
      new Request("http://localhost/api/partner/dashboard", { headers: { cookie: cookieB } }),
      "dashboard"
    );
    expect(dashResB.status).toBe(200);
    const dashJsonB = await dashResB.json();
    expect(dashJsonB.referrals.length).toBe(0);

    // Partner cannot access Admin partner list
    const adminListRes = await handlePartnerAction(
      new Request("http://localhost/api/partner/admin-list", { headers: { cookie: cookieA } }),
      "admin-list"
    );
    expect(adminListRes.status).toBe(403);
  });
});

describe("LifeSakhi Ecosystem — Payment Idempotency & Signature Security", () => {
  it("prevents duplicate payment orders via idempotency keys and rejects forged signatures", async () => {
    const idemKey = `idem_${Date.now()}`;
    const first = await initiateBookingPayment({
      bookingId: "BK-TEST-901",
      customerId: "USR-TEST-1",
      amountInr: 2499,
      idempotencyKey: idemKey,
    });
    const second = await initiateBookingPayment({
      bookingId: "BK-TEST-901",
      customerId: "USR-TEST-1",
      amountInr: 2499,
      idempotencyKey: idemKey,
    });

    expect(first.payment.payment_ref).toBe(second.payment.payment_ref);

    const forged = await verifyAndCapturePayment({
      paymentRef: first.payment.payment_ref,
      orderId: first.payment.provider_order_id,
      paymentId: "pay_forged_123",
      signature: "deadbeef",
    });
    expect(forged.verified).toBe(false);

    const badWebhook = await handlePaymentAction(
      new Request("http://localhost/api/payments/webhook", {
        method: "POST",
        headers: { "x-razorpay-signature": "invalid" },
        body: JSON.stringify({ event: "payment.captured" }),
      }),
      "webhook"
    );
    expect(badWebhook.status).toBe(401);
  });

  it("reports external integration sandbox/live statuses cleanly", () => {
    const statuses = getEcosystemIntegrationStatuses();
    expect(statuses.length).toBe(7);
    expect(statuses.map((s) => s.provider)).toContain("razorpay");
    expect(statuses.map((s) => s.provider)).toContain("whatsapp");
    expect(statuses.map((s) => s.provider)).toContain("google_maps");
  });

  it("identifies booking location fields and generates valid map URLs", () => {
    expect(isLocationQuestion({ id: "pickup_address", type: "text", label: "Exact pickup address / meeting point" })).toBe(true);
    expect(isLocationQuestion({ id: "destination_address", type: "text", label: "Exact destination address" })).toBe(true);
    expect(isLocationQuestion({ id: "patient_age", type: "number", label: "Age" })).toBe(false);

    const blr = getDefaultCityCoords("Bengaluru");
    expect(buildOsmEmbedUrl(blr.lat, blr.lng)).toContain("openstreetmap.org/export/embed.html");
    expect(buildGoogleMapsPinUrl(blr.lat, blr.lng)).toContain("google.com/maps/search/?api=1&query=");
  });

  it("builds standalone Vercel app URLs and preserves booking context on customer handoff", () => {
    expect(getCustomerAppUrl("/login")).toBe("https://lifesakhi-customer.vercel.app/login");
    expect(getSahaAppUrl("/login")).toBe("https://lifesakhi-saha.vercel.app/login");
    expect(getAdminAppUrl("/login")).toBe("https://lifesakhi-admin.vercel.app/login");
    expect(getPartnerAppUrl("/login")).toBe("https://lifesakhi-partner.vercel.app/login");
    expect(getCustomerBookingHandoffUrl("elderly-care", "Bengaluru")).toBe(
      "https://lifesakhi-customer.vercel.app/login?next=%2Fbooking%3Fservice%3Delderly-care%26city%3DBengaluru"
    );
  });
});

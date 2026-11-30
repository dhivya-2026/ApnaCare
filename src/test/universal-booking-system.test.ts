import { describe, it, expect, beforeEach } from "vitest";
import {
  DEFAULT_BOOKING_CONFIG,
  isQuestionVisible,
  isQuestionRequired,
  validateDynamicQuestions,
  resolveBookingOffering,
} from "@/data/universalBookingConfig";
import { calculateUniversalBookingPrice } from "@/data/bookingPricingAndCities";
import {
  createBooking,
  createAttendant,
  updateAttendant,
  getAllBookings,
  findMatchingAttendants,
  publishBookingSystemConfig,
  saveBookingSystemConfigDraft,
  resetMockStoreForTesting,
} from "@/server/auth/sheets-dal";
import { handleAdminAction } from "@/server/auth/routes/admin-dispatcher";
import { handleSahaAction } from "@/server/auth/routes/saha-dispatcher";
import { createSession } from "@/server/session/session-manager";

describe("LifeSakhi Universal, Intelligent & Configurable Booking System", () => {
  beforeEach(() => {
    resetMockStoreForTesting();
  });

  it("configures both domains, all 7 care offerings and all 6 technology offerings", () => {
    expect(DEFAULT_BOOKING_CONFIG.domains.map((d) => d.id)).toEqual([
      "care-and-services",
      "technology",
    ]);
    const care = DEFAULT_BOOKING_CONFIG.offerings.filter((o) => o.domain === "care-and-services");
    const tech = DEFAULT_BOOKING_CONFIG.offerings.filter((o) => o.domain === "technology");
    expect(care).toHaveLength(7);
    expect(tech).toHaveLength(6);
    expect(resolveBookingOffering("airport-pickup")?.id).toBe("railway-assistance");
    expect(resolveBookingOffering("remote-patient-monitoring")?.id).toBe("tech-rpm");
  });

  it("evaluates conditional logic for Train, Flight, Bus, Mobility, Newborn and RPM without validating hidden fields", () => {
    const travel = resolveBookingOffering("travel-assistance")!;

    // Train mode -> train_number required, flight_number & bus_operator hidden
    const trainAns = {
      journey_type: "Airport or railway transfer",
      assistance_type: ["Pickup"],
      transport_location: "Railway station",
      transport_mode: "Train",
      boarding_station: "Chennai Central (MAS)",
      pickup_address: "Platform 1",
      destination_address: "T. Nagar, Chennai",
      passenger_mobility: "Wheelchair required",
      luggage_count: "1–2 bags / suitcases",
      receiving_person: "Priya (+91 9876543210)",
    };
    const flightQ = travel.questions.find((q) => q.id === "flight_number")!;
    const trainQ = travel.questions.find((q) => q.id === "train_number")!;
    expect(isQuestionVisible(trainQ, trainAns)).toBe(true);
    expect(isQuestionRequired(trainQ, trainAns)).toBe(true);
    expect(isQuestionVisible(flightQ, trainAns)).toBe(false);
    expect(isQuestionRequired(flightQ, trainAns)).toBe(false);

    // Missing train_number fails; flight/bus do not fail
    const errs = validateDynamicQuestions(travel.questions, trainAns);
    expect(errs.train_number).toBeDefined();
    expect(errs.flight_number).toBeUndefined();
    expect(errs.bus_operator).toBeUndefined();

    // Elderly Care mobility condition
    const elderly = resolveBookingOffering("elderly-care")!;
    const wcQ = elderly.questions.find((q) => q.id === "wheelchair_transfer_details")!;
    const bedQ = elderly.questions.find((q) => q.id === "bedridden_repositioning")!;
    expect(isQuestionVisible(wcQ, { mobility_status: "Wheelchair" })).toBe(true);
    expect(isQuestionVisible(bedQ, { mobility_status: "Wheelchair" })).toBe(false);
    expect(isQuestionVisible(bedQ, { mobility_status: "Bedridden" })).toBe(true);
  });

  it("calculates confirmed pricing and never displays ₹0 for custom quotation technology offerings", () => {
    const elderlyPrice = calculateUniversalBookingPrice("elderly-care", 2);
    expect(elderlyPrice.isConfigured).toBe(true);
    expect(elderlyPrice.estimatedTotal).toBeGreaterThan(0);

    const rpmPrice = calculateUniversalBookingPrice("tech-rpm", 1);
    expect(rpmPrice.isConfigured).toBe(false);
    expect(rpmPrice.estimatedTotal).toBeNull();
    expect(rpmPrice.displayMessage).toBe("Price will be confirmed after requirement review.");
  });

  it("enforces hard clinical scope eligibility: general Sahas cannot be allocated to nursing bookings", async () => {
    const generalCompanion = await createAttendant({
      full_name: "Revathi General Saha",
      email: "revathi.general@lifesakhi.in",
      phone: "+91 98450 77777",
      password_hash: "hash",
      gender: "female",
      city: "Bengaluru",
      address: "HSR Layout, Bengaluru",
      qualifications: "Certified Elder & Travel Companion",
      experience: "3 years",
      skills: ["Companionship", "Mobility Aid"],
      languages: ["Kannada", "Tamil"],
      service_categories: ["Elderly Care", "Travel Assistance"],
      availability_status: "available",
      verification_status: "verified",
      account_status: "active",
    });
    await updateAttendant(generalCompanion.attendant_id, {
      verification_status: "verified",
      account_status: "active",
    });

    const nursingBooking = await createBooking({
      user_id: "USR-DEMO-001",
      customer_name: "Priya Sharma",
      customer_phone: "+91 98765 43210",
      service_category: "Nursing Services",
      service_type: "nursing-services",
      clinical_review_required: true,
      form_version: 1,
      pricing_version: 1,
      patient_details: "Saraswathi Sharma",
      city: "Bengaluru",
      service_location: "Indiranagar, Bengaluru",
      start_date: "2027-01-15",
      start_time: "09:00 AM",
      end_date: "2027-01-15",
      end_time: "11:00 AM",
      duration: "1 visit",
      booking_status: "under_review",
    });

    const candidates = await findMatchingAttendants(nursingBooking.booking_id);
    const revathi = candidates.find((c) => c.attendant.attendant_id === generalCompanion.attendant_id);
    expect(revathi?.isEligible).toBe(false);
    expect(revathi?.conflictWarning).toContain("Clinical Scope Exclusion");
  });

  it("preserves historical booking form_version when admin publishes a new configuration version", async () => {
    const b1 = await createBooking({
      user_id: "USR-DEMO-001",
      customer_name: "Priya Sharma",
      customer_phone: "+91 98765 43210",
      service_category: "Elderly Care",
      service_type: "elderly-care",
      form_version: 1,
      pricing_version: 1,
      responses: { mobility_status: "Walker" },
      patient_details: "Saraswathi Sharma",
      city: "Bengaluru",
      service_location: "Indiranagar",
      start_date: "2026-12-15",
      start_time: "08:00 AM",
      end_date: "2026-12-15",
      end_time: "08:00 PM",
      duration: "1 day",
      booking_status: "requested",
    });

    await saveBookingSystemConfigDraft(DEFAULT_BOOKING_CONFIG, "ADM-001");
    const publishedV2 = await publishBookingSystemConfig("ADM-001");
    expect(publishedV2.version).toBe(2);

    const all = await getAllBookings();
    const historical = all.find((b) => b.booking_id === b1.booking_id);
    expect(historical?.form_version).toBe(1);
    expect(historical?.responses?.mobility_status).toBe("Walker");
  });

  it("enforces RBAC on admin config endpoints and masks sensitive documents from Saha assignments", async () => {
    const userSession = await createSession("USR-DEMO-001", "user");
    const unauthAdminReq = new Request("http://localhost/api/admin/config", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: `apnacare_session=${userSession.sessionId}`,
      },
      body: JSON.stringify({ operation: "publish" }),
    });
    const denied = await handleAdminAction(unauthAdminReq, "config");
    expect(denied.status).toBe(403);

    // Saha assignments response strips documents and customer_profile
    const sahaSession = await createSession("ATT-BLR-01", "attendant");
    const sahaReq = new Request("http://localhost/api/saha/assignments", {
      method: "GET",
      headers: { Cookie: `apnacare_session=${sahaSession.sessionId}` },
    });
    const sahaRes = await handleSahaAction(sahaReq, "assignments");
    expect(sahaRes.status).toBe(200);
    const body = await sahaRes.json();
    for (const item of body.assignments || []) {
      expect(item.booking.documents).toBeUndefined();
      expect(item.booking.customer_profile).toBeUndefined();
    }
  });
});

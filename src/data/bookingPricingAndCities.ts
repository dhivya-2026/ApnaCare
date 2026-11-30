/**
 * Centralised Pricing & City Availability Engine — LifeSakhi
 * ──────────────────────────────────────────────────────────
 * - Reads verified starting rates from canonicalPricing.ts / site.ts
 * - Never fabricates ₹0 for unconfigured / quotation services
 * - Supports admin-configurable pricing rules & city availability overrides
 * - Preserves `pricingVersion` on every booking
 */

import { CANONICAL_SERVICE_PRICING } from "@/data/canonicalPricing";
import { checkCityServiceAvailability, CANONICAL_CITY_CLUSTERS } from "@/data/cityAvailability";

export type PricingUnit =
  | "per_hour"
  | "per_shift"
  | "per_day"
  | "per_visit"
  | "per_trip"
  | "per_km"
  | "per_device"
  | "per_user"
  | "custom_quotation";

export interface PricingRuleConfig {
  offeringId: string;
  offeringName: string;
  unit: PricingUnit;
  unitLabel: string;
  baseRate: number | null; // null => "Price will be confirmed after requirement review."
  additionalCharge: number;
  travelCharge: number;
  gstRate: number; // e.g. 0.18
  isConfirmed: boolean;
  note?: string;
}

export interface CalculatedBookingPrice {
  version: number;
  isConfigured: boolean;
  isConfirmed: boolean;
  basePrice: number | null;
  additionalCharges: number;
  travelCharges: number;
  discount: number;
  gst: number | null;
  estimatedTotal: number | null;
  unitLabel: string;
  displayMessage: string;
}

export interface CityAvailabilityConfig {
  citySlug: string;
  cityName: string;
  state: string;
  active: boolean;
  serviceAreas: string[];
  operationalOfferings: string[];
  reviewRequiredOfferings: string[];
}

export const DEFAULT_PRICING_VERSION = 1;

export const DEFAULT_PRICING_RULES: PricingRuleConfig[] = [
  {
    offeringId: "elderly-care",
    offeringName: "Elderly Care",
    unit: "per_day",
    unitLabel: "day",
    baseRate: CANONICAL_SERVICE_PRICING["elderly-care"]?.startingPrice ?? 1299,
    additionalCharge: 0,
    travelCharge: 0,
    gstRate: 0.18,
    isConfirmed: true,
  },
  {
    offeringId: "hospital-attendants",
    offeringName: "Hospital Assistance",
    unit: "per_shift",
    unitLabel: "shift / day",
    baseRate: CANONICAL_SERVICE_PRICING["hospital-attendants"]?.startingPrice ?? 1499,
    additionalCharge: 0,
    travelCharge: 0,
    gstRate: 0.18,
    isConfirmed: true,
  },
  {
    offeringId: "nursing-services",
    offeringName: "Nursing Services",
    unit: "per_visit",
    unitLabel: "visit / day",
    baseRate: CANONICAL_SERVICE_PRICING["nursing-services"]?.startingPrice ?? 1999,
    additionalCharge: 0,
    travelCharge: 0,
    gstRate: 0.18,
    isConfirmed: false,
    note: "Indicative starting rate; confirmed after clinical prescription review.",
  },
  {
    offeringId: "post-natal-care",
    offeringName: "Postnatal & Newborn Care",
    unit: "per_day",
    unitLabel: "day",
    baseRate: CANONICAL_SERVICE_PRICING["post-natal-care"]?.startingPrice ?? 1499,
    additionalCharge: 0,
    travelCharge: 0,
    gstRate: 0.18,
    isConfirmed: true,
  },
  {
    offeringId: "travel-assistance",
    offeringName: "Travel & Mobility Assistance",
    unit: "per_trip",
    unitLabel: "trip / day",
    baseRate: CANONICAL_SERVICE_PRICING["travel-assistance"]?.startingPrice ?? 1599,
    additionalCharge: 0,
    travelCharge: 0,
    gstRate: 0.18,
    isConfirmed: false,
    note: "Indicative companion rate; transport fares and outstation logistics confirmed on review.",
  },
  {
    offeringId: "pickup",
    offeringName: "Pickup & Drop Assistance",
    unit: "per_trip",
    unitLabel: "trip",
    baseRate: 899,
    additionalCharge: 0,
    travelCharge: 0,
    gstRate: 0.18,
    isConfirmed: false,
    note: "Indicative companion rate; multi-stop or vehicle charges confirmed on review.",
  },
  {
    offeringId: "railway-assistance",
    offeringName: "Railway & Airport Assistance",
    unit: "per_trip",
    unitLabel: "trip",
    baseRate: CANONICAL_SERVICE_PRICING["railway-assistance"]?.startingPrice ?? 899,
    additionalCharge: 0,
    travelCharge: 0,
    gstRate: 0.18,
    isConfirmed: true,
  },
  // Technology offerings use quotation / review pricing (never fake ₹0)
  {
    offeringId: "tech-digital-platforms",
    offeringName: "Digital Platforms",
    unit: "custom_quotation",
    unitLabel: "deployment",
    baseRate: null,
    additionalCharge: 0,
    travelCharge: 0,
    gstRate: 0.18,
    isConfirmed: false,
  },
  {
    offeringId: "tech-rpm",
    offeringName: "Remote Patient Monitoring (RPM)",
    unit: "custom_quotation",
    unitLabel: "setup",
    baseRate: null,
    additionalCharge: 0,
    travelCharge: 0,
    gstRate: 0.18,
    isConfirmed: false,
  },
  {
    offeringId: "tech-wearables",
    offeringName: "Wearable Health Technology",
    unit: "per_device",
    unitLabel: "device",
    baseRate: null,
    additionalCharge: 0,
    travelCharge: 0,
    gstRate: 0.18,
    isConfirmed: false,
  },
  {
    offeringId: "tech-smart-sensors",
    offeringName: "Smart-Home Ambient Sensors",
    unit: "custom_quotation",
    unitLabel: "pilot",
    baseRate: null,
    additionalCharge: 0,
    travelCharge: 0,
    gstRate: 0.18,
    isConfirmed: false,
  },
  {
    offeringId: "tech-fall-detection",
    offeringName: "Fall Detection & Prevention",
    unit: "custom_quotation",
    unitLabel: "consultation",
    baseRate: null,
    additionalCharge: 0,
    travelCharge: 0,
    gstRate: 0.18,
    isConfirmed: false,
  },
  {
    offeringId: "tech-ai-analytics",
    offeringName: "AI & Predictive Health Analytics",
    unit: "custom_quotation",
    unitLabel: "evaluation",
    baseRate: null,
    additionalCharge: 0,
    travelCharge: 0,
    gstRate: 0.18,
    isConfirmed: false,
  },
];

export function calculateUniversalBookingPrice(
  offeringId: string,
  units: number,
  discountRate = 0,
  rules: PricingRuleConfig[] = DEFAULT_PRICING_RULES,
  pricingVersion = DEFAULT_PRICING_VERSION
): CalculatedBookingPrice {
  const rule = rules.find((r) => r.offeringId === offeringId);
  if (!rule || rule.baseRate === null || rule.baseRate <= 0 || rule.unit === "custom_quotation") {
    return {
      version: pricingVersion,
      isConfigured: false,
      isConfirmed: false,
      basePrice: null,
      additionalCharges: 0,
      travelCharges: 0,
      discount: 0,
      gst: null,
      estimatedTotal: null,
      unitLabel: rule?.unitLabel || "requirement",
      displayMessage: "Price will be confirmed after requirement review.",
    };
  }

  const safeUnits = Math.max(1, Math.floor(units || 1));
  const basePrice = Math.round(rule.baseRate * safeUnits);
  const additionalCharges = Math.round(rule.additionalCharge || 0);
  const travelCharges = Math.round(rule.travelCharge || 0);
  const subtotal = basePrice + additionalCharges + travelCharges;
  const clampedDiscount = Math.max(0, Math.min(1, discountRate));
  const discount = Math.round(subtotal * clampedDiscount);
  const taxable = Math.max(0, subtotal - discount);
  const gst = Math.round(taxable * rule.gstRate);
  const estimatedTotal = taxable + gst;

  return {
    version: pricingVersion,
    isConfigured: true,
    isConfirmed: rule.isConfirmed,
    basePrice,
    additionalCharges,
    travelCharges,
    discount,
    gst,
    estimatedTotal,
    unitLabel: rule.unitLabel,
    displayMessage: rule.isConfirmed
      ? "Confirmed rate including 18% statutory GST."
      : rule.note || "Indicative estimate; confirmed after coordinator review.",
  };
}

export const DEFAULT_CITY_CONFIGS: CityAvailabilityConfig[] = CANONICAL_CITY_CLUSTERS.map((c) => ({
  citySlug: c.slug,
  cityName: c.name,
  state: c.state,
  active: c.tier === "ACTIVE_METRO",
  serviceAreas: c.coverageZones.map((z) => z.name),
  operationalOfferings: c.operationalServices,
  reviewRequiredOfferings: c.assessmentRequiredServices,
}));

export function checkConfigurableCityAvailability(
  cityNameOrSlug: string,
  offeringSlug: string,
  cityConfigs?: CityAvailabilityConfig[]
) {
  if (cityConfigs && cityConfigs.length > 0) {
    const found = cityConfigs.find(
      (c) =>
        c.citySlug.toLowerCase() === cityNameOrSlug.toLowerCase() ||
        c.cityName.toLowerCase() === cityNameOrSlug.toLowerCase()
    );
    if (found) {
      if (!found.active) {
        return {
          cityName: found.cityName,
          available: false,
          requiresReview: true,
          message: `Direct booking is not yet active in ${found.cityName}. Submit an availability review or callback request.`,
          serviceAreas: found.serviceAreas,
        };
      }
      if (found.operationalOfferings.includes(offeringSlug)) {
        return {
          cityName: found.cityName,
          available: true,
          requiresReview: false,
          message: `Operational in ${found.cityName} across ${found.serviceAreas.length} service areas.`,
          serviceAreas: found.serviceAreas,
        };
      }
      if (found.reviewRequiredOfferings.includes(offeringSlug)) {
        return {
          cityName: found.cityName,
          available: true,
          requiresReview: true,
          message: `Available in ${found.cityName} following coordinator availability review.`,
          serviceAreas: found.serviceAreas,
        };
      }
    }
  }
  const fallback = checkCityServiceAvailability(cityNameOrSlug.toLowerCase(), offeringSlug);
  return {
    cityName: fallback.cityName,
    available: fallback.canBookDirectly || fallback.requiresAssessment,
    requiresReview: !fallback.canBookDirectly,
    message: fallback.message,
    serviceAreas: [] as string[],
  };
}

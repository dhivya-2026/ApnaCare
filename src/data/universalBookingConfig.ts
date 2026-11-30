/**
 * LifeSakhi — Universal, Intelligent & Configurable Booking Schema Engine
 * ────────────────────────────────────────────────────────────────────────
 * Data-driven configuration for:
 *  - 2 Primary Service Domains (Care & Services | Technology for Assisted Living)
 *  - 7 Core Care & Services offerings + 6 Technology offerings
 *  - Dynamic Question Engine with conditional `showWhen` / `requiredWhen` rules
 *  - Configuration Versioning (`formVersion`) so historical bookings retain their schema
 *
 * Admins can edit offerings, questions, conditions, and publish new versions at runtime
 * via the Super Admin Configuration Builder without modifying source code.
 */

export type BookingDomainId = "care-and-services" | "technology";

export type QuestionType =
  | "single-select"
  | "multi-select"
  | "select"
  | "text"
  | "number"
  | "tel"
  | "date"
  | "time"
  | "textarea"
  | "yes-no"
  | "document-upload";

export type ConditionOperator = "equals" | "not_equals" | "in" | "includes";

export interface QuestionCondition {
  field: string;
  operator: ConditionOperator;
  value: string | string[];
}

export interface DynamicQuestion {
  id: string;
  label: string;
  type: QuestionType;
  required?: boolean;
  placeholder?: string;
  helpText?: string;
  options?: string[];
  optionsByCity?: Record<string, string[]>;
  /** Question is shown only if ALL conditions match (when provided). */
  showWhen?: QuestionCondition[];
  /** Question becomes mandatory only if ALL conditions match (when provided). */
  requiredWhen?: QuestionCondition[];
  /** Optional section grouping label */
  section?: string;
  active?: boolean;
}

export type OfferingOperationalStatus =
  | "Operational"
  | "Coordinator Review Required"
  | "Available Through Partners"
  | "Under Evaluation"
  | "Future Opportunity";

export interface BookingOfferingConfig {
  id: string;
  slug: string;
  domain: BookingDomainId;
  name: string;
  shortDesc: string;
  status: OfferingOperationalStatus;
  active: boolean;
  displayOrder: number;
  iconName:
    | "Heart"
    | "Building2"
    | "Stethoscope"
    | "Baby"
    | "Plane"
    | "MapPin"
    | "Train"
    | "Layers"
    | "Activity"
    | "ShieldCheck"
    | "Home"
    | "AlertCircle"
    | "Sparkles";
  /** Whether this offering requires clinical qualification & coordinator review */
  requiresClinicalReview?: boolean;
  /** Required professional type for matching */
  requiredProfessionalType?: "saha_companion" | "registered_nurse" | "travel_companion" | "tech_coordinator";
  /** For technology enquiries, distinguishes operational vs consultation vs pilot */
  requestModes?: string[];
  questions: DynamicQuestion[];
}

export interface BookingConfigBundle {
  version: number;
  publishedAt: string;
  domains: {
    id: BookingDomainId;
    title: string;
    description: string;
  }[];
  offerings: BookingOfferingConfig[];
}

/* ─── Shared Option Lists ──────────────────────────────────────────────────── */

const AIRPORTS_BY_CITY: Record<string, string[]> = {
  Bengaluru: ["Kempegowda International Airport (BLR)"],
  Chennai: ["Chennai International Airport (MAA)"],
  Hyderabad: ["Rajiv Gandhi International Airport (HYD)"],
  Coimbatore: ["Coimbatore International Airport (CJB)"],
};

const STATIONS_BY_CITY: Record<string, string[]> = {
  Bengaluru: [
    "KSR Bengaluru City Junction (SBC)",
    "Yesvantpur Junction (YPR)",
    "SMVT Bengaluru (Baiyappanahalli)",
    "Bengaluru Cantonment (BNC)",
    "Krishnarajapuram (KJM)",
  ],
  Chennai: ["Chennai Central (MAS)", "Chennai Egmore (MS)", "Tambaram (TBM)", "Perambur (PER)"],
  Hyderabad: ["Secunderabad Junction (SC)", "Hyderabad Deccan / Nampally (HYB)", "Kacheguda (KCG)", "Lingampalli (LPI)"],
  Coimbatore: ["Coimbatore Junction (CBE)", "Coimbatore North (CBF)", "Podanur Junction (PTJ)"],
};

const PASSENGER_MOBILITY_OPTIONS = [
  "Fully independent",
  "Walking support needed",
  "Wheelchair required",
  "Stretcher / Post-surgery transfer",
  "Not sure",
];

/* ─── Default Published Configuration (v1) ─────────────────────────────────── */

export const DEFAULT_BOOKING_CONFIG: BookingConfigBundle = {
  version: 1,
  publishedAt: "2026-11-30T00:00:00.000Z",
  domains: [
    {
      id: "care-and-services",
      title: "Care & Services",
      description: "Human-centred assistance for women, children, families and communities.",
    },
    {
      id: "technology",
      title: "Technology for Assisted Living",
      description: "Technology that makes independent living safer and care more connected.",
    },
  ],
  offerings: [
    // ════════════ DOMAIN A: CARE & SERVICES (7 Offerings) ════════════
    {
      id: "elderly-care",
      slug: "elderly-care",
      domain: "care-and-services",
      name: "Elderly Care",
      shortDesc: "Compassionate companionship, daily living, mobility and routine supervision at home.",
      status: "Operational",
      active: true,
      displayOrder: 1,
      iconName: "Heart",
      requiredProfessionalType: "saha_companion",
      questions: [
        {
          id: "living_situation",
          section: "Living & Mobility",
          label: "Current living situation",
          type: "single-select",
          required: true,
          options: [
            "Living independently",
            "Living with family",
            "Parents living alone in another city",
            "Living with a spouse",
            "Currently recovering after hospitalisation",
            "Other",
          ],
        },
        {
          id: "mobility_status",
          section: "Living & Mobility",
          label: "Mobility level",
          type: "single-select",
          required: true,
          options: [
            "Fully independent",
            "Needs occasional assistance",
            "Walking support",
            "Walking stick",
            "Walker",
            "Wheelchair",
            "Bedridden",
            "Requires two-person transfer assistance",
            "Not sure",
          ],
        },
        {
          id: "wheelchair_transfer_details",
          section: "Living & Mobility",
          label: "Wheelchair & transfer assistance details",
          type: "text",
          required: false,
          placeholder: "e.g. Needs ramp access, assistance from bed to wheelchair",
          showWhen: [{ field: "mobility_status", operator: "in", value: ["Wheelchair", "Requires two-person transfer assistance"] }],
          requiredWhen: [{ field: "mobility_status", operator: "in", value: ["Wheelchair", "Requires two-person transfer assistance"] }],
        },
        {
          id: "bedridden_repositioning",
          section: "Living & Mobility",
          label: "Repositioning, sponge bath & dependency needs",
          type: "textarea",
          required: false,
          placeholder: "Describe turning schedule, air-mattress use, or two-person lifting needs",
          showWhen: [{ field: "mobility_status", operator: "equals", value: "Bedridden" }],
          requiredWhen: [{ field: "mobility_status", operator: "equals", value: "Bedridden" }],
        },
        {
          id: "assistance_required",
          section: "Daily Assistance",
          label: "Assistance required (select all that apply)",
          type: "multi-select",
          required: true,
          options: [
            "Companionship",
            "Bathing and hygiene",
            "Dressing",
            "Toileting assistance",
            "Feeding and meal assistance",
            "Mobility assistance",
            "Medication reminders",
            "Daily routine supervision",
            "Night supervision",
            "Hospital visit accompaniment",
            "Exercise or physiotherapy coordination",
            "Family respite",
            "I am not sure — please help me choose",
          ],
        },
        {
          id: "medical_conditions",
          section: "Care Profile",
          label: "Health & care profile (optional — helps match trained Sahas, never used for diagnosis)",
          type: "multi-select",
          required: false,
          options: [
            "Diabetes",
            "Hypertension",
            "Heart conditions",
            "Arthritis",
            "Dementia",
            "Alzheimer's",
            "Parkinson's",
            "Stroke",
            "Paralysis",
            "Respiratory conditions",
            "Cancer",
            "Recent surgery",
            "None",
            "Not sure",
          ],
        },
        {
          id: "dementia_safety_notes",
          section: "Care Profile",
          label: "Memory, wandering & communication guidance",
          type: "textarea",
          required: false,
          placeholder: "e.g. Sundowning patterns, door-safety needs, calm communication cues",
          showWhen: [{ field: "medical_conditions", operator: "includes", value: ["Dementia", "Alzheimer's"] }],
        },
        {
          id: "shift_configuration",
          section: "Service Configuration",
          label: "Shift & arrangement",
          type: "single-select",
          required: true,
          options: [
            "Day shift (8 hrs)",
            "12-hour shift (Day)",
            "12-hour shift (Night)",
            "24-hour assistance (Live-in)",
            "Full-time arrangement",
            "Temporary assistance",
            "Custom duration",
          ],
        },
        {
          id: "saha_experience_pref",
          section: "Service Configuration",
          label: "Preferred Saha experience",
          type: "select",
          required: false,
          options: ["Any verified Saha", "Senior geriatric care specialist (3+ yrs)", "Dementia / post-stroke experienced"],
        },
      ],
    },
    {
      id: "hospital-attendants",
      slug: "hospital-attendants",
      domain: "care-and-services",
      name: "Hospital Assistance",
      shortDesc: "Non-clinical 24/7 bedside vigil, ward support and discharge accompaniment.",
      status: "Operational",
      active: true,
      displayOrder: 2,
      iconName: "Building2",
      requiredProfessionalType: "saha_companion",
      questions: [
        {
          id: "hospital_support_type",
          section: "Hospital Scope",
          label: "Type of hospital support needed",
          type: "single-select",
          required: true,
          helpText: "General Saha attendants provide non-clinical bedside support only. Clinical procedures require a registered nurse.",
          options: [
            "Non-clinical hospital bedside assistance",
            "Discharge accompaniment",
            "Post-hospital recovery assistance",
            "Nursing / clinical procedures needed (will route to Nursing)",
          ],
        },
        {
          id: "hospital_name",
          section: "Hospital Details",
          label: "Hospital name",
          type: "text",
          required: true,
          placeholder: "e.g. Apollo Hospital / Manipal Hospital",
        },
        {
          id: "hospital_branch_ward",
          section: "Hospital Details",
          label: "Hospital location, branch & ward",
          type: "text",
          required: true,
          placeholder: "e.g. Greams Road, Ortho Ward 3",
        },
        {
          id: "room_bed_details",
          section: "Hospital Details",
          label: "Room or bed number (if available)",
          type: "text",
          required: false,
          placeholder: "e.g. Room 304 / Bed B",
        },
        {
          id: "admission_date",
          section: "Timeline",
          label: "Admission date",
          type: "date",
          required: true,
        },
        {
          id: "expected_discharge_date",
          section: "Timeline",
          label: "Expected discharge date (optional)",
          type: "date",
          required: false,
        },
        {
          id: "patient_condition",
          section: "Patient Needs",
          label: "Current patient condition & bedside needs",
          type: "textarea",
          required: true,
          placeholder: "Describe mobility, feeding support, repositioning, or post-op comfort needs",
        },
        {
          id: "hospital_shift_type",
          section: "Shift",
          label: "Bedside shift needed",
          type: "single-select",
          required: true,
          options: ["Day shift (12 hrs)", "Night shift (12 hrs)", "Continuous 24-hour coverage"],
        },
      ],
    },
    {
      id: "nursing-services",
      slug: "nursing-services",
      domain: "care-and-services",
      name: "Nursing Services",
      shortDesc: "Registered GNM & B.Sc Nursing professionals for doctor-prescribed clinical care.",
      status: "Coordinator Review Required",
      active: true,
      displayOrder: 3,
      iconName: "Stethoscope",
      requiresClinicalReview: true,
      requiredProfessionalType: "registered_nurse",
      questions: [
        {
          id: "nursing_setting",
          section: "Clinical Setting",
          label: "Care setting",
          type: "single-select",
          required: true,
          options: ["Home", "Hospital"],
        },
        {
          id: "nursing_procedures",
          section: "Clinical Procedures",
          label: "Procedures / treatments requested",
          type: "multi-select",
          required: true,
          helpText: "Clinical procedures are strictly performed by licensed nurses—never by general attendants.",
          options: [
            "Wound dressing",
            "Injection administration",
            "Catheter care",
            "Post-operative nursing",
            "Clinical monitoring",
            "Doctor-prescribed procedures",
            "Other clinical services",
          ],
        },
        {
          id: "is_prescribed",
          section: "Prescription & Verification",
          label: "Is this procedure prescribed by a doctor?",
          type: "yes-no",
          required: true,
          helpText: "A valid doctor prescription is mandatory before clinical nursing dispatch.",
          options: ["Yes — prescription available", "No / will obtain before visit"],
        },
        {
          id: "prescription_document",
          section: "Prescription & Verification",
          label: "Upload doctor's prescription or discharge summary (PDF/JPG/PNG, max 5MB)",
          type: "document-upload",
          required: false,
          showWhen: [{ field: "is_prescribed", operator: "equals", value: "Yes — prescription available" }],
        },
        {
          id: "required_qualification",
          section: "Qualification & Schedule",
          label: "Required nursing qualification",
          type: "single-select",
          required: true,
          options: [
            "Registered GNM nurse",
            "Registered B.Sc Nursing professional",
            "Coordinator review required",
          ],
        },
        {
          id: "visit_frequency",
          section: "Qualification & Schedule",
          label: "Required frequency",
          type: "select",
          required: true,
          options: ["Single visit", "Once daily", "Twice daily", "12-hour nursing shift", "24-hour nursing shift"],
        },
        {
          id: "clinical_instructions",
          section: "Clinical Notes",
          label: "Clinical instructions & treating doctor details",
          type: "textarea",
          required: true,
          placeholder: "Mention doctor/hospital name, wound location, medication dosage schedule, or allergies",
        },
      ],
    },
    {
      id: "post-natal-care",
      slug: "post-natal-care",
      domain: "care-and-services",
      name: "Postnatal & Newborn Care",
      shortDesc: "Compassionate maternal recovery, newborn handling, hygiene and night-time rest support.",
      status: "Operational",
      active: true,
      displayOrder: 4,
      iconName: "Baby",
      requiredProfessionalType: "saha_companion",
      questions: [
        {
          id: "care_focus",
          section: "Mother & Baby",
          label: "Who needs support?",
          type: "single-select",
          required: true,
          options: ["Both mother and baby", "Mother recovery", "Newborn care"],
        },
        {
          id: "mother_age",
          section: "Mother & Baby",
          label: "Mother's age",
          type: "number",
          required: false,
          placeholder: "e.g. 29",
        },
        {
          id: "baby_age",
          section: "Mother & Baby",
          label: "Baby's age (weeks / months) or expected status",
          type: "text",
          required: false,
          placeholder: "e.g. 2 weeks old",
          showWhen: [{ field: "care_focus", operator: "in", value: ["Both mother and baby", "Newborn care"] }],
          requiredWhen: [{ field: "care_focus", operator: "in", value: ["Both mother and baby", "Newborn care"] }],
        },
        {
          id: "delivery_type",
          section: "Delivery Context",
          label: "Delivery type",
          type: "single-select",
          required: true,
          options: ["Normal delivery", "C-section", "Expected (not yet delivered)", "Prefer not to specify"],
        },
        {
          id: "delivery_date",
          section: "Delivery Context",
          label: "Actual or expected delivery date",
          type: "date",
          required: true,
        },
        {
          id: "postnatal_requirements",
          section: "Support Scope",
          label: "Support required",
          type: "multi-select",
          required: true,
          options: [
            "Mother's recovery & rest support",
            "Feeding assistance",
            "Baby handling",
            "Bathing and hygiene assistance",
            "Night-time newborn support",
            "Postpartum family support",
          ],
        },
        {
          id: "hours_required",
          section: "Schedule",
          label: "Shift duration",
          type: "single-select",
          required: true,
          options: ["8 hours (Day)", "12 hours (Day)", "12 hours (Night)", "24-hour live-in"],
        },
      ],
    },
    {
      id: "travel-assistance",
      slug: "travel-assistance",
      domain: "care-and-services",
      name: "Travel & Mobility Assistance",
      shortDesc: "Intelligent train, flight, bus & local journey accompaniment with luggage and mobility help.",
      status: "Operational",
      active: true,
      displayOrder: 5,
      iconName: "Plane",
      requiredProfessionalType: "travel_companion",
      questions: [
        {
          id: "journey_type",
          section: "1. Type of Journey",
          label: "Type of journey",
          type: "single-select",
          required: true,
          options: [
            "Short-distance travel",
            "Long-distance travel",
            "Intercity travel",
            "Local appointment or errand",
            "Airport or railway transfer",
            "Travel companion requirement",
          ],
        },
        {
          id: "assistance_type",
          section: "2. Type of Assistance",
          label: "Assistance required (select all that apply)",
          type: "multi-select",
          required: true,
          options: [
            "Pickup",
            "Drop",
            "Pickup and drop",
            "Accompaniment throughout journey",
            "Terminal or platform assistance",
            "Help with boarding and deboarding",
            "Mobility support",
            "Luggage assistance",
          ],
        },
        {
          id: "transport_location",
          section: "3. Transport Location & Mode",
          label: "Primary transport location",
          type: "single-select",
          required: true,
          options: ["Railway station", "Airport", "Bus stand", "Hospital", "Home", "Other location"],
        },
        {
          id: "transport_mode",
          section: "3. Transport Location & Mode",
          label: "Transport mode",
          type: "single-select",
          required: true,
          options: ["Train", "Flight", "Bus", "Car or taxi", "Other"],
        },
        // Conditional TRAIN questions
        {
          id: "train_number",
          section: "Train Journey Details",
          label: "Train number",
          type: "text",
          placeholder: "e.g. 12657",
          showWhen: [{ field: "transport_mode", operator: "equals", value: "Train" }],
          requiredWhen: [{ field: "transport_mode", operator: "equals", value: "Train" }],
        },
        {
          id: "train_name",
          section: "Train Journey Details",
          label: "Train name",
          type: "text",
          placeholder: "e.g. Chennai Mail",
          showWhen: [{ field: "transport_mode", operator: "equals", value: "Train" }],
        },
        {
          id: "train_pnr",
          section: "Train Journey Details",
          label: "PNR (optional)",
          type: "text",
          showWhen: [{ field: "transport_mode", operator: "equals", value: "Train" }],
        },
        {
          id: "boarding_station",
          section: "Train Journey Details",
          label: "Boarding / Arrival station",
          type: "select",
          optionsByCity: STATIONS_BY_CITY,
          showWhen: [{ field: "transport_mode", operator: "equals", value: "Train" }],
          requiredWhen: [{ field: "transport_mode", operator: "equals", value: "Train" }],
        },
        {
          id: "destination_station",
          section: "Train Journey Details",
          label: "Destination station (if intercity)",
          type: "text",
          placeholder: "e.g. KSR Bengaluru",
          showWhen: [{ field: "transport_mode", operator: "equals", value: "Train" }],
        },
        {
          id: "coach_berth",
          section: "Train Journey Details",
          label: "Coach & seat/berth number",
          type: "text",
          placeholder: "e.g. B2 / 34",
          showWhen: [{ field: "transport_mode", operator: "equals", value: "Train" }],
        },
        {
          id: "platform_number",
          section: "Train Journey Details",
          label: "Platform number (if known)",
          type: "text",
          showWhen: [{ field: "transport_mode", operator: "equals", value: "Train" }],
        },
        {
          id: "station_accompaniment_mode",
          section: "Train Journey Details",
          label: "Companion scope",
          type: "single-select",
          options: ["Meet at station & accompany home/drop", "Travel along with the passenger"],
          showWhen: [{ field: "transport_mode", operator: "equals", value: "Train" }],
        },
        // Conditional FLIGHT questions
        {
          id: "airline",
          section: "Flight Journey Details",
          label: "Airline",
          type: "text",
          placeholder: "e.g. IndiGo / Air India",
          showWhen: [{ field: "transport_mode", operator: "equals", value: "Flight" }],
          requiredWhen: [{ field: "transport_mode", operator: "equals", value: "Flight" }],
        },
        {
          id: "flight_number",
          section: "Flight Journey Details",
          label: "Flight number",
          type: "text",
          placeholder: "e.g. 6E 245",
          showWhen: [{ field: "transport_mode", operator: "equals", value: "Flight" }],
          requiredWhen: [{ field: "transport_mode", operator: "equals", value: "Flight" }],
        },
        {
          id: "flight_direction",
          section: "Flight Journey Details",
          label: "Arrival or departure",
          type: "single-select",
          options: ["Arrival (Airport Pickup)", "Departure (Airport Drop)"],
          showWhen: [{ field: "transport_mode", operator: "equals", value: "Flight" }],
          requiredWhen: [{ field: "transport_mode", operator: "equals", value: "Flight" }],
        },
        {
          id: "airport_name",
          section: "Flight Journey Details",
          label: "Airport",
          type: "select",
          optionsByCity: AIRPORTS_BY_CITY,
          showWhen: [{ field: "transport_mode", operator: "equals", value: "Flight" }],
          requiredWhen: [{ field: "transport_mode", operator: "equals", value: "Flight" }],
        },
        {
          id: "airport_terminal",
          section: "Flight Journey Details",
          label: "Terminal",
          type: "text",
          placeholder: "e.g. T1 / T2",
          showWhen: [{ field: "transport_mode", operator: "equals", value: "Flight" }],
        },
        // Conditional BUS questions
        {
          id: "bus_operator",
          section: "Bus Journey Details",
          label: "Bus operator & service number",
          type: "text",
          placeholder: "e.g. KSRTC Airavat / SRS Travels",
          showWhen: [{ field: "transport_mode", operator: "equals", value: "Bus" }],
          requiredWhen: [{ field: "transport_mode", operator: "equals", value: "Bus" }],
        },
        {
          id: "bus_boarding_point",
          section: "Bus Journey Details",
          label: "Bus stand / boarding point",
          type: "text",
          placeholder: "e.g. Kempegowda Bus Station (Majestic)",
          showWhen: [{ field: "transport_mode", operator: "equals", value: "Bus" }],
          requiredWhen: [{ field: "transport_mode", operator: "equals", value: "Bus" }],
        },
        // Conditional CAR/TAXI & Long-distance questions
        {
          id: "pickup_address",
          section: "Pickup, Drop & Meeting Point",
          label: "Exact pickup address / meeting point",
          type: "text",
          required: true,
          placeholder: "e.g. Platform 1 Exit / Arrivals Gate 2 / Home address",
        },
        {
          id: "destination_address",
          section: "Pickup, Drop & Meeting Point",
          label: "Exact destination address",
          type: "text",
          required: true,
          placeholder: "Full drop address & landmark",
        },
        {
          id: "long_distance_duration",
          section: "Long-Distance Details",
          label: "Estimated journey duration",
          type: "text",
          placeholder: "e.g. 6 hours / Overnight",
          showWhen: [{ field: "journey_type", operator: "in", value: ["Long-distance travel", "Intercity travel"] }],
          requiredWhen: [{ field: "journey_type", operator: "in", value: ["Long-distance travel", "Intercity travel"] }],
        },
        // Passenger & Handover
        {
          id: "passenger_mobility",
          section: "Passenger & Handover",
          label: "Passenger mobility status",
          type: "single-select",
          required: true,
          options: PASSENGER_MOBILITY_OPTIONS,
        },
        {
          id: "luggage_count",
          section: "Passenger & Handover",
          label: "Luggage quantity",
          type: "select",
          required: true,
          options: ["No luggage", "1–2 bags / suitcases", "3–4 bags / suitcases", "5+ bags"],
        },
        {
          id: "receiving_person",
          section: "Passenger & Handover",
          label: "Receiving person's name & phone (for handover confirmation)",
          type: "text",
          required: true,
          placeholder: "e.g. Kavitha (Daughter) — +91 98XXX XXXXX",
        },
      ],
    },
    {
      id: "pickup",
      slug: "pickup",
      domain: "care-and-services",
      name: "Pickup & Drop Assistance",
      shortDesc: "Door-to-door accompanied pickup, drop-off, multi-stop errands and verified handover.",
      status: "Operational",
      active: true,
      displayOrder: 6,
      iconName: "MapPin",
      requiredProfessionalType: "travel_companion",
      questions: [
        {
          id: "trip_type",
          section: "Trip Structure",
          label: "One-way or round trip?",
          type: "single-select",
          required: true,
          options: ["One-way pickup", "One-way drop", "Round trip (Pickup & Return)"],
        },
        {
          id: "hub_type",
          section: "Trip Structure",
          label: "Location category",
          type: "single-select",
          required: true,
          options: ["Home", "Hospital / Clinic", "Railway station", "Airport", "Bus stand", "Other"],
        },
        {
          id: "pickup_address",
          section: "Addresses",
          label: "Pickup address",
          type: "text",
          required: true,
          placeholder: "Full pickup address & landmark",
        },
        {
          id: "drop_address",
          section: "Addresses",
          label: "Drop address",
          type: "text",
          required: true,
          placeholder: "Full drop address & landmark",
        },
        {
          id: "extra_stops",
          section: "Addresses",
          label: "Additional stops (optional)",
          type: "text",
          required: false,
          placeholder: "e.g. Pharmacy stop on the way",
        },
        {
          id: "passenger_mobility",
          section: "Assistance",
          label: "Mobility & wheelchair requirement",
          type: "single-select",
          required: true,
          options: PASSENGER_MOBILITY_OPTIONS,
        },
        {
          id: "luggage_count",
          section: "Assistance",
          label: "Luggage assistance",
          type: "select",
          required: true,
          options: ["No luggage", "1–2 bags", "3–4 bags", "5+ bags"],
        },
        {
          id: "receiving_person",
          section: "Handover",
          label: "Handover contact name & mobile",
          type: "text",
          required: true,
          placeholder: "Name and mobile of receiving family member",
        },
      ],
    },
    {
      id: "railway-assistance",
      slug: "railway-assistance",
      domain: "care-and-services",
      name: "Railway & Airport Assistance",
      shortDesc: "Platform meet-and-greet, terminal navigation, wheelchair coordination & safe transfers.",
      status: "Operational",
      active: true,
      displayOrder: 7,
      iconName: "Train",
      requiredProfessionalType: "travel_companion",
      questions: [
        {
          id: "hub_category",
          section: "Transit Hub",
          label: "Railway station or airport?",
          type: "single-select",
          required: true,
          options: ["Railway station", "Airport"],
        },
        {
          id: "hub_direction",
          section: "Transit Hub",
          label: "Arrival pickup or departure drop?",
          type: "single-select",
          required: true,
          options: ["Arrival — Pickup & accompany home", "Departure — Drop & boarding assistance"],
        },
        {
          id: "station_select",
          section: "Railway Details",
          label: "Railway station",
          type: "select",
          optionsByCity: STATIONS_BY_CITY,
          showWhen: [{ field: "hub_category", operator: "equals", value: "Railway station" }],
          requiredWhen: [{ field: "hub_category", operator: "equals", value: "Railway station" }],
        },
        {
          id: "train_number",
          section: "Railway Details",
          label: "Train number & name",
          type: "text",
          placeholder: "e.g. 12657 Chennai Mail",
          showWhen: [{ field: "hub_category", operator: "equals", value: "Railway station" }],
          requiredWhen: [{ field: "hub_category", operator: "equals", value: "Railway station" }],
        },
        {
          id: "coach_berth",
          section: "Railway Details",
          label: "Coach, berth & platform (if known)",
          type: "text",
          placeholder: "e.g. B2 / 34, Platform 1",
          showWhen: [{ field: "hub_category", operator: "equals", value: "Railway station" }],
        },
        {
          id: "airport_select",
          section: "Airport Details",
          label: "Airport",
          type: "select",
          optionsByCity: AIRPORTS_BY_CITY,
          showWhen: [{ field: "hub_category", operator: "equals", value: "Airport" }],
          requiredWhen: [{ field: "hub_category", operator: "equals", value: "Airport" }],
        },
        {
          id: "flight_number",
          section: "Airport Details",
          label: "Airline & flight number",
          type: "text",
          placeholder: "e.g. IndiGo 6E 245",
          showWhen: [{ field: "hub_category", operator: "equals", value: "Airport" }],
          requiredWhen: [{ field: "hub_category", operator: "equals", value: "Airport" }],
        },
        {
          id: "airport_terminal",
          section: "Airport Details",
          label: "Terminal",
          type: "text",
          placeholder: "e.g. Terminal 2",
          showWhen: [{ field: "hub_category", operator: "equals", value: "Airport" }],
        },
        {
          id: "passenger_mobility",
          section: "Passenger & Handover",
          label: "Passenger mobility & wheelchair requirement",
          type: "single-select",
          required: true,
          options: PASSENGER_MOBILITY_OPTIONS,
        },
        {
          id: "luggage_count",
          section: "Passenger & Handover",
          label: "Luggage",
          type: "select",
          required: true,
          options: ["No luggage", "1–2 bags / suitcases", "3–4 bags / suitcases", "5+ bags"],
        },
        {
          id: "receiving_person",
          section: "Passenger & Handover",
          label: "Family handover contact",
          type: "text",
          required: true,
          placeholder: "Receiving person name & phone",
        },
      ],
    },

    // ════════════ DOMAIN B: TECHNOLOGY FOR ASSISTED LIVING (6 Offerings) ════════════
    {
      id: "tech-digital-platforms",
      slug: "tech-digital-platforms",
      domain: "technology",
      name: "Digital Platforms",
      shortDesc: "Family portal, caregiver scheduling, geo-verified attendance & care timelines.",
      status: "Operational",
      active: true,
      displayOrder: 8,
      iconName: "Layers",
      requiredProfessionalType: "tech_coordinator",
      requestModes: ["Operational service", "Institutional deployment", "Consultation"],
      questions: [
        {
          id: "request_mode",
          section: "Request Type",
          label: "What would you like to request?",
          type: "single-select",
          required: true,
          options: ["Family portal onboarding", "Institutional / Senior-living deployment", "Platform consultation"],
        },
        {
          id: "org_type",
          section: "Scope",
          label: "Individual family or institution?",
          type: "single-select",
          required: true,
          options: ["Individual / Family", "Senior-living residence / Hospital / NGO"],
        },
        {
          id: "user_count",
          section: "Scope",
          label: "Estimated users / caregivers",
          type: "text",
          required: false,
          placeholder: "e.g. 20 residents, 12 caregivers",
          showWhen: [{ field: "org_type", operator: "equals", value: "Senior-living residence / Hospital / NGO" }],
        },
        {
          id: "platform_modules",
          section: "Modules",
          label: "Required platform capabilities",
          type: "multi-select",
          required: true,
          options: [
            "Family portal",
            "Caregiver scheduling",
            "Attendance management",
            "Vitals and care logs",
            "Family notifications",
            "Reporting & analytics",
          ],
        },
        {
          id: "timeline",
          section: "Timeline",
          label: "Expected deployment timeline",
          type: "select",
          required: true,
          options: ["Immediate", "Within 1 month", "1–3 months", "Exploratory"],
        },
      ],
    },
    {
      id: "tech-rpm",
      slug: "tech-rpm",
      domain: "technology",
      name: "Remote Patient Monitoring (RPM)",
      shortDesc: "Home BP, glucose, SpO2 & ECG monitoring via partner devices paired with nurse review.",
      status: "Available Through Partners",
      active: true,
      displayOrder: 9,
      iconName: "Activity",
      requiredProfessionalType: "tech_coordinator",
      requestModes: ["Consultation", "Partner device setup", "Quotation"],
      questions: [
        {
          id: "rpm_parameters",
          section: "Monitoring Parameters",
          label: "Parameters to monitor",
          type: "multi-select",
          required: true,
          helpText: "Telemetry depends on compatible partner hardware and home internet connectivity.",
          options: ["Blood pressure", "Blood glucose", "Heart rate", "ECG", "SpO2", "Not sure"],
        },
        {
          id: "monitoring_frequency",
          section: "Monitoring Parameters",
          label: "Expected monitoring frequency",
          type: "single-select",
          required: true,
          options: ["Once daily", "Twice daily", "Weekly nurse-assisted check", "Post-discharge short term"],
        },
        {
          id: "existing_devices",
          section: "Devices & Connectivity",
          label: "Existing monitoring devices (if any)",
          type: "text",
          required: false,
          placeholder: "e.g. Omron Bluetooth BP monitor",
        },
        {
          id: "connectivity",
          section: "Devices & Connectivity",
          label: "Home Wi-Fi / smartphone availability",
          type: "single-select",
          required: true,
          options: ["Home Wi-Fi + Smartphone", "Mobile data only", "Need setup assistance"],
        },
        {
          id: "alert_recipients",
          section: "Escalation",
          label: "Who should receive updates / alerts?",
          type: "text",
          required: true,
          placeholder: "e.g. Daughter in Bengaluru + treating physician",
        },
      ],
    },
    {
      id: "tech-wearables",
      slug: "tech-wearables",
      domain: "technology",
      name: "Wearable Health Technology",
      shortDesc: "Senior-friendly SOS watches, pendants & activity tracking through partners.",
      status: "Available Through Partners",
      active: true,
      displayOrder: 10,
      iconName: "ShieldCheck",
      requiredProfessionalType: "tech_coordinator",
      questions: [
        {
          id: "wearable_preference",
          section: "Device Preference",
          label: "Preferred wearable format",
          type: "single-select",
          required: true,
          options: ["SOS Smartwatch", "SOS Neck Pendant", "Lightweight Health Band", "Not sure — advise me"],
        },
        {
          id: "wearable_features",
          section: "Requirements",
          label: "Key features needed",
          type: "multi-select",
          required: true,
          options: ["One-touch SOS emergency button", "Heart-rate / step tracking", "GPS location / geo-fencing", "Family notifications"],
        },
        {
          id: "device_count",
          section: "Deployment",
          label: "Number of devices needed",
          type: "number",
          required: true,
          placeholder: "1",
        },
        {
          id: "smartphone_compat",
          section: "Deployment",
          label: "Does the senior use a smartphone?",
          type: "single-select",
          required: true,
          options: ["Yes (Android/iOS)", "No — standalone SIM wearable preferred", "Family member manages app"],
        },
      ],
    },
    {
      id: "tech-smart-sensors",
      slug: "tech-smart-sensors",
      domain: "technology",
      name: "Smart-Home Ambient Sensors",
      shortDesc: "Non-camera motion, door & kitchen safety sensors (currently under pilot evaluation).",
      status: "Under Evaluation",
      active: true,
      displayOrder: 11,
      iconName: "Home",
      requiredProfessionalType: "tech_coordinator",
      questions: [
        {
          id: "sensor_request_type",
          section: "Pilot & Evaluation",
          label: "Request type",
          type: "single-select",
          required: true,
          helpText: "Smart-Home Ambient Sensors are under pilot evaluation and not yet a standard live product.",
          options: ["Join pilot evaluation", "Consultation / feasibility check", "Institutional evaluation"],
        },
        {
          id: "property_type",
          section: "Property Details",
          label: "Property type & rooms",
          type: "text",
          required: true,
          placeholder: "e.g. 2BHK Apartment, 1 elderly resident",
        },
        {
          id: "sensor_areas",
          section: "Sensor Areas",
          label: "Areas / sensors of interest",
          type: "multi-select",
          required: true,
          options: ["Door sensors (entry/exit)", "Motion sensors (hallway/bathroom)", "Kitchen / stove safety sensors", "Privacy-first non-camera setup"],
        },
        {
          id: "connectivity",
          section: "Connectivity",
          label: "Home Wi-Fi available?",
          type: "single-select",
          required: true,
          options: ["Yes — broadband Wi-Fi", "No", "Not sure"],
        },
      ],
    },
    {
      id: "tech-fall-detection",
      slug: "tech-fall-detection",
      domain: "technology",
      name: "Fall Detection & Prevention",
      shortDesc: "Wearable impact alerts, bedside mats & ambient fall-risk safety consultation.",
      status: "Under Evaluation",
      active: true,
      displayOrder: 12,
      iconName: "AlertCircle",
      requiredProfessionalType: "tech_coordinator",
      questions: [
        {
          id: "fall_user_mobility",
          section: "Mobility & Risk",
          label: "Intended user's mobility profile",
          type: "single-select",
          required: true,
          options: ["History of falls / dizziness", "Uses walker or stick", "Night-time bathroom transfer risk", "Preventive safety check"],
        },
        {
          id: "fall_preference",
          section: "Detection Preference",
          label: "Preferred safety approach",
          type: "single-select",
          required: true,
          options: ["Wearable SOS / impact alert (partner)", "Ambient / bedside sensor pilot (under evaluation)", "Combine with Saha night caregiver"],
        },
        {
          id: "fall_areas",
          section: "Coverage",
          label: "Areas requiring coverage",
          type: "multi-select",
          required: true,
          options: ["Bathroom", "Bedroom / Bedside", "Hallway / Stairs", "Outdoor walks"],
        },
      ],
    },
    {
      id: "tech-ai-analytics",
      slug: "tech-ai-analytics",
      domain: "technology",
      name: "AI & Predictive Health Analytics",
      shortDesc: "Exploratory trend analytics roadmap (under evaluation; no live clinical diagnosis).",
      status: "Under Evaluation",
      active: true,
      displayOrder: 13,
      iconName: "Sparkles",
      requiredProfessionalType: "tech_coordinator",
      questions: [
        {
          id: "ai_audience",
          section: "Scope",
          label: "Individual family or institution?",
          type: "single-select",
          required: true,
          helpText: "AI analytics is under evaluation and never replaces physician clinical judgement.",
          options: ["Individual / Family curiosity", "Hospital / Senior-living / Research partner"],
        },
        {
          id: "ai_use_case",
          section: "Requirements",
          label: "Primary use case of interest",
          type: "text",
          required: true,
          placeholder: "e.g. Post-discharge vitals trend review for geriatric care wing",
        },
        {
          id: "existing_data_sources",
          section: "Infrastructure",
          label: "Existing monitoring devices or data sources",
          type: "text",
          required: false,
          placeholder: "e.g. Existing EMR, Bluetooth vitals devices, or none",
        },
      ],
    },
  ],
};

/* ─── Conditional Evaluation Engine ────────────────────────────────────────── */

export function evaluateCondition(
  cond: QuestionCondition,
  answers: Record<string, unknown>
): boolean {
  const actual = answers[cond.field];
  if (cond.operator === "equals") {
    return String(actual ?? "") === String(cond.value);
  }
  if (cond.operator === "not_equals") {
    return String(actual ?? "") !== String(cond.value);
  }
  if (cond.operator === "in") {
    const allowed = Array.isArray(cond.value) ? cond.value : [cond.value];
    return allowed.includes(String(actual ?? ""));
  }
  if (cond.operator === "includes") {
    const arr = Array.isArray(actual) ? actual.map(String) : [];
    const targets = Array.isArray(cond.value) ? cond.value : [cond.value];
    return targets.some((t) => arr.includes(t));
  }
  return true;
}

export function isQuestionVisible(
  question: DynamicQuestion,
  answers: Record<string, unknown>
): boolean {
  if (question.active === false) return false;
  if (!question.showWhen || question.showWhen.length === 0) return true;
  return question.showWhen.every((c) => evaluateCondition(c, answers));
}

export function isQuestionRequired(
  question: DynamicQuestion,
  answers: Record<string, unknown>
): boolean {
  if (!isQuestionVisible(question, answers)) return false;
  if (question.required) return true;
  if (question.requiredWhen && question.requiredWhen.length > 0) {
    return question.requiredWhen.every((c) => evaluateCondition(c, answers));
  }
  return false;
}

export function validateDynamicQuestions(
  questions: DynamicQuestion[],
  answers: Record<string, unknown>
): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const q of questions) {
    if (!isQuestionRequired(q, answers)) continue;
    const val = answers[q.id];
    const isEmpty = Array.isArray(val) ? val.length === 0 : !String(val ?? "").trim();
    if (isEmpty) {
      errors[q.id] = `Please complete "${q.label}"`;
    }
  }
  return errors;
}

/** Maps legacy / alias slugs to an Offering in the Universal Booking Config */
const LEGACY_SLUG_MAP: Record<string, string> = {
  "home-care-elderly": "elderly-care",
  "home-nursing": "nursing-services",
  "new-mom-support": "post-natal-care",
  "airport-pickup": "railway-assistance",
  "airport-assistance": "railway-assistance",
  "long-distance-companion": "travel-assistance",
  "short-distance-companion": "travel-assistance",
  drop: "pickup",
  "women-drivers": "travel-assistance",
  "security-support": "travel-assistance",
  "home-personal-care": "elderly-care",
  "lifestyle-support": "elderly-care",
  "assisted-living-technology": "tech-rpm",
  "remote-patient-monitoring": "tech-rpm",
  "wearable-technology": "tech-wearables",
  "smart-home-sensors": "tech-smart-sensors",
  "fall-detection-prevention": "tech-fall-detection",
  "ai-predictive-analytics": "tech-ai-analytics",
  "care-management-platforms": "tech-digital-platforms",
};

export function resolveBookingOffering(
  slugOrId: string | undefined,
  config: BookingConfigBundle = DEFAULT_BOOKING_CONFIG
): BookingOfferingConfig | undefined {
  if (!slugOrId) return undefined;
  const direct = config.offerings.find(
    (o) => o.id === slugOrId || o.slug === slugOrId
  );
  if (direct) return direct;
  const mapped = LEGACY_SLUG_MAP[slugOrId];
  if (mapped) {
    return config.offerings.find((o) => o.id === mapped || o.slug === mapped);
  }
  return undefined;
}

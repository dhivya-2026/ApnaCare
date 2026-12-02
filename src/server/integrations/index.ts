import { createHmac, timingSafeEqual } from "crypto";

export interface IntegrationStatus {
  provider: "supabase" | "google_maps" | "whatsapp" | "razorpay" | "email" | "jira" | "google_sheets";
  configured: boolean;
  mode: "live" | "sandbox";
  missingEnv: string[];
}

export function getEcosystemIntegrationStatuses(): IntegrationStatus[] {
  const env = process.env;
  const check = (
    provider: IntegrationStatus["provider"],
    requiredKeys: string[]
  ): IntegrationStatus => {
    const missing = requiredKeys.filter((k) => !env[k]);
    return {
      provider,
      configured: missing.length === 0,
      mode: missing.length === 0 ? "live" : "sandbox",
      missingEnv: missing,
    };
  };

  return [
    check("supabase", ["SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY"]),
    check("google_maps", ["GOOGLE_MAPS_API_KEY"]),
    check("whatsapp", ["WHATSAPP_API_TOKEN", "WHATSAPP_PHONE_NUMBER_ID"]),
    check("razorpay", ["RAZORPAY_KEY_ID", "RAZORPAY_KEY_SECRET", "RAZORPAY_WEBHOOK_SECRET"]),
    check("email", ["SMTP_USER", "SMTP_PASS"]),
    check("jira", ["JIRA_DOMAIN", "JIRA_EMAIL", "JIRA_API_TOKEN"]),
    check("google_sheets", ["GOOGLE_APPS_SCRIPT_URL"]),
  ];
}

// ── 1. Payment Gateway Abstraction (Razorpay-compatible) ────────────────────

export interface PaymentOrderRequest {
  bookingId: string;
  amountInr: number;
  customerEmail?: string;
  customerPhone?: string;
  idempotencyKey: string;
}

export interface PaymentOrderResult {
  provider: "razorpay";
  mode: "live" | "sandbox";
  orderId: string;
  amountPaise: number;
  currency: "INR";
  keyId: string;
}

export async function createPaymentOrder(req: PaymentOrderRequest): Promise<PaymentOrderResult> {
  const keyId = process.env.RAZORPAY_KEY_ID || "";
  const keySecret = process.env.RAZORPAY_KEY_SECRET || "";
  const amountPaise = Math.round(req.amountInr * 100);

  if (!keyId || !keySecret) {
    return {
      provider: "razorpay",
      mode: "sandbox",
      orderId: `order_sandbox_${req.bookingId}_${Date.now()}`,
      amountPaise,
      currency: "INR",
      keyId: "rzp_test_unconfigured",
    };
  }

  const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: amountPaise,
      currency: "INR",
      receipt: req.bookingId,
      notes: { booking_id: req.bookingId, idempotency_key: req.idempotencyKey },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Payment gateway order creation failed (${res.status}): ${errText}`);
  }

  const data = (await res.json()) as { id: string; amount: number };
  return {
    provider: "razorpay",
    mode: "live",
    orderId: data.id,
    amountPaise: data.amount,
    currency: "INR",
    keyId,
  };
}

/**
 * Server-side HMAC-SHA256 verification for Razorpay checkout signatures.
 * Never mark payments captured from frontend success callbacks alone.
 */
export function verifyPaymentSignature(params: {
  orderId: string;
  paymentId: string;
  signature: string;
}): boolean {
  const secret = process.env.RAZORPAY_KEY_SECRET || "";
  if (!secret || !params.signature) return false;
  const expected = createHmac("sha256", secret)
    .update(`${params.orderId}|${params.paymentId}`)
    .digest("hex");
  try {
    return timingSafeEqual(Buffer.from(expected), Buffer.from(params.signature));
  } catch {
    return false;
  }
}

export function verifyWebhookSignature(rawBody: string, signatureHeader: string): boolean {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || "";
  if (!webhookSecret || !signatureHeader) return false;
  const expected = createHmac("sha256", webhookSecret).update(rawBody).digest("hex");
  try {
    return timingSafeEqual(Buffer.from(expected), Buffer.from(signatureHeader));
  } catch {
    return false;
  }
}

// ── 2. WhatsApp Business API Abstraction ────────────────────────────────────

export async function sendWhatsAppTemplate(params: {
  toPhone: string;
  templateName: string;
  variables: string[];
}): Promise<{ sent: boolean; mode: "live" | "sandbox"; messageId?: string; reason?: string }> {
  const token = process.env.WHATSAPP_API_TOKEN || "";
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID || "";
  if (!token || !phoneNumberId) {
    return {
      sent: false,
      mode: "sandbox",
      reason: "WHATSAPP_API_TOKEN or WHATSAPP_PHONE_NUMBER_ID not configured",
    };
  }

  const cleanPhone = params.toPhone.replace(/[^0-9]/g, "");
  const res = await fetch(`https://graph.facebook.com/v20.0/${phoneNumberId}/messages`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to: cleanPhone.startsWith("91") ? cleanPhone : `91${cleanPhone}`,
      type: "template",
      template: {
        name: params.templateName,
        language: { code: "en" },
        components: [
          {
            type: "body",
            parameters: params.variables.map((text) => ({ type: "text", text })),
          },
        ],
      },
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    return { sent: false, mode: "live", reason: `WhatsApp API ${res.status}: ${err}` };
  }
  const data = (await res.json()) as { messages?: Array<{ id: string }> };
  return { sent: true, mode: "live", messageId: data.messages?.[0]?.id };
}

// ── 3. Google Maps Distance & Zone Validation Abstraction ───────────────────

export async function estimateTravelDistance(params: {
  origin: string;
  destination: string;
}): Promise<{
  mode: "live" | "sandbox";
  distanceKm: number | null;
  durationMinutes: number | null;
}> {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY || "";
  if (!apiKey) {
    return { mode: "sandbox", distanceKm: null, durationMinutes: null };
  }

  const url = `https://maps.googleapis.com/maps/api/distancematrix/json?origins=${encodeURIComponent(
    params.origin
  )}&destinations=${encodeURIComponent(params.destination)}&key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(url);
  if (!res.ok) {
    return { mode: "live", distanceKm: null, durationMinutes: null };
  }
  const data = (await res.json()) as {
    rows?: Array<{ elements?: Array<{ status: string; distance?: { value: number }; duration?: { value: number } }> }>;
  };
  const el = data.rows?.[0]?.elements?.[0];
  if (!el || el.status !== "OK") {
    return { mode: "live", distanceKm: null, durationMinutes: null };
  }
  return {
    mode: "live",
    distanceKm: el.distance ? Number((el.distance.value / 1000).toFixed(2)) : null,
    durationMinutes: el.duration ? Math.round(el.duration.value / 60) : null,
  };
}

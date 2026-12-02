import { shouldUseSupabase, getSupabaseAdmin } from "../db/supabase";
import {
  createPaymentOrder,
  verifyPaymentSignature,
  verifyWebhookSignature,
} from "../integrations";

export interface PaymentRecord {
  payment_ref: string;
  idempotency_key: string;
  booking_id: string;
  customer_id: string;
  provider: "razorpay";
  provider_order_id: string;
  provider_payment_id?: string;
  amount: number;
  currency: "INR";
  status: "initiated" | "pending" | "captured" | "failed" | "refunded";
  mode: "live" | "sandbox";
  verified_at?: string;
  created_at: string;
}

export interface InvoiceRecord {
  invoice_number: string;
  booking_id: string;
  payment_ref: string;
  subtotal: number;
  gst_amount: number;
  total_amount: number;
  issued_at: string;
}

const paymentsMem = new Map<string, PaymentRecord>();
const invoicesMem = new Map<string, InvoiceRecord>();

export async function initiateBookingPayment(input: {
  bookingId: string;
  customerId: string;
  amountInr: number;
  idempotencyKey?: string;
}): Promise<{ payment: PaymentRecord; keyId: string }> {
  if (input.amountInr <= 0) {
    throw new Error("Payment amount must be greater than zero.");
  }

  const idemKey = input.idempotencyKey || `pay_${input.bookingId}_${Math.round(input.amountInr * 100)}`;

  // Idempotency guard: prevent duplicate payment orders for the same key
  for (const existing of paymentsMem.values()) {
    if (existing.idempotency_key === idemKey && existing.status !== "failed") {
      return {
        payment: existing,
        keyId: process.env.RAZORPAY_KEY_ID || "rzp_test_unconfigured",
      };
    }
  }

  const order = await createPaymentOrder({
    bookingId: input.bookingId,
    amountInr: input.amountInr,
    idempotencyKey: idemKey,
  });

  const payment: PaymentRecord = {
    payment_ref: `PAY-${Date.now().toString(36).toUpperCase()}`,
    idempotency_key: idemKey,
    booking_id: input.bookingId,
    customer_id: input.customerId,
    provider: "razorpay",
    provider_order_id: order.orderId,
    amount: input.amountInr,
    currency: "INR",
    status: "initiated",
    mode: order.mode,
    created_at: new Date().toISOString(),
  };

  paymentsMem.set(payment.payment_ref, payment);

  if (shouldUseSupabase()) {
    const supabase = getSupabaseAdmin();
    await supabase.from("payments").upsert(
      {
        payment_ref: payment.payment_ref,
        idempotency_key: payment.idempotency_key,
        booking_id: payment.booking_id,
        customer_id: payment.customer_id,
        provider: payment.provider,
        provider_order_id: payment.provider_order_id,
        amount: payment.amount,
        currency: payment.currency,
        status: payment.status,
      },
      { onConflict: "idempotency_key" }
    );
  }

  return { payment, keyId: order.keyId };
}

/**
 * Verifies payment signature server-side and generates an invoice upon capture.
 * Rejects unverified or tampered signatures (never trusts frontend success).
 */
export async function verifyAndCapturePayment(input: {
  paymentRef: string;
  orderId: string;
  paymentId: string;
  signature: string;
}): Promise<{ verified: boolean; payment?: PaymentRecord; invoice?: InvoiceRecord; error?: string }> {
  const payment = paymentsMem.get(input.paymentRef);
  if (!payment) {
    return { verified: false, error: "Payment record not found" };
  }
  if (payment.provider_order_id !== input.orderId) {
    return { verified: false, error: "Order ID mismatch" };
  }

  const isValid = verifyPaymentSignature({
    orderId: input.orderId,
    paymentId: input.paymentId,
    signature: input.signature,
  });

  if (!isValid) {
    return {
      verified: false,
      error: "Server-side payment signature verification failed (or RAZORPAY_KEY_SECRET not configured).",
    };
  }

  const now = new Date().toISOString();
  payment.status = "captured";
  payment.provider_payment_id = input.paymentId;
  payment.verified_at = now;
  paymentsMem.set(payment.payment_ref, payment);

  const subtotal = Number((payment.amount / 1.18).toFixed(2));
  const gstAmount = Number((payment.amount - subtotal).toFixed(2));
  const invoice: InvoiceRecord = {
    invoice_number: `INV-LS-${Date.now().toString(36).toUpperCase()}`,
    booking_id: payment.booking_id,
    payment_ref: payment.payment_ref,
    subtotal,
    gst_amount: gstAmount,
    total_amount: payment.amount,
    issued_at: now,
  };
  invoicesMem.set(invoice.invoice_number, invoice);

  if (shouldUseSupabase()) {
    const supabase = getSupabaseAdmin();
    await supabase
      .from("payments")
      .update({
        status: "captured",
        provider_payment_id: input.paymentId,
        verified_at: now,
      })
      .eq("payment_ref", payment.payment_ref);

    await supabase
      .from("bookings")
      .update({ payment_status: "paid", updated_at: now })
      .eq("booking_id", payment.booking_id);

    await supabase.from("invoices").insert({
      invoice_number: invoice.invoice_number,
      booking_id: invoice.booking_id,
      subtotal: invoice.subtotal,
      gst_amount: invoice.gst_amount,
      total_amount: invoice.total_amount,
      issued_at: invoice.issued_at,
    });
  }

  return { verified: true, payment, invoice };
}

export async function processPaymentWebhook(
  rawBody: string,
  signatureHeader: string
): Promise<{ accepted: boolean; event?: string; error?: string }> {
  if (!verifyWebhookSignature(rawBody, signatureHeader)) {
    return { accepted: false, error: "Invalid webhook signature" };
  }
  try {
    const payload = JSON.parse(rawBody) as { event?: string; payload?: any };
    return { accepted: true, event: payload.event || "unknown" };
  } catch {
    return { accepted: false, error: "Malformed JSON webhook body" };
  }
}

export async function listCustomerPayments(customerId: string): Promise<{
  payments: PaymentRecord[];
  invoices: InvoiceRecord[];
}> {
  if (shouldUseSupabase()) {
    const supabase = getSupabaseAdmin();
    const { data: pData } = await supabase
      .from("payments")
      .select("*")
      .eq("customer_id", customerId)
      .order("created_at", { ascending: false });
    if (pData) {
      return { payments: pData as PaymentRecord[], invoices: Array.from(invoicesMem.values()) };
    }
  }
  const payments = Array.from(paymentsMem.values()).filter((p) => p.customer_id === customerId);
  const refs = new Set(payments.map((p) => p.payment_ref));
  const invoices = Array.from(invoicesMem.values()).filter((inv) => refs.has(inv.payment_ref));
  return { payments, invoices };
}

import {
  initiateBookingPayment,
  verifyAndCapturePayment,
  processPaymentWebhook,
  listCustomerPayments,
} from "../../services/payments-dal";
import { authenticateRequest, errorResponse, jsonResponse, parseJsonBody } from "../utils";

export async function handlePaymentAction(request: Request, action: string): Promise<Response> {
  const method = request.method.toUpperCase();

  // 1. Payment Gateway Webhook (server-verified HMAC, no user cookie)
  if (action === "webhook") {
    if (method !== "POST") return errorResponse("Method not allowed", 405);
    const rawBody = await request.text();
    const signature = request.headers.get("x-razorpay-signature") || "";
    const result = await processPaymentWebhook(rawBody, signature);
    if (!result.accepted) {
      return errorResponse(result.error || "Invalid webhook", 401);
    }
    return jsonResponse({ success: true, event: result.event });
  }

  // Authenticated Customer / Finance endpoints
  const { session, errorResponse: authErr } = await authenticateRequest(request);
  if (authErr || !session) return authErr || errorResponse("Unauthorized", 401);

  if (action === "initiate") {
    if (method !== "POST") return errorResponse("Method not allowed", 405);
    const body = await parseJsonBody(request);
    if (!body?.bookingId || !body?.amountInr) {
      return errorResponse("bookingId and amountInr are required", 400);
    }
    try {
      const result = await initiateBookingPayment({
        bookingId: String(body.bookingId),
        customerId: session.userId,
        amountInr: Number(body.amountInr),
        idempotencyKey: body.idempotencyKey ? String(body.idempotencyKey) : undefined,
      });
      return jsonResponse({ success: true, ...result }, 201);
    } catch (err: any) {
      return errorResponse(err?.message || "Payment initiation failed", 400);
    }
  }

  if (action === "verify") {
    if (method !== "POST") return errorResponse("Method not allowed", 405);
    const body = await parseJsonBody(request);
    if (!body?.paymentRef || !body?.orderId || !body?.paymentId || !body?.signature) {
      return errorResponse("paymentRef, orderId, paymentId, and signature are required", 400);
    }
    const result = await verifyAndCapturePayment({
      paymentRef: String(body.paymentRef),
      orderId: String(body.orderId),
      paymentId: String(body.paymentId),
      signature: String(body.signature),
    });
    if (!result.verified) {
      return errorResponse(result.error || "Payment verification failed", 400);
    }
    return jsonResponse({ success: true, payment: result.payment, invoice: result.invoice });
  }

  if (action === "history") {
    const history = await listCustomerPayments(session.userId);
    return jsonResponse({ success: true, ...history });
  }

  return errorResponse(`Unknown payment action: ${action}`, 404);
}

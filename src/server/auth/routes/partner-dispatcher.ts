import {
  findPartnerMemberByEmail,
  registerPartnerOrganisation,
  getOrganisationById,
  getPartnerReferrals,
  createPartnerReferral,
  getPartnerDocuments,
  listAllOrganisations,
  updateOrganisationVerification,
} from "../../services/partner-dal";
import { hashPassword, verifyPassword, validatePasswordStrength } from "../password";
import { createSession } from "../../session/session-manager";
import { createSessionCookieHeader } from "../../session/cookies";
import { authenticateRequest, errorResponse, jsonResponse, parseJsonBody } from "../utils";
import { isAdminRole, isPartnerRole } from "../rbac";

export async function handlePartnerAction(request: Request, action: string): Promise<Response> {
  const method = request.method.toUpperCase();

  // 1. Public Partner Registration: POST /api/partner/register
  if (action === "register") {
    if (method !== "POST") return errorResponse("Method not allowed", 405);
    const body = await parseJsonBody(request);
    if (!body?.orgName || !body?.contactName || !body?.email || !body?.phone || !body?.password || !body?.city) {
      return errorResponse("Organisation name, contact name, email, phone, password, and city are required.", 400);
    }

    const strength = validatePasswordStrength(String(body.password));
    if (!strength.valid) {
      return errorResponse(strength.message || "Weak password", 400);
    }

    try {
      const passwordHash = await hashPassword(String(body.password));
      const { organisation, member } = await registerPartnerOrganisation({
        orgName: String(body.orgName),
        category: String(body.category || "ngo"),
        contactName: String(body.contactName),
        email: String(body.email),
        phone: String(body.phone),
        passwordHash,
        city: String(body.city),
        state: body.state ? String(body.state) : undefined,
        website: body.website ? String(body.website) : undefined,
        registrationNumber: body.registrationNumber ? String(body.registrationNumber) : undefined,
      });

      const session = await createSession(member.id, "partner_admin", {
        name: member.full_name,
        mobile: member.phone,
        city: organisation.city,
        organisationId: organisation.id,
        organisationName: organisation.name,
      });

      return jsonResponse(
        {
          success: true,
          redirectUrl: "/dashboard/partner",
          organisation,
          member: { id: member.id, full_name: member.full_name, email: member.email, role: "partner_admin" },
        },
        201,
        { "Set-Cookie": createSessionCookieHeader(session.sessionId) }
      );
    } catch (err: any) {
      return errorResponse(err?.message || "Partner registration failed", 400);
    }
  }

  // 2. Partner Login: POST /api/partner/login
  if (action === "login") {
    if (method !== "POST") return errorResponse("Method not allowed", 405);
    const body = await parseJsonBody(request);
    if (!body?.email || !body?.password) {
      return errorResponse("Email and password are required", 400);
    }
    const member = await findPartnerMemberByEmail(String(body.email));
    if (!member) return errorResponse("Invalid email or password", 401);

    const valid = await verifyPassword(String(body.password), member.password_hash);
    if (!valid) return errorResponse("Invalid email or password", 401);

    const org = await getOrganisationById(member.organisation_id);
    const session = await createSession(member.id, member.member_role, {
      name: member.full_name,
      mobile: member.phone,
      city: org?.city || "",
      organisationId: member.organisation_id,
      organisationName: org?.name || "Partner Organisation",
    });

    return jsonResponse(
      {
        success: true,
        role: member.member_role,
        redirectUrl: "/dashboard/partner",
        user: {
          id: member.id,
          name: member.full_name,
          email: member.email,
          role: member.member_role,
          organisationId: member.organisation_id,
        },
      },
      200,
      { "Set-Cookie": createSessionCookieHeader(session.sessionId) }
    );
  }

  // Authenticated Partner & Admin routes
  const { session, errorResponse: authErr } = await authenticateRequest(request);
  if (authErr || !session) return authErr || errorResponse("Unauthorized", 401);

  // Admin Partner Governance
  if (action === "admin-list") {
    if (!isAdminRole(session.role)) return errorResponse("Forbidden", 403);
    const organisations = await listAllOrganisations();
    return jsonResponse({ success: true, organisations });
  }

  if (action === "admin-approve") {
    if (method !== "POST") return errorResponse("Method not allowed", 405);
    if (!isAdminRole(session.role)) return errorResponse("Forbidden", 403);
    const body = await parseJsonBody(request);
    if (!body?.organisationId || !body?.status) {
      return errorResponse("organisationId and status are required", 400);
    }
    const updated = await updateOrganisationVerification(String(body.organisationId), body.status);
    if (!updated) return errorResponse("Organisation not found", 404);
    return jsonResponse({ success: true, organisation: updated });
  }

  if (!isPartnerRole(session.role) && !isAdminRole(session.role)) {
    return errorResponse("Forbidden: Partner access required", 403);
  }

  const orgId = session.metadata?.organisationId || "";
  if (!orgId && !isAdminRole(session.role)) {
    return errorResponse("No organisation linked to this partner session", 403);
  }

  // 3. Partner Dashboard Overview: GET /api/partner/dashboard
  if (action === "dashboard") {
    const [organisation, referrals, documents] = await Promise.all([
      getOrganisationById(orgId),
      getPartnerReferrals(orgId),
      getPartnerDocuments(orgId),
    ]);
    return jsonResponse({
      success: true,
      organisation,
      referrals,
      documents,
      stats: {
        totalReferrals: referrals.length,
        verifiedReferrals: referrals.filter((r) => r.status === "verified" || r.status === "onboarded").length,
        pendingReferrals: referrals.filter((r) => r.status === "submitted" || r.status === "under_review").length,
        documentsCount: documents.length,
      },
    });
  }

  // 4. Create Referral (scoped to session's organisationId): POST /api/partner/create-referral
  if (action === "create-referral") {
    if (method !== "POST") return errorResponse("Method not allowed", 405);
    const body = await parseJsonBody(request);
    if (!body?.candidateName || !body?.candidatePhone || !body?.city) {
      return errorResponse("candidateName, candidatePhone, and city are required", 400);
    }
    const referral = await createPartnerReferral({
      organisationId: orgId,
      referredBy: session.userId,
      referralType: body.referralType === "customer_care" ? "customer_care" : "saha_candidate",
      candidateName: String(body.candidateName),
      candidatePhone: String(body.candidatePhone),
      candidateEmail: body.candidateEmail ? String(body.candidateEmail) : undefined,
      city: String(body.city),
      notes: body.notes ? String(body.notes) : undefined,
    });
    return jsonResponse({ success: true, referral }, 201);
  }

  return errorResponse(`Unknown partner action: ${action}`, 404);
}

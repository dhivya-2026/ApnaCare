import { shouldUseSupabase, getSupabaseAdmin } from "../db/supabase";
import { hashPassword } from "../auth/password";

export interface OrganisationRecord {
  id: string;
  org_code: string;
  name: string;
  category: string;
  email: string;
  phone: string;
  website?: string;
  address?: string;
  city: string;
  state?: string;
  registration_number?: string;
  verification_status: "pending" | "verified" | "rejected";
  status: "active" | "suspended";
  created_at: string;
  updated_at: string;
}

export interface PartnerMemberRecord {
  id: string;
  organisation_id: string;
  full_name: string;
  email: string;
  phone: string;
  password_hash: string;
  member_role: "partner_admin" | "partner_member";
  account_status: "active" | "pending" | "suspended";
  created_at: string;
}

export interface PartnerReferralRecord {
  id: string;
  referral_code: string;
  organisation_id: string;
  referred_by: string;
  referral_type: "saha_candidate" | "customer_care";
  candidate_name: string;
  candidate_phone: string;
  candidate_email?: string;
  city: string;
  notes?: string;
  status: "submitted" | "under_review" | "verified" | "onboarded" | "rejected";
  created_at: string;
  updated_at: string;
}

export interface PartnerDocumentRecord {
  id: string;
  organisation_id: string;
  document_type: string;
  title: string;
  file_url: string;
  verification_status: "pending" | "verified" | "rejected";
  created_at: string;
}

class PartnerMemoryStore {
  orgs = new Map<string, OrganisationRecord>();
  members = new Map<string, PartnerMemberRecord>();
  referrals = new Map<string, PartnerReferralRecord>();
  documents = new Map<string, PartnerDocumentRecord>();
  initialized = false;

  async initDefaults() {
    if (this.initialized) return;
    this.initialized = true;
    const now = new Date().toISOString();
    const orgId = "ORG-DEMO-001";
    this.orgs.set(orgId, {
      id: orgId,
      org_code: "LS-PARTNER-BLR01",
      name: "Seva Trust Community Care",
      category: "ngo",
      email: "partner.test@lifesakhi.in",
      phone: "+91 98450 99887",
      website: "https://sevatrust.example.org",
      city: "Bengaluru",
      state: "Karnataka",
      verification_status: "verified",
      status: "active",
      created_at: now,
      updated_at: now,
    });
    const hash = await hashPassword("PartnerPass@2026!");
    this.members.set("PM-001", {
      id: "PM-001",
      organisation_id: orgId,
      full_name: "Meenakshi Rao",
      email: "partner.test@lifesakhi.in",
      phone: "+91 98450 99887",
      password_hash: hash,
      member_role: "partner_admin",
      account_status: "active",
      created_at: now,
    });
    this.referrals.set("REF-001", {
      id: "REF-001",
      referral_code: "REF-SEVA-101",
      organisation_id: orgId,
      referred_by: "PM-001",
      referral_type: "saha_candidate",
      candidate_name: "Kavitha Devi",
      candidate_phone: "+91 97400 11223",
      city: "Bengaluru",
      notes: "Experienced geriatric caregiver referred by NGO chapter",
      status: "verified",
      created_at: now,
      updated_at: now,
    });
    this.documents.set("PDOC-001", {
      id: "PDOC-001",
      organisation_id: orgId,
      document_type: "mou",
      title: "LifeSakhi x Seva Trust MoU 2026",
      file_url: "/docs/mou-seva-trust-2026.pdf",
      verification_status: "verified",
      created_at: now,
    });
  }
}

const mem = new PartnerMemoryStore();

export async function findPartnerMemberByEmail(email: string): Promise<PartnerMemberRecord | null> {
  await mem.initDefaults();
  const normalized = email.trim().toLowerCase();
  if (shouldUseSupabase()) {
    const supabase = getSupabaseAdmin();
    const { data } = await supabase
      .from("partner_profiles")
      .select("partner_id, organisation_id, primary_contact_name, primary_contact_email, primary_contact_phone")
      .ilike("primary_contact_email", normalized)
      .maybeSingle();
    if (data) {
      return {
        id: data.partner_id,
        organisation_id: data.organisation_id,
        full_name: data.primary_contact_name,
        email: data.primary_contact_email,
        phone: data.primary_contact_phone || "",
        password_hash: "",
        member_role: "partner_admin",
        account_status: "active",
        created_at: new Date().toISOString(),
      };
    }
  }
  for (const m of mem.members.values()) {
    if (m.email.toLowerCase() === normalized) return m;
  }
  return null;
}

export async function registerPartnerOrganisation(input: {
  orgName: string;
  category: string;
  contactName: string;
  email: string;
  phone: string;
  passwordHash: string;
  city: string;
  state?: string;
  website?: string;
  registrationNumber?: string;
}): Promise<{ organisation: OrganisationRecord; member: PartnerMemberRecord }> {
  await mem.initDefaults();
  const existing = await findPartnerMemberByEmail(input.email);
  if (existing) {
    throw new Error("A partner account with this email already exists.");
  }

  const now = new Date().toISOString();
  const orgId = `ORG-${Date.now().toString(36).toUpperCase()}`;
  const orgCode = `LS-PRT-${Math.floor(1000 + Math.random() * 9000)}`;
  const memberId = `PM-${Date.now().toString(36).toUpperCase()}`;

  const organisation: OrganisationRecord = {
    id: orgId,
    org_code: orgCode,
    name: input.orgName.trim(),
    category: input.category,
    email: input.email.trim().toLowerCase(),
    phone: input.phone.trim(),
    website: input.website?.trim(),
    city: input.city.trim(),
    state: input.state?.trim(),
    registration_number: input.registrationNumber?.trim(),
    verification_status: "pending",
    status: "active",
    created_at: now,
    updated_at: now,
  };

  const member: PartnerMemberRecord = {
    id: memberId,
    organisation_id: orgId,
    full_name: input.contactName.trim(),
    email: input.email.trim().toLowerCase(),
    phone: input.phone.trim(),
    password_hash: input.passwordHash,
    member_role: "partner_admin",
    account_status: "active",
    created_at: now,
  };

  mem.orgs.set(orgId, organisation);
  mem.members.set(memberId, member);

  if (shouldUseSupabase()) {
    const supabase = getSupabaseAdmin();
    const { data: orgRow } = await supabase
      .from("organisations")
      .insert({
        org_code: orgCode,
        name: organisation.name,
        category: organisation.category,
        email: organisation.email,
        phone: organisation.phone,
        website: organisation.website,
        city: organisation.city,
        state: organisation.state,
        registration_number: organisation.registration_number,
        verification_status: "pending",
        status: "active",
      })
      .select("id")
      .single();

    if (orgRow?.id) {
      organisation.id = orgRow.id;
      member.organisation_id = orgRow.id;
      await supabase.from("partner_profiles").insert({
        partner_id: memberId,
        organisation_id: orgRow.id,
        primary_contact_name: member.full_name,
        primary_contact_email: member.email,
        primary_contact_phone: member.phone,
        mou_status: "pending",
      });
    }
  }

  return { organisation, member };
}

export async function getOrganisationById(orgId: string): Promise<OrganisationRecord | null> {
  await mem.initDefaults();
  if (shouldUseSupabase()) {
    const supabase = getSupabaseAdmin();
    const { data } = await supabase.from("organisations").select("*").eq("id", orgId).maybeSingle();
    if (data) return data as OrganisationRecord;
  }
  return mem.orgs.get(orgId) || null;
}

export async function getPartnerReferrals(organisationId: string): Promise<PartnerReferralRecord[]> {
  await mem.initDefaults();
  if (shouldUseSupabase()) {
    const supabase = getSupabaseAdmin();
    const { data } = await supabase
      .from("partner_referrals")
      .select("*")
      .eq("organisation_id", organisationId)
      .order("created_at", { ascending: false });
    if (data) return data as PartnerReferralRecord[];
  }
  return Array.from(mem.referrals.values()).filter((r) => r.organisation_id === organisationId);
}

export async function createPartnerReferral(input: {
  organisationId: string;
  referredBy: string;
  referralType: "saha_candidate" | "customer_care";
  candidateName: string;
  candidatePhone: string;
  candidateEmail?: string;
  city: string;
  notes?: string;
}): Promise<PartnerReferralRecord> {
  await mem.initDefaults();
  const now = new Date().toISOString();
  const id = `REF-${Date.now().toString(36).toUpperCase()}`;
  const referralCode = `LS-REF-${Math.floor(10000 + Math.random() * 90000)}`;

  const record: PartnerReferralRecord = {
    id,
    referral_code: referralCode,
    organisation_id: input.organisationId,
    referred_by: input.referredBy,
    referral_type: input.referralType,
    candidate_name: input.candidateName.trim(),
    candidate_phone: input.candidatePhone.trim(),
    candidate_email: input.candidateEmail?.trim(),
    city: input.city.trim(),
    notes: input.notes?.trim(),
    status: "submitted",
    created_at: now,
    updated_at: now,
  };

  mem.referrals.set(id, record);

  if (shouldUseSupabase()) {
    const supabase = getSupabaseAdmin();
    await supabase.from("partner_referrals").insert({
      referral_code: referralCode,
      organisation_id: input.organisationId,
      referral_type: input.referralType,
      candidate_name: record.candidate_name,
      candidate_phone: record.candidate_phone,
      candidate_email: record.candidate_email,
      city: record.city,
      notes: record.notes,
      status: "submitted",
    });
  }

  return record;
}

export async function getPartnerDocuments(organisationId: string): Promise<PartnerDocumentRecord[]> {
  await mem.initDefaults();
  if (shouldUseSupabase()) {
    const supabase = getSupabaseAdmin();
    const { data } = await supabase
      .from("partner_documents")
      .select("*")
      .eq("organisation_id", organisationId)
      .order("created_at", { ascending: false });
    if (data) return data as PartnerDocumentRecord[];
  }
  return Array.from(mem.documents.values()).filter((d) => d.organisation_id === organisationId);
}

export async function listAllOrganisations(): Promise<OrganisationRecord[]> {
  await mem.initDefaults();
  if (shouldUseSupabase()) {
    const supabase = getSupabaseAdmin();
    const { data } = await supabase.from("organisations").select("*").order("created_at", { ascending: false });
    if (data) return data as OrganisationRecord[];
  }
  return Array.from(mem.orgs.values());
}

export async function updateOrganisationVerification(
  organisationId: string,
  status: "verified" | "rejected" | "pending"
): Promise<OrganisationRecord | null> {
  await mem.initDefaults();
  const existing = mem.orgs.get(organisationId);
  if (existing) {
    existing.verification_status = status;
    existing.updated_at = new Date().toISOString();
    mem.orgs.set(organisationId, existing);
  }
  if (shouldUseSupabase()) {
    const supabase = getSupabaseAdmin();
    const { data } = await supabase
      .from("organisations")
      .update({ verification_status: status, updated_at: new Date().toISOString() })
      .eq("id", organisationId)
      .select("*")
      .maybeSingle();
    if (data) return data as OrganisationRecord;
  }
  return existing || null;
}

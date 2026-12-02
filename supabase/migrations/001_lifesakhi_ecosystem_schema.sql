-- ==============================================================================
-- LifeSakhi Digital Ecosystem — Migration 001 (Normalized Core + RLS + Leads)
-- Execute in Supabase Dashboard -> SQL Editor -> New Query -> Run
-- ==============================================================================

create extension if not exists "pgcrypto";

-- ==============================================================================
-- HELPER FUNCTIONS (RBAC & JWT Role Extraction)
-- ==============================================================================

create or replace function public.current_app_role()
returns text
language sql
stable
as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '');
$$;

create or replace function public.is_admin_role()
returns boolean
language sql
stable
as $$
  select public.current_app_role() in ('operations_admin', 'super_admin', 'admin');
$$;

create or replace function public.is_finance_or_admin()
returns boolean
language sql
stable
as $$
  select public.current_app_role() in ('finance_admin', 'operations_admin', 'super_admin', 'admin');
$$;

create or replace function public.is_support_or_admin()
returns boolean
language sql
stable
as $$
  select public.current_app_role() in ('support_agent', 'operations_admin', 'super_admin', 'admin');
$$;

-- ==============================================================================
-- A. IDENTITY & RBAC
-- ==============================================================================

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users(id) on delete cascade,
  legacy_id text unique,
  full_name text not null,
  email text unique not null,
  phone text,
  avatar_url text,
  city text,
  account_status text not null default 'active' check (account_status in ('active', 'pending', 'suspended', 'deactivated')),
  email_verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_login timestamptz
);

create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  role_name text not null check (role_name in (
    'customer', 'saha_attendant', 'operations_admin', 'super_admin',
    'partner_admin', 'partner_member', 'finance_admin', 'support_agent'
  )),
  assigned_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (profile_id, role_name)
);

create table if not exists public.permissions (
  code text primary key,
  description text not null,
  module text not null
);

create table if not exists public.role_permissions (
  role_name text not null,
  permission_code text not null references public.permissions(code) on delete cascade,
  primary key (role_name, permission_code)
);

create table if not exists public.user_consents (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  consent_type text not null,
  granted boolean not null default true,
  consent_version text not null default 'v1',
  ip_reference text,
  recorded_at timestamptz not null default now()
);

create table if not exists public.user_addresses (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  label text default 'Home',
  address_line text not null,
  city text not null,
  state text,
  pincode text,
  latitude numeric(10, 7),
  longitude numeric(10, 7),
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

-- ==============================================================================
-- B. CUSTOMER & FAMILY CARE
-- ==============================================================================

create table if not exists public.customers (
  customer_id text primary key,
  profile_id uuid unique references public.profiles(id) on delete cascade,
  auth_user_id uuid unique references auth.users(id) on delete set null,
  full_name text not null,
  email text unique not null,
  phone text,
  password_hash text,
  city text,
  address text,
  account_status text not null default 'active',
  email_verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_login timestamptz
);

create table if not exists public.family_members (
  member_id text primary key,
  user_id text not null references public.customers(customer_id) on delete cascade,
  full_name text not null,
  relationship text,
  age integer,
  gender text,
  mobility_level text,
  dietary_medical_notes text,
  primary_language text,
  emergency_contact text,
  created_at timestamptz not null default now()
);

create table if not exists public.customer_representatives (
  id uuid primary key default gen_random_uuid(),
  customer_id text not null references public.customers(customer_id) on delete cascade,
  representative_profile_id uuid references public.profiles(id) on delete set null,
  representative_name text not null,
  representative_email text not null,
  representative_phone text,
  relationship text,
  can_manage_bookings boolean not null default true,
  can_view_care_notes boolean not null default true,
  status text not null default 'active',
  created_at timestamptz not null default now()
);

create table if not exists public.customer_preferences (
  customer_id text primary key references public.customers(customer_id) on delete cascade,
  preferred_languages jsonb not null default '[]'::jsonb,
  notify_email boolean not null default true,
  notify_whatsapp boolean not null default true,
  notify_sms boolean not null default false,
  updated_at timestamptz not null default now()
);

-- ==============================================================================
-- C. SAHA WORKFORCE
-- ==============================================================================

create table if not exists public.saha_profiles (
  attendant_id text primary key,
  profile_id uuid unique references public.profiles(id) on delete set null,
  auth_user_id uuid unique references auth.users(id) on delete set null,
  full_name text not null,
  email text unique not null,
  phone text,
  password_hash text,
  gender text,
  city text,
  address text,
  emergency_contact text,
  qualifications text,
  experience text,
  skills jsonb not null default '[]'::jsonb,
  languages jsonb not null default '[]'::jsonb,
  service_categories jsonb not null default '[]'::jsonb,
  availability_status text not null default 'available',
  verification_status text not null default 'pending',
  account_status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_login timestamptz
);

create table if not exists public.saha_documents (
  document_id text primary key,
  attendant_id text not null references public.saha_profiles(attendant_id) on delete cascade,
  document_type text not null,
  storage_path text,
  file_url text,
  verification_status text not null default 'pending',
  verified_by text,
  uploaded_at timestamptz not null default now(),
  verified_at timestamptz
);

create table if not exists public.saha_skills (
  id uuid primary key default gen_random_uuid(),
  attendant_id text not null references public.saha_profiles(attendant_id) on delete cascade,
  skill_name text not null,
  proficiency text default 'certified',
  unique (attendant_id, skill_name)
);

create table if not exists public.saha_availability (
  availability_id text primary key,
  attendant_id text not null references public.saha_profiles(attendant_id) on delete cascade,
  available_date text not null,
  start_time text,
  end_time text,
  availability_status text not null default 'available',
  leave_reason text,
  updated_at timestamptz not null default now()
);

create table if not exists public.saha_training (
  id uuid primary key default gen_random_uuid(),
  attendant_id text not null references public.saha_profiles(attendant_id) on delete cascade,
  module_name text not null,
  status text not null default 'assigned',
  completed_at timestamptz
);

create table if not exists public.saha_earnings (
  id uuid primary key default gen_random_uuid(),
  attendant_id text not null references public.saha_profiles(attendant_id) on delete cascade,
  booking_id text,
  gross_amount numeric(12, 2) not null default 0,
  deductions numeric(12, 2) not null default 0,
  net_payout numeric(12, 2) not null default 0,
  payout_status text not null default 'pending',
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

-- ==============================================================================
-- D. ORGANISATIONS & PARTNER PORTAL
-- ==============================================================================

create table if not exists public.organisations (
  id uuid primary key default gen_random_uuid(),
  org_code text unique not null,
  name text not null,
  category text not null, -- hospital, ngo, corporate, clinic, senior_living, college
  email text not null,
  phone text,
  website text,
  address text,
  city text,
  state text,
  registration_number text,
  verification_status text not null default 'pending',
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.organisation_members (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references public.organisations(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  auth_user_id uuid references auth.users(id) on delete cascade,
  member_role text not null default 'partner_member' check (member_role in ('partner_admin', 'partner_member')),
  created_at timestamptz not null default now(),
  unique (organisation_id, profile_id)
);

create table if not exists public.partner_profiles (
  partner_id text primary key,
  organisation_id uuid unique references public.organisations(id) on delete cascade,
  primary_contact_name text not null,
  primary_contact_email text not null,
  primary_contact_phone text,
  mou_status text default 'pending',
  created_at timestamptz not null default now()
);

create table if not exists public.partner_applications (
  partner_id text primary key,
  received_at timestamptz default now(),
  visitor_id text,
  session_id text,
  org_name text,
  org_type text,
  contact_person text,
  email text,
  phone text,
  website text,
  state text,
  city text,
  members_count text,
  category text,
  interest_notes text,
  page_path text,
  lead_source text,
  lead_status text default 'pending',
  source_environment text,
  airtable_synced text,
  jira_synced text,
  jira_issue_key text,
  raw_row jsonb
);

create table if not exists public.partner_documents (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references public.organisations(id) on delete cascade,
  document_type text not null,
  title text not null,
  storage_path text,
  file_url text,
  verification_status text not null default 'pending',
  uploaded_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.partner_referrals (
  id uuid primary key default gen_random_uuid(),
  referral_code text unique not null,
  organisation_id uuid not null references public.organisations(id) on delete cascade,
  referred_by uuid references auth.users(id) on delete set null,
  referral_type text not null check (referral_type in ('saha_candidate', 'customer_care')),
  candidate_name text not null,
  candidate_phone text not null,
  candidate_email text,
  city text not null,
  notes text,
  status text not null default 'submitted' check (status in ('submitted', 'under_review', 'verified', 'onboarded', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ==============================================================================
-- E. SERVICE CATALOGUE & PRICING
-- ==============================================================================

create table if not exists public.service_categories (
  slug text primary key,
  name text not null,
  domain text not null,
  description text,
  is_active boolean not null default true
);

create table if not exists public.services (
  service_id text primary key,
  category_slug text references public.service_categories(slug) on delete set null,
  title text not null,
  description text,
  requires_clinical_review boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.service_pricing (
  id uuid primary key default gen_random_uuid(),
  service_id text references public.services(service_id) on delete cascade,
  city text not null,
  base_rate numeric(12, 2) not null,
  currency text not null default 'INR',
  gst_percent numeric(5, 2) not null default 18.00,
  version text not null default 'v1',
  is_active boolean not null default true
);

create table if not exists public.pricing_components (
  id uuid primary key default gen_random_uuid(),
  pricing_id uuid not null references public.service_pricing(id) on delete cascade,
  label text not null,
  amount numeric(12, 2) not null
);

create table if not exists public.service_locations (
  city text primary key,
  state text not null,
  is_active boolean not null default true,
  service_zones jsonb not null default '[]'::jsonb
);

create table if not exists public.service_requirements (
  id uuid primary key default gen_random_uuid(),
  service_id text not null references public.services(service_id) on delete cascade,
  requirement_key text not null,
  label text not null,
  field_type text not null,
  is_required boolean not null default false
);

-- ==============================================================================
-- F. BOOKINGS & LIFECYCLE
-- ==============================================================================

create table if not exists public.bookings (
  booking_id text primary key,
  idempotency_key text unique,
  user_id text references public.customers(customer_id) on delete set null,
  customer_name text,
  customer_phone text,
  service_category text,
  service_type text,
  domain text,
  division text,
  travel_type text,
  pickup_location text,
  drop_location text,
  emergency_contact text,
  payment_status text default 'unpaid',
  patient_details jsonb,
  patient_member_id text,
  city text,
  service_location text,
  start_date text,
  start_time text,
  end_date text,
  end_time text,
  duration text,
  special_requirements text,
  booking_status text not null default 'pending',
  assigned_attendant_id text references public.saha_profiles(attendant_id) on delete set null,
  assigned_attendant_name text,
  form_version text,
  pricing_version text,
  pricing_summary jsonb,
  customer_profile jsonb,
  recipients jsonb,
  responses jsonb,
  service_details jsonb,
  documents jsonb,
  clinical_review_required boolean default false,
  missing_info_flag boolean default false,
  consent_recorded boolean default false,
  handover_confirmed_to text,
  completion_report jsonb,
  cancellation_reason text,
  service_notes text,
  rating_given numeric(3, 2),
  feedback_notes text,
  status_history jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.booking_requirements (
  id uuid primary key default gen_random_uuid(),
  booking_id text not null references public.bookings(booking_id) on delete cascade,
  requirement_key text not null,
  requirement_value jsonb
);

create table if not exists public.booking_schedule (
  id uuid primary key default gen_random_uuid(),
  booking_id text not null references public.bookings(booking_id) on delete cascade,
  shift_date date not null,
  start_time text,
  end_time text,
  status text not null default 'scheduled'
);

create table if not exists public.booking_assignments (
  assignment_id text primary key,
  booking_id text not null references public.bookings(booking_id) on delete cascade,
  attendant_id text not null references public.saha_profiles(attendant_id) on delete cascade,
  assigned_by text,
  assignment_status text not null default 'pending',
  assigned_at timestamptz not null default now(),
  accepted_at timestamptz,
  rejected_at timestamptz,
  rejection_reason text
);

create table if not exists public.booking_status_history (
  event_id text primary key,
  booking_id text not null references public.bookings(booking_id) on delete cascade,
  event_type text,
  title text,
  description text,
  actor text,
  actor_name text,
  timestamp timestamptz not null default now()
);

create table if not exists public.booking_notes (
  id uuid primary key default gen_random_uuid(),
  booking_id text not null references public.bookings(booking_id) on delete cascade,
  author_profile_id uuid references public.profiles(id) on delete set null,
  visibility text not null default 'internal' check (visibility in ('internal', 'customer', 'saha')),
  note text not null,
  created_at timestamptz not null default now()
);

-- ==============================================================================
-- G. WORKFORCE OPERATIONS
-- ==============================================================================

create table if not exists public.shifts (
  id uuid primary key default gen_random_uuid(),
  booking_id text not null references public.bookings(booking_id) on delete cascade,
  attendant_id text not null references public.saha_profiles(attendant_id) on delete cascade,
  shift_date date not null,
  start_time text,
  end_time text,
  status text not null default 'scheduled'
);

create table if not exists public.attendance (
  attendance_id text primary key,
  booking_id text not null references public.bookings(booking_id) on delete cascade,
  attendant_id text not null references public.saha_profiles(attendant_id) on delete cascade,
  check_in_time timestamptz,
  check_in_location text,
  check_out_time timestamptz,
  check_out_location text,
  attendance_status text,
  working_hours numeric(6, 2),
  remarks text
);

create table if not exists public.attendance_locations (
  id uuid primary key default gen_random_uuid(),
  attendance_id text not null references public.attendance(attendance_id) on delete cascade,
  event_type text not null check (event_type in ('check_in', 'check_out')),
  latitude numeric(10, 7),
  longitude numeric(10, 7),
  accuracy_meters numeric(8, 2),
  permission_granted boolean not null default false,
  recorded_at timestamptz not null default now()
);

create table if not exists public.allocation_rules (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  require_city_match boolean not null default true,
  require_verified_saha boolean not null default true,
  max_active_shifts integer not null default 1,
  is_active boolean not null default true
);

create table if not exists public.operational_teams (
  id uuid primary key default gen_random_uuid(),
  city text not null,
  team_name text not null,
  lead_profile_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- ==============================================================================
-- H. FINANCE & PAYMENTS
-- ==============================================================================

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  payment_ref text unique not null,
  idempotency_key text unique,
  booking_id text not null references public.bookings(booking_id) on delete cascade,
  customer_id text references public.customers(customer_id) on delete set null,
  provider text not null default 'razorpay',
  provider_order_id text,
  provider_payment_id text,
  amount numeric(12, 2) not null,
  currency text not null default 'INR',
  status text not null default 'initiated' check (status in ('initiated', 'pending', 'captured', 'failed', 'refunded')),
  verified_at timestamptz,
  webhook_payload jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  invoice_number text unique not null,
  booking_id text not null references public.bookings(booking_id) on delete cascade,
  payment_id uuid references public.payments(id) on delete set null,
  subtotal numeric(12, 2) not null,
  gst_amount numeric(12, 2) not null default 0,
  total_amount numeric(12, 2) not null,
  issued_at timestamptz not null default now()
);

create table if not exists public.refunds (
  id uuid primary key default gen_random_uuid(),
  payment_id uuid not null references public.payments(id) on delete cascade,
  booking_id text not null references public.bookings(booking_id) on delete cascade,
  amount numeric(12, 2) not null,
  reason text,
  status text not null default 'requested',
  processed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.payouts (
  id uuid primary key default gen_random_uuid(),
  attendant_id text not null references public.saha_profiles(attendant_id) on delete cascade,
  amount numeric(12, 2) not null,
  status text not null default 'pending',
  reference_number text,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.tax_records (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  gst_rate numeric(5, 2) not null default 18.00,
  cgst numeric(12, 2) not null default 0,
  sgst numeric(12, 2) not null default 0,
  igst numeric(12, 2) not null default 0,
  fiscal_period text not null
);

-- ==============================================================================
-- I. SUPPORT, TICKETS & FEEDBACK
-- ==============================================================================

create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  ticket_code text unique not null,
  profile_id uuid references public.profiles(id) on delete set null,
  booking_id text references public.bookings(booking_id) on delete set null,
  subject text not null,
  description text not null,
  priority text not null default 'normal',
  status text not null default 'open',
  assigned_agent_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.complaints (
  id uuid primary key default gen_random_uuid(),
  booking_id text references public.bookings(booking_id) on delete set null,
  filed_by uuid references public.profiles(id) on delete set null,
  category text not null,
  details text not null,
  status text not null default 'open',
  created_at timestamptz not null default now()
);

create table if not exists public.escalations (
  id uuid primary key default gen_random_uuid(),
  booking_id text references public.bookings(booking_id) on delete set null,
  raised_by uuid references public.profiles(id) on delete set null,
  severity text not null default 'high',
  summary text not null,
  status text not null default 'open',
  resolved_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  booking_id text not null references public.bookings(booking_id) on delete cascade,
  customer_id text references public.customers(customer_id) on delete set null,
  attendant_id text references public.saha_profiles(attendant_id) on delete set null,
  rating integer not null check (rating between 1 and 5),
  comments text,
  created_at timestamptz not null default now()
);

-- ==============================================================================
-- J. PLATFORM SERVICES & SETTINGS
-- ==============================================================================

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_profile_id uuid references public.profiles(id) on delete cascade,
  channel text not null default 'in_app' check (channel in ('in_app', 'email', 'whatsapp', 'sms')),
  title text not null,
  body text not null,
  read_at timestamptz,
  metadata jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.notification_preferences (
  profile_id uuid primary key references public.profiles(id) on delete cascade,
  email_enabled boolean not null default true,
  whatsapp_enabled boolean not null default true,
  in_app_enabled boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  log_id text primary key,
  actor_id text,
  actor_role text,
  action text not null,
  target_id text,
  description text,
  timestamp timestamptz not null default now(),
  ip_reference text
);

create table if not exists public.integration_logs (
  id uuid primary key default gen_random_uuid(),
  provider text not null, -- google_maps, whatsapp, razorpay, email, jira, google_sheets
  operation text not null,
  status text not null,
  reference_id text,
  error_message text,
  payload jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.system_settings (
  key text primary key,
  value jsonb not null,
  updated_by text,
  updated_at timestamptz not null default now()
);

-- ==============================================================================
-- K. LEADS & TELEMETRY TABLES (Google Sheets Ingestion Compatibility)
-- ==============================================================================

create table if not exists public.booking_leads (
  booking_ref text primary key,
  received_at timestamptz,
  customer_name text,
  mobile text,
  email text,
  service_name text,
  city text,
  total_amount numeric(12, 2),
  booking_status text,
  lead_source text,
  jira_issue_key text,
  raw_row jsonb
);

create table if not exists public.lead_management (
  lead_id text primary key,
  received_at timestamptz,
  lead_type text,
  name text,
  phone text,
  email text,
  service_or_requirement text,
  city text,
  lead_source text,
  lead_status text,
  total_value numeric(12, 2),
  jira_issue_key text,
  raw_row jsonb
);

create table if not exists public.sos_emergency_alerts (
  alert_id text primary key,
  received_at timestamptz,
  alert_type text,
  caller_name text,
  caller_phone text,
  location text,
  city text,
  status text,
  jira_issue_key text,
  raw_row jsonb
);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) ON ALL TABLES
-- ==============================================================================

do $$
declare
  tbl text;
begin
  for tbl in
    select tablename from pg_tables where schemaname = 'public'
  loop
    execute format('alter table public.%I enable row level security;', tbl);
  end loop;
end $$;

-- Profiles & Customer Isolation
drop policy if exists "profiles_self_or_admin" on public.profiles;
create policy "profiles_self_or_admin" on public.profiles
  for select using (auth.uid() = auth_user_id or public.is_admin_role());

drop policy if exists "customers_self_or_admin" on public.customers;
create policy "customers_self_or_admin" on public.customers
  for select using (auth.uid() = auth_user_id or public.is_admin_role());

drop policy if exists "family_members_self_or_admin" on public.family_members;
create policy "family_members_self_or_admin" on public.family_members
  for all using (
    public.is_admin_role()
    or exists (select 1 from public.customers c where c.customer_id = family_members.user_id and c.auth_user_id = auth.uid())
  );

-- Saha Isolation
drop policy if exists "saha_self_or_admin" on public.saha_profiles;
create policy "saha_self_or_admin" on public.saha_profiles
  for select using (auth.uid() = auth_user_id or public.is_admin_role());

drop policy if exists "saha_availability_self_or_admin" on public.saha_availability;
create policy "saha_availability_self_or_admin" on public.saha_availability
  for all using (
    public.is_admin_role()
    or exists (select 1 from public.saha_profiles s where s.attendant_id = saha_availability.attendant_id and s.auth_user_id = auth.uid())
  );

-- Bookings & Assignments Isolation
drop policy if exists "bookings_scoped_access" on public.bookings;
create policy "bookings_scoped_access" on public.bookings
  for select using (
    public.is_admin_role()
    or public.is_support_or_admin()
    or exists (select 1 from public.customers c where c.customer_id = bookings.user_id and c.auth_user_id = auth.uid())
    or exists (select 1 from public.saha_profiles s where s.attendant_id = bookings.assigned_attendant_id and s.auth_user_id = auth.uid())
  );

drop policy if exists "assignments_scoped_access" on public.booking_assignments;
create policy "assignments_scoped_access" on public.booking_assignments
  for select using (
    public.is_admin_role()
    or exists (select 1 from public.saha_profiles s where s.attendant_id = booking_assignments.attendant_id and s.auth_user_id = auth.uid())
  );

-- Partner Organisation Isolation
drop policy if exists "organisations_member_or_admin" on public.organisations;
create policy "organisations_member_or_admin" on public.organisations
  for select using (
    public.is_admin_role()
    or exists (select 1 from public.organisation_members om where om.organisation_id = organisations.id and om.auth_user_id = auth.uid())
  );

drop policy if exists "partner_referrals_org_or_admin" on public.partner_referrals;
create policy "partner_referrals_org_or_admin" on public.partner_referrals
  for all using (
    public.is_admin_role()
    or exists (select 1 from public.organisation_members om where om.organisation_id = partner_referrals.organisation_id and om.auth_user_id = auth.uid())
  );

-- Finance Isolation
drop policy if exists "payments_customer_or_finance" on public.payments;
create policy "payments_customer_or_finance" on public.payments
  for select using (
    public.is_finance_or_admin()
    or exists (select 1 from public.customers c where c.customer_id = payments.customer_id and c.auth_user_id = auth.uid())
  );

drop policy if exists "invoices_customer_or_finance" on public.invoices;
create policy "invoices_customer_or_finance" on public.invoices
  for select using (
    public.is_finance_or_admin()
    or exists (
      select 1 from public.bookings b
      join public.customers c on c.customer_id = b.user_id
      where b.booking_id = invoices.booking_id and c.auth_user_id = auth.uid()
    )
  );

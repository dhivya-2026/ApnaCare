-- ==============================================================================
-- ApnaCare / LifeSakhi — Complete Supabase Schema (Operations + Leads + Auth RLS)
-- Run this in: Supabase Dashboard -> SQL Editor -> New Query -> Run
-- ==============================================================================

create extension if not exists "pgcrypto";

-- Helper to read role from Supabase Auth JWT app_metadata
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
  select public.current_app_role() in ('admin', 'super_admin');
$$;

-- ==============================================================================
-- 1. MASTER OPERATIONS TABLES (matches apnacare-operations-database.js)
-- ==============================================================================

create table if not exists public.users (
  user_id text primary key,
  auth_user_id uuid unique references auth.users(id) on delete set null,
  full_name text not null,
  email text unique not null,
  phone text,
  password_hash text,
  profile_image text,
  city text,
  address text,
  account_status text not null default 'active',
  email_verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_login timestamptz
);

create table if not exists public.attendants (
  attendant_id text primary key,
  auth_user_id uuid unique references auth.users(id) on delete set null,
  full_name text not null,
  email text unique not null,
  phone text,
  password_hash text,
  gender text,
  city text,
  address text,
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

create table if not exists public.admins (
  admin_id text primary key,
  auth_user_id uuid unique references auth.users(id) on delete set null,
  full_name text not null,
  email text unique not null,
  password_hash text,
  role text not null default 'super_admin',
  account_status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_login timestamptz
);

create table if not exists public.family_members (
  member_id text primary key,
  user_id text not null references public.users(user_id) on delete cascade,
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

create table if not exists public.bookings (
  booking_id text primary key,
  user_id text references public.users(user_id) on delete set null,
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
  payment_status text,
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
  assigned_attendant_id text references public.attendants(attendant_id) on delete set null,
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
  rating_given numeric,
  feedback_notes text,
  status_history jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.care_timeline (
  event_id text primary key,
  booking_id text not null references public.bookings(booking_id) on delete cascade,
  event_type text,
  title text,
  description text,
  actor text,
  actor_name text,
  timestamp timestamptz not null default now()
);

create table if not exists public.config_versions (
  id uuid primary key default gen_random_uuid(),
  config_type text not null,
  version text not null,
  payload_json jsonb not null,
  published_by text,
  published_at timestamptz not null default now(),
  unique (config_type, version)
);

create table if not exists public.assignments (
  assignment_id text primary key,
  booking_id text not null references public.bookings(booking_id) on delete cascade,
  attendant_id text not null references public.attendants(attendant_id) on delete cascade,
  assigned_by text,
  assignment_status text not null default 'pending',
  assigned_at timestamptz not null default now(),
  accepted_at timestamptz,
  rejected_at timestamptz,
  rejection_reason text
);

create table if not exists public.availability (
  availability_id text primary key,
  attendant_id text not null references public.attendants(attendant_id) on delete cascade,
  available_date text not null,
  start_time text,
  end_time text,
  availability_status text not null default 'available',
  updated_at timestamptz not null default now()
);

create table if not exists public.attendance (
  attendance_id text primary key,
  booking_id text not null references public.bookings(booking_id) on delete cascade,
  attendant_id text not null references public.attendants(attendant_id) on delete cascade,
  check_in_time timestamptz,
  check_in_location text,
  check_out_time timestamptz,
  check_out_location text,
  attendance_status text,
  working_hours numeric,
  remarks text
);

create table if not exists public.documents (
  document_id text primary key,
  owner_id text not null,
  owner_type text not null,
  document_type text,
  file_url text,
  verification_status text default 'pending',
  verified_by text,
  uploaded_at timestamptz not null default now(),
  verified_at timestamptz
);

create table if not exists public.activity_logs (
  log_id text primary key,
  actor_id text,
  actor_role text,
  action text,
  target_id text,
  description text,
  timestamp timestamptz not null default now(),
  ip_reference text
);

-- ==============================================================================
-- 2. WEBSITE LEADS & TELEMETRY TABLES (matches apnacare-google-apps-script.js)
-- ==============================================================================

create table if not exists public.booking_leads (
  booking_ref text primary key,
  received_at timestamptz,
  visitor_id text,
  session_id text,
  customer_name text,
  mobile text,
  email text,
  domain text,
  service_id text,
  service_name text,
  city text,
  service_area text,
  location_address text,
  start_date text,
  start_time text,
  duration_days text,
  recurrence text,
  preferred_language text,
  recipients_count text,
  recipient_summary text,
  pickup_location text,
  drop_location text,
  travel_type text,
  emergency_contact text,
  structured_responses jsonb,
  special_notes text,
  clinical_review_required text,
  consent_recorded text,
  form_version text,
  pricing_version text,
  promo_code text,
  base_price numeric,
  discount numeric,
  gst numeric,
  total_amount numeric,
  booking_status text,
  follow_up_status text,
  lead_source text,
  page_path text,
  source_environment text,
  airtable_synced text,
  jira_synced text,
  jira_issue_key text,
  raw_row jsonb
);

create table if not exists public.technology_enquiries (
  enquiry_id text primary key,
  received_at timestamptz,
  visitor_id text,
  session_id text,
  enquiry_intent text,
  customer_name text,
  phone text,
  email text,
  city text,
  person_requiring_support text,
  age_group text,
  living_arrangement text,
  primary_concern text,
  required_technology text,
  proposed_bundle text,
  existing_devices text,
  human_care_combination text,
  preferred_consultation_method text,
  message text,
  lead_status text,
  follow_up_status text,
  page_path text,
  source_environment text,
  airtable_synced text,
  jira_synced text,
  jira_issue_key text,
  raw_row jsonb
);

create table if not exists public.callback_enquiries (
  enquiry_id text primary key,
  received_at timestamptz,
  visitor_id text,
  session_id text,
  name text,
  phone text,
  service text,
  message text,
  page_path text,
  lead_source text,
  lead_status text,
  follow_up_status text,
  source_environment text,
  airtable_synced text,
  jira_synced text,
  jira_issue_key text,
  raw_row jsonb
);

create table if not exists public.contact_submissions (
  contact_id text primary key,
  received_at timestamptz,
  visitor_id text,
  session_id text,
  name text,
  phone text,
  email text,
  city text,
  subject text,
  message text,
  page_path text,
  lead_source text,
  lead_status text,
  follow_up_status text,
  source_environment text,
  airtable_synced text,
  jira_synced text,
  jira_issue_key text,
  raw_row jsonb
);

create table if not exists public.partner_applications (
  partner_id text primary key,
  received_at timestamptz,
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
  lead_status text,
  source_environment text,
  airtable_synced text,
  jira_synced text,
  jira_issue_key text,
  raw_row jsonb
);

create table if not exists public.chatbot_leads (
  lead_id text primary key,
  received_at timestamptz,
  visitor_id text,
  session_id text,
  name text,
  email text,
  phone text,
  requested_service text,
  city text,
  page_context_badge text,
  user_query text,
  recommended_action text,
  conversation_notes text,
  page_path text,
  lead_source text,
  lead_status text,
  source_environment text,
  airtable_synced text,
  jira_synced text,
  jira_issue_key text,
  raw_row jsonb
);

create table if not exists public.sos_emergency_alerts (
  alert_id text primary key,
  received_at timestamptz,
  visitor_id text,
  session_id text,
  alert_type text,
  trigger_step text,
  caller_name text,
  caller_phone text,
  location text,
  city text,
  service_context text,
  status text,
  operator_notes text,
  response_time_sec numeric,
  source_environment text,
  airtable_synced text,
  jira_synced text,
  jira_issue_key text,
  raw_row jsonb
);

create table if not exists public.attendant_applications (
  application_ref text primary key,
  received_at timestamptz,
  visitor_id text,
  session_id text,
  full_name text,
  mobile text,
  email text,
  dob text,
  gender text,
  city text,
  state text,
  role text,
  experience text,
  qualifications text,
  languages text,
  employment_type text,
  experience_summary text,
  document_count text,
  documents text,
  consent_given text,
  lead_status text,
  follow_up_status text,
  source_environment text,
  airtable_synced text,
  jira_synced text,
  jira_issue_key text,
  raw_row jsonb
);

create table if not exists public.attendant_portal_logs (
  log_id text primary key,
  received_at timestamptz,
  attendant_id text,
  attendant_name text,
  mobile text,
  role text,
  city text,
  action_type text,
  shift_status text,
  patient_name text,
  vitals_summary text,
  notes text,
  source_environment text,
  raw_row jsonb
);

create table if not exists public.youtube_interactions (
  comment_id text primary key,
  synced_at timestamptz,
  video_id text,
  video_title text,
  video_url text,
  channel text,
  author_name text,
  author_channel_url text,
  comment_text text,
  reply_text text,
  published_at timestamptz,
  like_count integer,
  is_enquiry text,
  lead_source text,
  jira_key_primary text,
  jira_key_secondary text,
  sync_status text,
  reply_count integer,
  updated_at timestamptz,
  detected_intent text,
  raw_row jsonb
);

create table if not exists public.linkedin_leads (
  lead_id text primary key,
  received_at timestamptz,
  full_name text,
  first_name text,
  last_name text,
  phone text,
  email text,
  city text,
  company text,
  job_title text,
  service_or_requirement text,
  lead_type text,
  lead_source text,
  form_name text,
  campaign_name text,
  linkedin_profile_url text,
  user_notes text,
  lead_status text,
  follow_up_status text,
  jira_key_primary text,
  jira_key_secondary text,
  source_environment text,
  raw_row jsonb
);

create table if not exists public.lead_management (
  lead_id text primary key,
  received_at timestamptz,
  lead_type text,
  visitor_id text,
  session_id text,
  name text,
  phone text,
  email text,
  service_or_requirement text,
  city text,
  lead_source text,
  form_name text,
  lead_status text,
  follow_up_status text,
  total_value numeric,
  source_environment text,
  airtable_synced text,
  jira_synced text,
  jira_issue_key text,
  raw_row jsonb
);

create table if not exists public.live_traffic_events (
  event_id text primary key,
  received_at timestamptz,
  event_type text,
  event_name text,
  visitor_id text,
  session_id text,
  client_timestamp text,
  user_id text,
  page_url text,
  page_path text,
  page_title text,
  previous_page text,
  referrer_url text,
  traffic_source text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  device_type text,
  browser text,
  operating_system text,
  event_category text,
  event_action text,
  event_label text,
  section text,
  form_name text,
  form_status text,
  conversion_name text,
  conversion_value numeric,
  source_environment text,
  event_data_json jsonb
);

-- ==============================================================================
-- 3. ROW LEVEL SECURITY (RLS) AUTHORIZATION POLICIES
-- ==============================================================================

alter table public.users enable row level security;
alter table public.attendants enable row level security;
alter table public.admins enable row level security;
alter table public.family_members enable row level security;
alter table public.bookings enable row level security;
alter table public.care_timeline enable row level security;
alter table public.config_versions enable row level security;
alter table public.assignments enable row level security;
alter table public.availability enable row level security;
alter table public.attendance enable row level security;
alter table public.documents enable row level security;
alter table public.activity_logs enable row level security;

alter table public.booking_leads enable row level security;
alter table public.technology_enquiries enable row level security;
alter table public.callback_enquiries enable row level security;
alter table public.contact_submissions enable row level security;
alter table public.partner_applications enable row level security;
alter table public.chatbot_leads enable row level security;
alter table public.sos_emergency_alerts enable row level security;
alter table public.attendant_applications enable row level security;
alter table public.attendant_portal_logs enable row level security;
alter table public.youtube_interactions enable row level security;
alter table public.linkedin_leads enable row level security;
alter table public.lead_management enable row level security;
alter table public.live_traffic_events enable row level security;

-- Users policies
drop policy if exists "users_select_own_or_admin" on public.users;
create policy "users_select_own_or_admin" on public.users
  for select using (auth.uid() = auth_user_id or public.is_admin_role());

drop policy if exists "users_update_own_or_admin" on public.users;
create policy "users_update_own_or_admin" on public.users
  for update using (auth.uid() = auth_user_id or public.is_admin_role());

-- Attendants policies
drop policy if exists "attendants_select_own_or_admin" on public.attendants;
create policy "attendants_select_own_or_admin" on public.attendants
  for select using (auth.uid() = auth_user_id or public.is_admin_role());

drop policy if exists "attendants_update_own_or_admin" on public.attendants;
create policy "attendants_update_own_or_admin" on public.attendants
  for update using (auth.uid() = auth_user_id or public.is_admin_role());

-- Admins policies
drop policy if exists "admins_select_admin" on public.admins;
create policy "admins_select_admin" on public.admins
  for select using (public.is_admin_role());

-- Family members policies
drop policy if exists "family_members_owner_or_admin" on public.family_members;
create policy "family_members_owner_or_admin" on public.family_members
  for all using (
    public.is_admin_role()
    or exists (
      select 1 from public.users u
      where u.user_id = family_members.user_id and u.auth_user_id = auth.uid()
    )
  );

-- Bookings policies
drop policy if exists "bookings_owner_attendant_or_admin" on public.bookings;
create policy "bookings_owner_attendant_or_admin" on public.bookings
  for select using (
    public.is_admin_role()
    or exists (select 1 from public.users u where u.user_id = bookings.user_id and u.auth_user_id = auth.uid())
    or exists (select 1 from public.attendants a where a.attendant_id = bookings.assigned_attendant_id and a.auth_user_id = auth.uid())
  );

-- Assignments & Attendance policies
drop policy if exists "assignments_attendant_or_admin" on public.assignments;
create policy "assignments_attendant_or_admin" on public.assignments
  for select using (
    public.is_admin_role()
    or exists (select 1 from public.attendants a where a.attendant_id = assignments.attendant_id and a.auth_user_id = auth.uid())
  );

drop policy if exists "attendance_attendant_or_admin" on public.attendance;
create policy "attendance_attendant_or_admin" on public.attendance
  for select using (
    public.is_admin_role()
    or exists (select 1 from public.attendants a where a.attendant_id = attendance.attendant_id and a.auth_user_id = auth.uid())
  );

-- Admin read access on leads & telemetry
drop policy if exists "admin_read_booking_leads" on public.booking_leads;
create policy "admin_read_booking_leads" on public.booking_leads for select using (public.is_admin_role());
drop policy if exists "admin_read_lead_management" on public.lead_management;
create policy "admin_read_lead_management" on public.lead_management for select using (public.is_admin_role());
drop policy if exists "admin_read_sos" on public.sos_emergency_alerts;
create policy "admin_read_sos" on public.sos_emergency_alerts for select using (public.is_admin_role());

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { EcosystemAppKey } from "./ecosystemApps";

const env = import.meta.env as Record<string, string | undefined>;
const SUPABASE_URL =
  env.VITE_SUPABASE_URL || "https://dlzybqjfywgiojgcsjax.supabase.co";
const SUPABASE_ANON_KEY =
  env.VITE_SUPABASE_ANON_KEY || "sb_publishable___ilGDjkSUyrnrGymlwiLw_QD-iYKHT";

let browserClient: SupabaseClient | null = null;

export function getSupabaseBrowserClient(): SupabaseClient | null {
  if (typeof window === "undefined") return null;
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return null;
  if (!browserClient) {
    browserClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }
  return browserClient;
}

const VALID_ROLES = new Set<EcosystemAppKey>(["customer", "saha", "partner", "admin"]);

function normalizeRole(raw: string | undefined | null): EcosystemAppKey | null {
  if (!raw) return null;
  const lower = raw.toLowerCase().trim();
  if (lower === "user" || lower === "family" || lower === "customer") return "customer";
  if (lower === "saha" || lower === "attendant" || lower === "caregiver") return "saha";
  if (lower === "partner" || lower === "institution") return "partner";
  if (lower === "admin" || lower === "super_admin" || lower === "ops_admin" || lower === "coordinator") {
    return "admin";
  }
  return VALID_ROLES.has(lower as EcosystemAppKey) ? (lower as EcosystemAppKey) : null;
}

/**
 * Resolves the authenticated user's authorised LifeSakhi application role(s)
 * exclusively from trusted Supabase backend tables (`user_roles` / `profiles`),
 * never from client-selected tabs.
 */
export async function fetchAuthorisedAppRoles(
  client: SupabaseClient,
  userId: string,
  appMetadata?: Record<string, unknown> | null
): Promise<EcosystemAppKey[]> {
  const roles = new Set<EcosystemAppKey>();

  // 1. Trusted Supabase Auth backend-signed app_metadata (never user_metadata)
  if (appMetadata) {
    const single = normalizeRole(typeof appMetadata.role === "string" ? appMetadata.role : null);
    if (single) roles.add(single);
    if (Array.isArray(appMetadata.roles)) {
      for (const r of appMetadata.roles) {
        const mapped = normalizeRole(typeof r === "string" ? r : null);
        if (mapped) roles.add(mapped);
      }
    }
  }

  // 2. Profiles table (auth_user_id -> role)
  const { data: profile } = await client
    .from("profiles")
    .select("id, role")
    .eq("auth_user_id", userId)
    .maybeSingle();

  const profileRole = normalizeRole((profile as { role?: string } | null)?.role);
  if (profileRole) roles.add(profileRole);

  // 3. user_roles table (supports multi-role accounts)
  if ((profile as { id?: string } | null)?.id) {
    const { data: roleRows } = await client
      .from("user_roles")
      .select("role_name, role")
      .eq("profile_id", (profile as { id: string }).id);
    if (Array.isArray(roleRows)) {
      for (const r of roleRows) {
        const rec = r as { role_name?: string; role?: string };
        const mapped = normalizeRole(rec.role_name || rec.role);
        if (mapped) roles.add(mapped);
      }
    }
  }

  return Array.from(roles);
}

/**
 * Calls the live Supabase `auth-handoff` Edge Function to mint a 60-second,
 * single-use opaque handoff code for cross-origin sign-in into a standalone app.
 */
export async function issueAuthHandoffCode(
  accessToken: string,
  targetOrigin: string,
  nextPath = "/dashboard"
): Promise<{ code: string; expires_at: string } | { error: string }> {
  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/auth-handoff`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
        apikey: SUPABASE_ANON_KEY,
      },
      body: JSON.stringify({
        action: "issue",
        target_origin: targetOrigin,
        next_path: nextPath.startsWith("/") ? nextPath : "/dashboard",
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.code) {
      return { error: data?.error || "Could not create secure handoff session." };
    }
    return { code: data.code, expires_at: data.expires_at };
  } catch (err: any) {
    return { error: err?.message || "Network error during secure handoff." };
  }
}

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const SUPABASE_URL =
  process.env.SUPABASE_URL ||
  process.env.VITE_SUPABASE_URL ||
  "";

const SUPABASE_SERVICE_ROLE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY || "";

const SUPABASE_ANON_KEY =
  process.env.SUPABASE_ANON_KEY ||
  process.env.VITE_SUPABASE_ANON_KEY ||
  "";

let cachedAdminClient: SupabaseClient | null = null;
let cachedPublicClient: SupabaseClient | null = null;

export function isSupabaseConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY);
}

/**
 * In Vitest unit tests (NODE_ENV === "test" or VITEST === "true") we keep deterministic
 * in-memory execution unless SUPABASE_ENABLE_IN_TESTS="true" is explicitly set.
 */
export function shouldUseSupabase(): boolean {
  if (!isSupabaseConfigured()) return false;
  const isTestEnv = process.env.VITEST === "true" || process.env.NODE_ENV === "test";
  if (isTestEnv && process.env.SUPABASE_ENABLE_IN_TESTS !== "true") {
    return false;
  }
  return true;
}

/**
 * Server-side Supabase client with secret/service_role key (bypasses RLS for server DAL & Auth admin).
 * Never import this file in client/browser components.
 */
export function getSupabaseAdmin(): SupabaseClient {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error("Supabase server credentials (SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY) are not configured.");
  }
  if (!cachedAdminClient) {
    cachedAdminClient = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  }
  return cachedAdminClient;
}

/**
 * Server-side Supabase client using publishable/anon key (useful for signInWithPassword verification).
 */
export function getSupabasePublic(): SupabaseClient {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error("Supabase public credentials (SUPABASE_URL, SUPABASE_ANON_KEY) are not configured.");
  }
  if (!cachedPublicClient) {
    cachedPublicClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  }
  return cachedPublicClient;
}

/**
 * Generate a short-lived signed URL for private documents stored in Supabase Storage.
 */
export async function createSignedDocumentUrl(
  bucket: "saha-documents" | "partner-documents" | "booking-documents",
  path: string,
  expiresInSeconds = 300
): Promise<string | null> {
  if (!shouldUseSupabase()) return null;
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(path, expiresInSeconds);
  if (error || !data?.signedUrl) return null;
  return data.signedUrl;
}

import { createClient } from "@supabase/supabase-js";

/**
 * Server-side Supabase clients.
 * The service-role key NEVER leaves the server (used only in API routes).
 */

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

export function isSupabaseConfigured(): boolean {
  return Boolean(
    SUPABASE_URL && SUPABASE_URL.startsWith("http") && SERVICE_ROLE_KEY
  );
}

/** Admin (service-role) client — SERVER ONLY. Bypasses RLS. */
export function getAdminClient() {
  if (!isSupabaseConfigured()) return null;
  return createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/** Public settings client — uses the anon key, reads only `settings`. */
export function getPublicClient() {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return null;
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

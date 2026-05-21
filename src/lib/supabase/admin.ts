import { createClient } from "@supabase/supabase-js";
import { publicEnv } from "@/lib/config/env";
import { serverEnv } from "@/lib/config/env";

/**
 * Service-role Supabase client. Bypasses RLS — only use server-side for admin
 * operations (approval flows, audit-log writes, seeding, cron jobs). Never
 * expose this to client code.
 */
export function createAdminClient() {
  const env = serverEnv();
  return createClient(publicEnv.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

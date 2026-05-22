import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";
import { publicEnv } from "@/lib/config/env";

type CookieToSet = { name: string; value: string; options: CookieOptions };

/**
 * Per-request Supabase client for Server Components and Server Actions.
 * RLS policies resolve tenancy via `auth.uid()`, which reads the JWT attached
 * to each PostgREST request — no per-request session binding needed.
 */
export async function createSupabaseServerClient() {
  const cookieStore = await cookies();

  return createServerClient(publicEnv.NEXT_PUBLIC_SUPABASE_URL, publicEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: CookieToSet[]) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // setAll was called from a Server Component — cookies can't be mutated
          // there. Middleware refreshes the session so this is recoverable.
        }
      },
    },
  });
}

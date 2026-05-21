import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";
import { publicEnv } from "@/lib/config/env";

type CookieToSet = { name: string; value: string; options: CookieOptions };

/**
 * Per-request Supabase client for Server Components and Server Actions.
 *
 * After acquiring the session, the caller (or middleware) should invoke
 * `set_current_user(uid)` so RLS policies that read
 * `current_setting('app.current_user')` resolve correctly. The server client
 * itself runs through PostgREST which doesn't share the GUC across queries,
 * so we instead rely on RLS policies that derive the user from the JWT.
 *
 * The migration in `db/migrations/0001_iam.sql` reads
 * `current_setting('app.current_user', true)::uuid` — this is set by the
 * `set_current_user` SQL function called in route handlers when we need a
 * tenant scope outside the normal `auth.uid()` path.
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

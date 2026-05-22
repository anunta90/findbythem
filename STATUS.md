# findthem — status

**Last touched:** 2026-05-22

**Current state:** M3 closed out. Contacts CRUD verified end-to-end (signup → login → create/view), and multi-user RLS isolation confirmed in-browser: a freshly-signed-up second user sees an empty `/contacts` list and cannot read user 1's rows. RLS rewritten across three follow-up migrations:
- `0003_fix_rls_auth_uid.sql` — swapped `current_setting('app.current_user')` → `auth.uid()` everywhere; middleware no longer calls `set_current_user`.
- `0004_fix_admin_recursion.sql` — admin policies route through `SECURITY DEFINER public.is_admin()` to avoid 42P17 self-recursion.
- `0005_user_id_default_auth_uid.sql` — `companies.user_id` / `contacts.user_id` / `contact_tags.user_id` default to `auth.uid()` so session inserts auto-stamp ownership.

Also: `src/modules/contacts/schema.ts` now uses `z.string().datetime({ offset: true })` for timestamp columns (Supabase returns `+00:00` offsets, not `Z`). Typecheck clean, tests 3/3.

**Next action:** Start **M4 — CSV import wizard** (multi-step: upload → column-map → preview → commit) in a fresh chat opened inside this folder. Optionally decide first whether to backfill the missing Companies UI (see below) before M4 or after.

**Blocked on / open questions:**
- **Companies UI never shipped.** `src/modules/companies/` is empty and there's no `/companies` route, despite CLAUDE.md listing "M3 ✓ Contacts + Companies CRUD". The `companies` table exists (0002) and contacts reference it only as a free-text `company_name`. Either build the Companies module/UI or update CLAUDE.md to reflect actual scope.
- `set_current_user` SQL function in 0001 is dead code — drop in a future cleanup migration.
- 0003+0004+0005 are patches over 0001/0002. For any future fresh-DB bootstrap, consider folding them back into 0001/0002 so a clean install needs one pass, not four.
- Signup currently leaves an orphaned `auth.users` row when the `profiles` admin insert fails (e.g., bad service role key). Consider deleting the just-created auth user in the error path so signup is atomic.
- No admin user is seeded; `/admin/approvals` exists but is unreachable until someone is promoted via SQL.

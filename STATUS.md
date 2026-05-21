# findthem — status

**Last touched:** 2026-05-21

**Current state:** M3 (Contacts + Companies CRUD) implemented with Supabase real credentials live. TypeScript clean, tests passing (3/3), dev server boots on port 9002.

**Next action:** Verify M3 works end-to-end: sign up as individual, create a contact via /contacts/new, view/edit contact, check RLS enforces user_id. Then proceed to M4 (CSV import wizard).

**Blocked on / open questions:**
- Requires Supabase admin to manually run `0002_contacts_companies.sql` migration (cannot auto-migrate via SDK in production)

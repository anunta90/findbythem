-- M3.3: Default user_id to auth.uid() on tenant tables.
--
-- The repo insert helpers omit user_id from the payload (input type is
-- Omit<Contact, "id" | "user_id" | ...>), so inserts arrive at Postgres with
-- user_id = NULL. The NOT NULL constraint fires first as a plain insert error,
-- and with NOT NULL relaxed the RLS WITH CHECK (user_id = auth.uid()) would
-- also reject it (NULL ≠ uid).
--
-- Setting the column default to auth.uid() means session-authenticated inserts
-- get the right tenant automatically. Admin-client inserts (service role) still
-- need to pass user_id explicitly — auth.uid() returns NULL there.

alter table public.companies     alter column user_id set default auth.uid();
alter table public.contacts      alter column user_id set default auth.uid();
alter table public.contact_tags  alter column user_id set default auth.uid();

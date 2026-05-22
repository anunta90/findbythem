-- M3.1: Fix RLS to use auth.uid() instead of current_setting('app.current_user').
--
-- The original 0001/0002 policies read app.current_user, which was set by the
-- middleware via supabase.rpc('set_current_user'). That RPC runs as a separate
-- PostgREST request/transaction from the actual data query, and the GUC was
-- set with is_local=true, so it never carried over. Every tenant query was
-- silently returning 0 rows — including the post-login profile lookup, which
-- made login appear to fail.
--
-- auth.uid() reads the JWT attached to the current PostgREST request inside
-- the same transaction as the query, which is the supported Supabase pattern.

-- ---------- profiles ----------
drop policy if exists profiles_self_select on public.profiles;
drop policy if exists profiles_self_update on public.profiles;
drop policy if exists profiles_self_insert on public.profiles;
drop policy if exists profiles_admin_select on public.profiles;
drop policy if exists profiles_admin_update on public.profiles;

create policy profiles_self_select on public.profiles for select
  using (id = auth.uid());

create policy profiles_self_update on public.profiles for update
  using (id = auth.uid())
  with check (id = auth.uid());

create policy profiles_self_insert on public.profiles for insert
  with check (id = auth.uid());

create policy profiles_admin_select on public.profiles for select
  using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid()
        and p.role = 'admin'
    )
  );

create policy profiles_admin_update on public.profiles for update
  using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid()
        and p.role = 'admin'
    )
  );

-- ---------- approval_requests ----------
drop policy if exists approval_self_select on public.approval_requests;
drop policy if exists approval_self_insert on public.approval_requests;
drop policy if exists approval_admin_all on public.approval_requests;

create policy approval_self_select on public.approval_requests for select
  using (user_id = auth.uid());

create policy approval_self_insert on public.approval_requests for insert
  with check (user_id = auth.uid());

create policy approval_admin_all on public.approval_requests for all
  using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid()
        and p.role = 'admin'
    )
  )
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid()
        and p.role = 'admin'
    )
  );

-- ---------- companies / contacts / contact_tags ----------
drop policy if exists companies_owner on public.companies;
drop policy if exists contacts_owner on public.contacts;
drop policy if exists contact_tags_owner on public.contact_tags;

create policy companies_owner on public.companies for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy contacts_owner on public.contacts for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy contact_tags_owner on public.contact_tags for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

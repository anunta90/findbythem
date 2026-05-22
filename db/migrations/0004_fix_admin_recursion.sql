-- M3.2: Fix infinite recursion in the profiles admin policies.
--
-- 0003 rewrote admin policies as:
--   exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin')
-- That inner select on profiles re-triggers RLS, which re-runs the admin
-- policy, which re-runs the inner select... → 42P17 infinite recursion.
--
-- Fix: wrap the admin check in a SECURITY DEFINER function. The function runs
-- as the table owner and bypasses RLS for its internal query, so no recursion.

create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

grant execute on function public.is_admin() to authenticated, anon;

-- ---------- profiles admin policies ----------
drop policy if exists profiles_admin_select on public.profiles;
drop policy if exists profiles_admin_update on public.profiles;

create policy profiles_admin_select on public.profiles for select
  using (public.is_admin());

create policy profiles_admin_update on public.profiles for update
  using (public.is_admin())
  with check (public.is_admin());

-- ---------- approval_requests admin policy ----------
drop policy if exists approval_admin_all on public.approval_requests;

create policy approval_admin_all on public.approval_requests for all
  using (public.is_admin())
  with check (public.is_admin());

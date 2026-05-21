-- M1: IAM foundation — profiles, roles, approval_requests, plus the
-- set_current_user() function that middleware calls to bind RLS context.
--
-- Adopts the SDEL-SaaS pattern: every tenant table reads
-- current_setting('app.current_user', true)::uuid via RLS.

create extension if not exists "pgcrypto";

-- ---------- helper: bind app.current_user per request ----------
-- Marked SECURITY DEFINER so it can run as the table-owner role but it only
-- writes to a session-local GUC, so it's safe.
create or replace function public.set_current_user(uid uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  perform set_config('app.current_user', coalesce(uid::text, ''), true);
end;
$$;

grant execute on function public.set_current_user(uuid) to authenticated, anon;

-- ---------- roles (global lookup) ----------
create table if not exists public.roles (
  id text primary key,
  description text not null
);

insert into public.roles (id, description) values
  ('individual', 'Personal networker — default role'),
  ('startup',    'Startup founder — pitch, funding, projects'),
  ('investor',   'Investor — discovery, portfolio (requires approval)'),
  ('admin',      'Platform admin — approvals, audit, user management')
on conflict (id) do nothing;

alter table public.roles enable row level security;

-- Anyone authenticated can read role labels; only service role writes.
create policy roles_read on public.roles for select using (auth.role() = 'authenticated');

-- ---------- profiles ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null references public.roles(id) default 'individual',
  status text not null default 'active'
    check (status in ('active','pending_approval','rejected','suspended')),
  display_name text,
  avatar_url text,
  timezone text not null default 'UTC',
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists profiles_role_idx on public.profiles (role);
create index if not exists profiles_status_idx on public.profiles (status);

alter table public.profiles enable row level security;

-- A user can read & update their own profile. Admins can read any profile.
create policy profiles_self_select on public.profiles for select
  using (id = current_setting('app.current_user', true)::uuid);

create policy profiles_self_update on public.profiles for update
  using (id = current_setting('app.current_user', true)::uuid)
  with check (id = current_setting('app.current_user', true)::uuid);

create policy profiles_admin_select on public.profiles for select
  using (
    exists (
      select 1 from public.profiles p
      where p.id = current_setting('app.current_user', true)::uuid
        and p.role = 'admin'
    )
  );

create policy profiles_admin_update on public.profiles for update
  using (
    exists (
      select 1 from public.profiles p
      where p.id = current_setting('app.current_user', true)::uuid
        and p.role = 'admin'
    )
  );

-- Allow a new signup to insert their own profile row.
create policy profiles_self_insert on public.profiles for insert
  with check (id = current_setting('app.current_user', true)::uuid);

-- ---------- approval_requests ----------
create table if not exists public.approval_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  requested_role text not null references public.roles(id),
  status text not null default 'pending'
    check (status in ('pending','approved','rejected')),
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists approval_requests_status_idx on public.approval_requests (status);
create index if not exists approval_requests_user_idx on public.approval_requests (user_id);

alter table public.approval_requests enable row level security;

-- Users see only their own requests; admins see all and can update.
create policy approval_self_select on public.approval_requests for select
  using (user_id = current_setting('app.current_user', true)::uuid);

create policy approval_self_insert on public.approval_requests for insert
  with check (user_id = current_setting('app.current_user', true)::uuid);

create policy approval_admin_all on public.approval_requests for all
  using (
    exists (
      select 1 from public.profiles p
      where p.id = current_setting('app.current_user', true)::uuid
        and p.role = 'admin'
    )
  )
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = current_setting('app.current_user', true)::uuid
        and p.role = 'admin'
    )
  );

-- ---------- updated_at trigger ----------
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();

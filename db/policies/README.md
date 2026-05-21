# RLS policies

Policies live inline with each migration in `db/migrations/`. This folder is reserved for ad-hoc policy patches (e.g., adding a new audit role) so they can be reviewed in isolation. Whenever you add a table to `db/migrations/00XX_*.sql`, include its RLS in the same file unless the change is a policy-only patch.

## Policy template (paste into a new migration when adding a tenant table)

```sql
alter table public.<table_name> enable row level security;

create policy <table_name>_owner on public.<table_name> for all
  using (user_id = current_setting('app.current_user', true)::uuid)
  with check (user_id = current_setting('app.current_user', true)::uuid);

-- Optional admin escape hatch
create policy <table_name>_admin on public.<table_name> for select
  using (
    exists (
      select 1 from public.profiles p
      where p.id = current_setting('app.current_user', true)::uuid
        and p.role = 'admin'
    )
  );
```

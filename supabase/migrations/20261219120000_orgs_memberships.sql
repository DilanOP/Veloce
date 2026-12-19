-- Day 2: organizations, memberships, RLS helpers and policies.
-- Isolation model: every business table carries organization_id and is protected by RLS
-- through is_org_member() / is_org_admin(). The frontend never decides who sees what.

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------
create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 2 and 100),
  created_at timestamptz not null default now()
);

create table public.memberships (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  organization_id uuid not null references public.organizations (id) on delete cascade,
  role text not null check (role in ('admin', 'member')),
  created_at timestamptz not null default now(),
  unique (user_id, organization_id)
);

create index memberships_organization_id_idx on public.memberships (organization_id);

alter table public.organizations enable row level security;
alter table public.memberships enable row level security;

-- ---------------------------------------------------------------------------
-- Helpers (security definer + empty search_path: they read memberships without
-- triggering RLS recursion and cannot be hijacked through search_path)
-- ---------------------------------------------------------------------------
create function public.is_org_member(org_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.memberships m
    where m.organization_id = org_id
      and m.user_id = (select auth.uid())
  );
$$;

create function public.is_org_admin(org_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.memberships m
    where m.organization_id = org_id
      and m.user_id = (select auth.uid())
      and m.role = 'admin'
  );
$$;

-- The only way to create an organization: the caller becomes its first admin, atomically.
create function public.create_organization(org_name text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller uuid := (select auth.uid());
  clean_name text := btrim(org_name);
  new_org_id uuid;
begin
  if caller is null then
    raise exception 'Not authenticated' using errcode = '28000';
  end if;
  if clean_name is null or char_length(clean_name) not between 2 and 100 then
    raise exception 'Invalid organization name' using errcode = '22023';
  end if;

  insert into public.organizations (name) values (clean_name) returning id into new_org_id;
  insert into public.memberships (user_id, organization_id, role)
  values (caller, new_org_id, 'admin');

  return new_org_id;
end;
$$;

-- An organization must always keep at least one admin.
-- Deleting the organization itself (cascade) is allowed.
create function public.prevent_last_admin_loss()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.role = 'admin' and (tg_op = 'DELETE' or new.role <> 'admin') then
    if exists (select 1 from public.organizations o where o.id = old.organization_id)
       and not exists (
         select 1
         from public.memberships m
         where m.organization_id = old.organization_id
           and m.role = 'admin'
           and m.id <> old.id
       )
    then
      raise exception 'An organization must keep at least one admin' using errcode = '23514';
    end if;
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end;
$$;

create trigger memberships_keep_one_admin
  before update or delete on public.memberships
  for each row execute function public.prevent_last_admin_loss();

-- ---------------------------------------------------------------------------
-- Privileges (least privilege: anon gets nothing; authenticated gets only what policies use)
-- ---------------------------------------------------------------------------
revoke all on public.organizations from anon, authenticated;
revoke all on public.memberships from anon, authenticated;

grant select, update (name), delete on public.organizations to authenticated;
grant select, update (role), delete on public.memberships to authenticated;
-- No INSERT grant on either table: rows are created only by create_organization()
-- (and, later, by an invitation function).

revoke all on function public.is_org_member(uuid) from public, anon;
revoke all on function public.is_org_admin(uuid) from public, anon;
revoke all on function public.create_organization(text) from public, anon;
revoke all on function public.prevent_last_admin_loss() from public, anon, authenticated;
grant execute on function public.is_org_member(uuid) to authenticated;
grant execute on function public.is_org_admin(uuid) to authenticated;
grant execute on function public.create_organization(text) to authenticated;

-- ---------------------------------------------------------------------------
-- Policies
-- ---------------------------------------------------------------------------
create policy organizations_select on public.organizations
  for select to authenticated
  using (public.is_org_member(id));

create policy organizations_update on public.organizations
  for update to authenticated
  using (public.is_org_admin(id))
  with check (public.is_org_admin(id));

create policy organizations_delete on public.organizations
  for delete to authenticated
  using (public.is_org_admin(id));

create policy memberships_select on public.memberships
  for select to authenticated
  using (public.is_org_member(organization_id));

create policy memberships_update on public.memberships
  for update to authenticated
  using (public.is_org_admin(organization_id))
  with check (public.is_org_admin(organization_id));

create policy memberships_delete on public.memberships
  for delete to authenticated
  using (public.is_org_admin(organization_id));

-- RLS isolation tests for organizations + memberships.
-- Safe to run on a database that already has the migrations applied: everything happens
-- inside one transaction that ends with ROLLBACK, so no data or helper objects remain.
-- Success = the script finishes and the last query returns "ALL PASSED". Any failure raises an error.
begin;

create schema tests;
grant usage on schema tests to anon, authenticated;

create function tests.login(uid uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
  perform set_config('role', 'authenticated', true);
end $$;

create function tests.as_anon() returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', '', true);
  perform set_config('role', 'anon', true);
end $$;

create function tests.assert_count(label text, query text, expected int) returns void
language plpgsql as $$
declare actual int;
begin
  execute 'select count(*) from (' || query || ') q' into actual;
  if actual is distinct from expected then
    raise exception 'FAIL [%]: expected % rows, got %', label, expected, actual;
  end if;
end $$;

-- The statement must fail with a privilege / RLS violation (SQLSTATE 42501).
create function tests.assert_denied(label text, stmt text) returns void language plpgsql as $$
begin
  begin
    execute stmt;
  exception when insufficient_privilege then
    return;
  end;
  raise exception 'FAIL [%]: statement was allowed but should be denied', label;
end $$;

-- The statement must fail with any error (used for business rules such as "last admin").
create function tests.assert_error(label text, stmt text) returns void language plpgsql as $$
begin
  begin
    execute stmt;
  exception when others then
    return;
  end;
  raise exception 'FAIL [%]: statement succeeded but should fail', label;
end $$;

-- The statement must succeed and touch exactly `expected` rows (RLS filters silently to 0).
create function tests.assert_affected(label text, stmt text, expected int) returns void
language plpgsql as $$
declare n int;
begin
  execute stmt;
  get diagnostics n = row_count;
  if n <> expected then
    raise exception 'FAIL [%]: expected % rows affected, got %', label, expected, n;
  end if;
end $$;

grant execute on all functions in schema tests to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Fixtures (as the connection owner)
-- ---------------------------------------------------------------------------
insert into auth.users (id, email) values
  ('a1000000-0000-0000-0000-000000000001', 'a1@test.local'),  -- admin of Org A
  ('a2000000-0000-0000-0000-000000000002', 'a2@test.local'),  -- member of Org A
  ('b1000000-0000-0000-0000-000000000003', 'b1@test.local'),  -- admin of Org B
  ('c1000000-0000-0000-0000-000000000004', 'c1@test.local');  -- belongs to no org

select tests.login('a1000000-0000-0000-0000-000000000001');
create temp table ids (k text primary key, v uuid);
grant all on ids to authenticated;
insert into ids select 'org_a', public.create_organization('  Org A  ');
reset role;

select tests.login('b1000000-0000-0000-0000-000000000003');
insert into ids select 'org_b', public.create_organization('Org B');
reset role;

-- A2 joins Org A as member (direct insert as owner stands in for the future invitation flow)
insert into public.memberships (user_id, organization_id, role)
select 'a2000000-0000-0000-0000-000000000002', v, 'member' from ids where k = 'org_a';

-- ---------------------------------------------------------------------------
-- create_organization
-- ---------------------------------------------------------------------------
select tests.assert_count('org name is trimmed', $$select 1 from public.organizations where name = 'Org A'$$, 1);
select tests.assert_count('creator is admin of org A',
  $$select 1 from public.memberships m join ids on ids.k = 'org_a' and ids.v = m.organization_id
    where m.user_id = 'a1000000-0000-0000-0000-000000000001' and m.role = 'admin'$$, 1);

select tests.login('c1000000-0000-0000-0000-000000000004');
select tests.assert_error('empty org name rejected', $$select public.create_organization('')$$);
select tests.assert_error('1-char org name rejected', $$select public.create_organization('x')$$);
reset role;

select tests.as_anon();
select tests.assert_denied('anon cannot create organization', $$select public.create_organization('Hack')$$);
reset role;

-- ---------------------------------------------------------------------------
-- Admin of Org A (A1): sees only Org A, cannot touch Org B in any way
-- ---------------------------------------------------------------------------
select tests.login('a1000000-0000-0000-0000-000000000001');
select tests.assert_count('A1 sees exactly one org', $$select 1 from public.organizations$$, 1);
select tests.assert_count('A1 sees org A members only', $$select 1 from public.memberships$$, 2);
select tests.assert_count('A1 cannot read org B',
  $$select 1 from public.organizations o join ids on ids.k = 'org_b' and ids.v = o.id$$, 0);
select tests.assert_count('A1 cannot read org B memberships',
  $$select 1 from public.memberships m join ids on ids.k = 'org_b' and ids.v = m.organization_id$$, 0);
select tests.assert_affected('A1 cannot update org B',
  $$update public.organizations set name = 'Pwned' where id = (select v from ids where k = 'org_b')$$, 0);
select tests.assert_affected('A1 cannot delete org B',
  $$delete from public.organizations where id = (select v from ids where k = 'org_b')$$, 0);
select tests.assert_affected('A1 cannot update org B memberships',
  $$update public.memberships set role = 'member' where organization_id = (select v from ids where k = 'org_b')$$, 0);
select tests.assert_affected('A1 cannot delete org B memberships',
  $$delete from public.memberships where organization_id = (select v from ids where k = 'org_b')$$, 0);
select tests.assert_denied('A1 cannot insert membership into org B',
  $$insert into public.memberships (user_id, organization_id, role)
    values ('a1000000-0000-0000-0000-000000000001', (select v from ids where k = 'org_b'), 'admin')$$);
select tests.assert_denied('A1 cannot insert membership into own org directly',
  $$insert into public.memberships (user_id, organization_id, role)
    values ('c1000000-0000-0000-0000-000000000004', (select v from ids where k = 'org_a'), 'member')$$);
select tests.assert_denied('nobody can insert organizations directly',
  $$insert into public.organizations (name) values ('Direct')$$);
select tests.assert_denied('cannot move a membership to another org',
  $$update public.memberships set organization_id = (select v from ids where k = 'org_b')
    where user_id = 'a2000000-0000-0000-0000-000000000002'$$);
select tests.assert_denied('cannot reassign a membership to another user',
  $$update public.memberships set user_id = 'c1000000-0000-0000-0000-000000000004'
    where user_id = 'a2000000-0000-0000-0000-000000000002'$$);
select tests.assert_affected('A1 can rename own org',
  $$update public.organizations set name = 'Org A Renamed' where id = (select v from ids where k = 'org_a')$$, 1);
select tests.assert_count('helper: A1 is member of A',
  $$select 1 where public.is_org_member((select v from ids where k = 'org_a'))$$, 1);
select tests.assert_count('helper: A1 is admin of A',
  $$select 1 where public.is_org_admin((select v from ids where k = 'org_a'))$$, 1);
select tests.assert_count('helper: A1 is not member of B',
  $$select 1 where public.is_org_member((select v from ids where k = 'org_b'))$$, 0);
select tests.assert_count('helper: A1 is not admin of B',
  $$select 1 where public.is_org_admin((select v from ids where k = 'org_b'))$$, 0);
reset role;

-- ---------------------------------------------------------------------------
-- Member of Org A (A2): read-only inside Org A
-- ---------------------------------------------------------------------------
select tests.login('a2000000-0000-0000-0000-000000000002');
select tests.assert_count('A2 sees org A', $$select 1 from public.organizations$$, 1);
select tests.assert_count('A2 sees org A members', $$select 1 from public.memberships$$, 2);
select tests.assert_affected('member cannot rename org',
  $$update public.organizations set name = 'Member rename' where id = (select v from ids where k = 'org_a')$$, 0);
select tests.assert_affected('member cannot delete org',
  $$delete from public.organizations where id = (select v from ids where k = 'org_a')$$, 0);
select tests.assert_affected('member cannot promote self',
  $$update public.memberships set role = 'admin' where user_id = 'a2000000-0000-0000-0000-000000000002'$$, 0);
select tests.assert_affected('member cannot remove others',
  $$delete from public.memberships where user_id = 'a1000000-0000-0000-0000-000000000001'$$, 0);
select tests.assert_count('helper: A2 is member, not admin',
  $$select 1 where public.is_org_member((select v from ids where k = 'org_a')) and not public.is_org_admin((select v from ids where k = 'org_a'))$$, 1);
reset role;

-- ---------------------------------------------------------------------------
-- User without organization (C1) and anonymous visitor
-- ---------------------------------------------------------------------------
select tests.login('c1000000-0000-0000-0000-000000000004');
select tests.assert_count('C1 sees no orgs', $$select 1 from public.organizations$$, 0);
select tests.assert_count('C1 sees no memberships', $$select 1 from public.memberships$$, 0);
reset role;

select tests.as_anon();
select tests.assert_denied('anon cannot read organizations', $$select 1 from public.organizations$$);
select tests.assert_denied('anon cannot read memberships', $$select 1 from public.memberships$$);
select tests.assert_denied('anon cannot insert organizations', $$insert into public.organizations (name) values ('Anon')$$);
reset role;

-- ---------------------------------------------------------------------------
-- Last-admin rule
-- ---------------------------------------------------------------------------
select tests.login('a1000000-0000-0000-0000-000000000001');
select tests.assert_error('sole admin cannot demote self',
  $$update public.memberships set role = 'member' where user_id = 'a1000000-0000-0000-0000-000000000001'$$);
select tests.assert_error('sole admin cannot remove self',
  $$delete from public.memberships where user_id = 'a1000000-0000-0000-0000-000000000001'$$);
select tests.assert_affected('admin can promote a member',
  $$update public.memberships set role = 'admin' where user_id = 'a2000000-0000-0000-0000-000000000002'$$, 1);
select tests.assert_affected('with two admins one can step down',
  $$update public.memberships set role = 'member' where user_id = 'a1000000-0000-0000-0000-000000000001'$$, 1);
reset role;

-- A2 is now the only admin of Org A, so A2 may delete the organization (cascade must not be blocked)
select tests.login('a2000000-0000-0000-0000-000000000002');
select tests.assert_affected('admin can delete own org (cascade ok)',
  $$delete from public.organizations where id = (select v from ids where k = 'org_a')$$, 1);
reset role;

-- ---------------------------------------------------------------------------
-- Final state (as owner): Org A fully gone, Org B untouched by every attempt above
-- ---------------------------------------------------------------------------
select tests.assert_count('org A deleted', $$select 1 from public.organizations where name like 'Org A%'$$, 0);
select tests.assert_count('org A memberships deleted',
  $$select 1 from public.memberships where user_id in ('a1000000-0000-0000-0000-000000000001','a2000000-0000-0000-0000-000000000002')$$, 0);
select tests.assert_count('org B intact', $$select 1 from public.organizations where name = 'Org B'$$, 1);
select tests.assert_count('org B membership intact',
  $$select 1 from public.memberships where user_id = 'b1000000-0000-0000-0000-000000000003' and role = 'admin'$$, 1);

select 'ALL PASSED' as result;
rollback;

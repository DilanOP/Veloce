# Decisions

One line per decision. Changing the stack requires a written justification here.

- **Next.js (App Router) + React + TypeScript strict**: one codebase for UI and server logic, deploys natively on Vercel.
- **Tailwind CSS v4**: fast styling with brand colors as theme tokens (`brand-*`) and no UI library to maintain.
- **Supabase (PostgreSQL + Auth + RLS)**: multi-tenant isolation enforced in the database, not in the frontend.
- **`@supabase/ssr` with anon key only**: cookie-based sessions for server and browser; `service_role` never enters the app.
- **Vitest**: simple, fast unit tests; SQL/RLS isolation tests are added with the first tables.
- **ESLint + Prettier (`eslint-config-prettier`)**: lint catches bugs, Prettier owns formatting, no overlap.
- **npm**: default package manager, one lockfile (`package-lock.json`).
- **System font stack, no web fonts**: no external requests, fast on phones, nothing to configure.
- **No UI library or extra dependencies**: ask before adding any (see CLAUDE.md section 3).
- **`@types/node` pinned to v22**: matches the Node 22 runtime and avoids a peer conflict with Vitest 5.
- **`AGENTS.md` ignored**: `next dev` regenerates it automatically; `CLAUDE.md` is the only agent instruction file.
- **Env vars**: only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`; `.env*` ignored except `.env.example`.
- **Organizations are created only through `create_organization()`**: no INSERT grant on `organizations`/`memberships`, so nobody can create an orphan org or enroll themselves in another one.
- **Helpers `is_org_member` / `is_org_admin` are `security definer` with empty `search_path`**: they read `memberships` without RLS recursion and cannot be hijacked.
- **Least privilege at two layers**: table grants (anon gets nothing; authenticated gets only select/update(column)/delete) plus RLS policies.
- **Members see all memberships of their own org** (needed later for assignee pickers); only admins update or remove them.
- **Trigger keeps at least one admin per org**; deleting the whole organization is still allowed.
- **Migrations are plain SQL files applied via the Supabase SQL Editor for now**: no Supabase CLI dependency until we need it.
- **RLS tests are SQL, transactional (end in ROLLBACK)**: they run unchanged on Supabase and on plain Postgres (`supabase/tests/local_shim.sql` fakes roles and `auth.uid()` locally only).

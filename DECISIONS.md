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

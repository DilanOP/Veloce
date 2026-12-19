# Veloce — Growth & Management

Multi-tenant web CRM for small businesses in Colombia. Each organization sees only its own data.
Project rules live in [CLAUDE.md](CLAUDE.md); stack choices in [DECISIONS.md](DECISIONS.md); plan in [ROADMAP.md](ROADMAP.md).

## Requirements

- Node.js 22+
- npm

## Install

```bash
npm install
cp .env.example .env.local   # fill in Supabase values when the project exists
```

## Run

```bash
npm run dev        # http://localhost:3000
```

## Check

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run format:check
```

## Database (Supabase)

1. Create the project in the Supabase dashboard and copy the project URL and anon key into `.env.local` (never the `service_role` key).
2. Open **SQL Editor** and run, in filename order, each file in `supabase/migrations/`.
3. Verify isolation: paste `supabase/tests/rls_isolation.sql` into the SQL Editor and run it. It ends with a result `ALL PASSED`; any failure raises an error. It runs inside a transaction and rolls back, so it leaves no data behind.

Local Postgres (optional, for development): run `supabase/tests/local_shim.sql`, then the migrations, then `rls_isolation.sql` with `psql`. Never run the shim on Supabase.

## Structure

- `app/` — routes and pages (Next.js App Router)
- `components/` — shared UI components
- `lib/` — helpers and Supabase clients (`lib/supabase/`)
- `supabase/migrations/` — SQL migrations
- `tests/` — Vitest tests
- `docs/` — extra documentation

## Security

Never commit `.env*` files (only `.env.example`). The Supabase `service_role` key must never reach the browser or the repo.

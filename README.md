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

## Structure

- `app/` — routes and pages (Next.js App Router)
- `components/` — shared UI components
- `lib/` — helpers and Supabase clients (`lib/supabase/`)
- `supabase/migrations/` — SQL migrations
- `tests/` — Vitest tests
- `docs/` — extra documentation

## Security

Never commit `.env*` files (only `.env.example`). The Supabase `service_role` key must never reach the browser or the repo.

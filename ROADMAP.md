# Roadmap

Success = a real pilot business uses Veloce daily, pays, and wants to continue.

## P0 — MVP (by day)

- **Day 1** — Technical base (done): Next.js, TypeScript strict, Tailwind, Supabase client, lint/format/tests, docs.
- **Day 2** — Supabase project, first migrations (done): organizations, memberships, helper functions, RLS, isolation tests.
- **Day 3** — Auth (done): sign up, sign in, sign out, create business, protected panel. Roles: admin, member.
- **Day 4** — Extend the isolation suite (started Day 2) as tables arrive; Org A must never touch Org B on any table.
- **Day 5** — Customers: create, edit, search, contact card.
- **Day 6** — Pipeline stages and Kanban deals with assignee.
- **Day 7** — Notes/interactions timeline.
- **Day 8** — Tasks with due date and status.
- **Day 9** — Sales with lead source/channel.
- **Day 10** — Basic dashboard, filters, CSV export.
- **Day 11** — Per-organization data export and controlled deletion; Vercel deploy; pilot hand-off.

_Day order is a proposal; each session delivers one item._

## P1 (only if explicitly requested)

- CSV/Excel import with preview.
- Configurable fields.

## P2 (not now)

- Sector modules (appointments, orders, inventory).
- Meta/WhatsApp integrations.
- AI/automation.

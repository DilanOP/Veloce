# CLAUDE.md — Veloce CRM (MVP P0)

Read this file fully at the start of every session. Do NOT ask for the original PDF brief; everything needed is here.

## 1. What we are building
Veloce = Colombian micro-agency (growth marketing + CRM) for small businesses. This repo is the **multi-tenant web CRM**: one shared codebase, each business (organization) sees only its own data. Success = a real pilot business uses it daily, pays, and wants to continue. Not "number of screens finished".

Execution tool: **Claude only** (Claude Code in this repo). No Antigravity/Gemini instructions apply.

## 2. Session protocol (strict)
1. One session = one deliverable (the day's prompt). Refuse to mix deliverables; if asked, say "next session".
2. Start: read this file + the Handoff block (section 10). Inspect only the files you need. Don't re-read what the handoff already says.
3. Before coding: a plan of max 10 lines + acceptance criteria. Then implement in small, verifiable steps.
4. Blocking decision → ask ONE concrete question. Non-blocking → state the assumption in one line and continue.
5. Finish: run tests/lint/build, fix errors, update `README.md` / `DECISIONS.md` / `ROADMAP.md` only if something changed, then **rewrite the Handoff block (max 5 lines)** and commit.
6. Keep replies short. No code recaps longer than 5 lines, no repeating the plan, no flattery.
7. If I suggest or you are tempted by anything in "Out of scope": reject it and say so in one line.

## 3. Stack (change only with a written justification in DECISIONS.md)
- Next.js (App Router) + React + TypeScript (strict) + Tailwind
- Supabase: PostgreSQL + Auth + Row Level Security
- Vercel for hosting, Git + GitHub for versioning
- Tests: Vitest (unit) + SQL/integration tests for RLS
- Prefer the simplest option. Ask before adding any dependency or paid service.

## 4. MVP P0 scope (only this)
Auth · organizations + memberships · strict data isolation · customers (create/edit/search/contact card) · Kanban pipeline with assignee · notes/interactions timeline · tasks with due date + status · sales with lead source/channel · basic dashboard (customers, open deals, sales, pending tasks) · filters · CSV export.
Roles: `admin` (owner), `member` (collaborator).
P1 (only if explicitly requested): CSV/Excel import with preview, configurable fields.
P2 (never now): sector modules (appointments, orders, inventory), Meta/WhatsApp integrations, AI/automation.

## 5. Out of scope (reject immediately)
Accounting, payroll, e-invoicing, POS, inventory/ERP, native mobile app, billing/payments inside the product, WhatsApp/Instagram API integrations (manual capture or forms only), predictive AI, decorative charts, per-client code forks, storing Instagram passwords / bank credentials / unnecessary personal data.

## 6. Multi-tenancy and security (non-negotiable)
- Every business table has `organization_id uuid not null` + RLS enabled. Never rely on frontend filters.
- Access check via a SQL helper (e.g. `is_org_member(org_id)`, `is_org_admin(org_id)`); policies for select/insert/update/delete on every table.
- `service_role` key never reaches the browser or the repo. Secrets only via env vars; keep `.env.example` updated, never commit `.env*`.
- Validate inputs on client AND server (zod or equivalent). Least privilege.
- Isolation tests are mandatory: a user of Org A cannot read, insert, update or delete Org B data, on every table.
- Support data export and controlled deletion per organization.
- Colombia Law 1581 of 2012: collect minimum data, record purpose, support export/deletion. NEVER claim legal certification or compliance guarantees.

## 7. Initial data model
`organizations`, `memberships (user_id, organization_id, role)`, `customers`, `pipeline_stages`, `deals (customer_id, stage_id, assignee_id, value)`, `activities (customer_id/deal_id, type: call|message|meeting|note)`, `tasks (customer_id/deal_id, due_date, status)`, `sales (customer_id, deal_id, amount, source_id)`, `sources (instagram, whatsapp, google, referral, walk-in, other)`.
Default stages: Prospectos → Seguimiento → Cerrado (ganado) / Perdido.
Use migrations from day 1. Seed data: development only, clearly labeled "DEMO", never loaded in production.

## 8. UX and conventions
- UI text in **Spanish** (Colombia), simple language for non-technical owners. Code, comments, commits and docs in English.
- Responsive (desktop + phone). Sidebar navigation. Short forms, useful error messages, empty states that say what to do next.
- Brand (dark UI): bg `#111111`, accent `#00D2FF`, muted `#CBD5E1`, text `#F4F4F5`. Brand name "Veloce — Growth & Management".
- Small commits, one concern each. TypeScript strict, no `any` without a comment.
- Ease of daily use beats feature count.

## 9. Pilot context (do not build for it yet, just keep in mind)
Candidate first sectors: barbershops and cafés. Final choice depends on owner interviews. Core CRM must work for both with only configuration differences (stage names, sources). Prospect research lives outside the repo; the agency itself will later use this CRM as its own internal prospect tracker.

## 10. Handoff (rewrite at end of EVERY session, max 5 lines)
- Last completed: Day 3 — auth: `/registro`, `/ingresar`, `/crear-negocio` (via `create_organization` RPC), `/panel`, sign out, `proxy.ts` session refresh + optimistic redirects, zod validation, e-mail callback `/auth/callback`.
- State: lint, typecheck, 17 tests, build pass; panel and create-business verified with a mock Supabase. Fixed Next 16 `Date.now()` blocking-route error (`connection()` in `lib/auth/session.ts`). Owner is testing the real flow.
- Decisions: see DECISIONS.md (zod added; proxy = optimistic only; org check in server pages; Suspense because `cacheComponents` is on). Do not run `prettier --write` on CLAUDE.md.
- Open issues: owner must set Supabase Site URL/redirect URL + min password 8 and try the flow end to end; pilot sector not chosen; Vercel not linked; no invitations/password reset yet.
- Next session: Day 4 — customers table + RLS + isolation tests, then list/create/edit/search UI per ROADMAP.

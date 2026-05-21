# findthem — project context

**Goal:** Build a multi-role professional-network CRM with AI-driven contact enrichment, NL search, and startup/investor matchmaking using Next.js 15, Supabase (Postgres + RLS), and Anthropic Claude.

**Stack:** Next.js 15 + React 19 + TypeScript strict · Supabase (Postgres + RLS + Auth) · Claude Sonnet 4.6 / Haiku 4.5 · ShadCN + Tailwind · TanStack Query · react-hook-form + Zod · Vitest + Playwright.

**Architecture:** Modular monolith under `src/modules/` (one per feature: iam, contacts, companies, agenda, startup, investor, templates, ai-agent, etc). Each module owns: `schema.ts` (Zod) · `repo.ts` (SQL queries, RLS enforced) · `actions.ts` (server actions) · `components/`.

**Key patterns:**
- **RLS-first:** Every tenant table has `user_id`, RLS policy, and a Postgres function `set_current_user(uid)` to bind `app.current_user` for policy evaluation.
- **Server actions + revalidatePath:** Mutations use server actions calling repo functions; no API routes except for streaming/special needs.
- **Day-safe dates:** Agenda/event dates stored as `YYYY-MM-DDT12:00:00.000Z`; human-facing time in separate `TEXT "HH:MM"` column.
- **Partial unique indexes:** e.g., `UNIQUE (user_id, day_date, start_time) WHERE status <> 'cancelled'` to guard double-booking.
- **DB-stored templates:** All AI prompts and email copy live in `prompt_templates` table — editing copy never requires redeploy.
- **Agent loop ≤5 iterations:** Claude tool-use loop bounded at 5; anti-cross-tenant guard on every mutation (re-fetch entity, assert `row.user_id === ctx.userId`).

**Conventions:**
- Kebab-case folders, named exports preferred.
- Conventional commits: `feat:`, `fix:`, `chore:`, `docs:`, `test:`, `refactor:`.
- No comments except for non-obvious WHY (hidden constraint, subtle invariant, workaround).
- Zod schemas for all external input validation; TypeScript strict mode.

**Implementation phases (M0–M14):**
- M0 ✓ Scaffold (Next.js, config, ShadCN, env validation).
- M1 ✓ Supabase + RLS + Auth (migrations 0001, policies, middleware, auth routes).
- M2 ✓ IAM + approval gating (profiles, approval_requests, admin approvals UI).
- M3 ✓ Contacts + Companies CRUD (0002 migration, list/new/edit pages, search).
- M4 CSV import wizard (multi-step upload → column-map → preview → commit).
- M5 Claude agent core (tool registry, `/api/ai/chat` SSE stream, enrichment tools).
- M6 Vision (card scan, image extract, `/api/ai/vision`).
- M7 Templates module (prompt_templates table, UI for templates).
- M8 Networking chat UI (chat sessions, SSE message stream, contacts sidebar).
- M9 Agenda + Events (0004 migration, day-safe util, partial unique indexes).
- M10–M14 (Startup, Investor, Analytics, Audit, Hardening + Deploy).

**Deployment:** Docker → Railway (web service + Supabase Cloud project). Environment validated via Zod on boot.

**Key files:**
- `/src/middleware.ts` — Session refresh + `app.current_user` binding.
- `/src/lib/supabase/server.ts` — Per-request server client.
- `/src/lib/anthropic/agent-loop.ts` — Bounded tool-use loop (to be built in M5).
- `/db/migrations/` — SQL migrations (0001_iam, 0002_contacts_companies, ...).
- `/db/policies/` — RLS policy templates.

**Dev workflow:**
1. Start with `pnpm dev` (boots at port 9002).
2. `pnpm typecheck` to validate TypeScript.
3. `pnpm test` to run Vitest suite.
4. On each session pause, update `STATUS.md` (current state, next action, blockers).
5. New phase work starts in a fresh chat opened inside `/home/zeus/projects/findthem/`.

**Common mistakes to avoid:**
- Don't validate at system boundaries without Zod.
- Don't add error handling for scenarios that can't happen.
- Don't over-abstract; three similar lines beat premature DRY.
- Don't add feature flags or backwards-compat shims when you can just change the code.
- Don't cross-tenant without re-fetching and asserting ownership in mutating tools.

# findthem — Implementation Plan

## Context

`/home/zeus/projects/findthem/` is currently empty. The goal is to build the **findthem** application — a multi-role professional-network CRM with AI-driven contact enrichment, NL search, agendas, events, and startup/investor matchmaking — from scratch, taking the **best of four references**:

- `/home/zeus/examples/githubs/findthem_MVP/` — Next.js 15 + Supabase + Genkit/Gemini. Single-user CRM with CSV import, Tesseract OCR, Zod schemas, server actions, chat history. Source of truth for: `Contact` schema, CSV import wizard, analytics dashboard, chat-session model.
- `/home/zeus/examples/githubs/findthem_beta/` — Next.js 15 + Firestore + Firebase Auth + Genkit/Gemini. Multi-role (individual / startup / investor / admin) with 21 Genkit flows, per-route error boundaries, React Query, ShadCN brutalist theme, job-title normalization. Source of truth for: route taxonomy, feature surface, role-gating, error-boundary pattern, `normalizeJobTitleForDisplay`.
- `/home/zeus/examples/example 1.md` (PhysioFlow) — patterns to replicate: **day-safe timestamps**, **partial unique indexes**, **repository pattern**, **anti-cross-tenant checks in every mutating tool**, **DB-stored templates**, **agent loop ≤5 iterations**, **time normalization**.
- `/home/zeus/examples/example 2.md` (SDEL-SaaS) — conventions to adopt: **modular monolith DDD layout under `src/modules/`**, **RLS-mandatory + `app.current_user` middleware**, **anonymity threshold (<5 → null)**, **kebab-case folders**, **named exports**, **conventional commits**, **repository pattern per module**.

**User-confirmed choices**: beta scope, Supabase (PG + RLS + Auth), Anthropic Claude direct SDK (no Genkit), self-hosted via Docker on Railway/VM, pnpm + Node 20 LTS, tests = Vitest + RLS integration + Playwright E2E.

The intended outcome is a single Next.js 15 codebase that compiles role-specific dashboards from a shared modular core, secured by Postgres RLS, with all AI features going through a Claude tool-use agent loop and DB-stored prompt templates.

---

## 1. Stack

| Concern | Choice |
|---|---|
| Framework | Next.js 15 App Router, React 19, TypeScript strict |
| DB / Auth | Supabase (Postgres + RLS + Auth) via `@supabase/ssr` |
| ORM | Supabase JS client + raw SQL migrations (no Prisma — RLS-first) |
| AI | `@anthropic-ai/sdk`, Claude Sonnet 4.6 default, Haiku 4.5 for cheap classification, prompt caching on system + tool defs |
| UI | ShadCN + Radix + Tailwind + lucide-react |
| Data | TanStack Query v5 (client cache), server actions + `revalidatePath` (mutations) |
| Forms | react-hook-form + Zod + `@hookform/resolvers` |
| Charts | recharts + react-tagcloud + reactflow |
| Tooling | pnpm, Node 20 LTS, ESLint, Prettier |
| Tests | Vitest (unit) + Supabase test project (RLS) + Playwright (E2E) |
| Deploy | Dockerfile → Railway (web service + Supabase Cloud project) |

**Conventions** (from SDEL-SaaS): kebab-case folders, named exports preferred, conventional commits, modular monolith under `src/modules/`, RLS on every tenant table.

**Day-safe dates** (PhysioFlow): agenda/event dates stored as `YYYY-MM-DDT12:00:00.000Z`; the human-facing `time` lives in a separate `TEXT "HH:MM"` column — never derive hours from the timestamp.

---

## 2. Folder Layout

```
findthem/
├── Dockerfile
├── docker-compose.yml         # local Supabase via supabase/cli
├── package.json
├── pnpm-lock.yaml
├── next.config.ts
├── tsconfig.json
├── tailwind.config.ts
├── postcss.config.mjs
├── components.json            # ported from beta
├── .env.example
├── .github/workflows/ci.yml
├── db/
│   ├── migrations/            # 0001_iam.sql, 0002_contacts.sql, ...
│   ├── policies/              # one RLS policy file per table
│   └── seed/                  # prompt_templates, roles, industries
├── src/
│   ├── app/
│   │   ├── (auth)/            # login, signup, callback, forgot-password, update-password
│   │   ├── (app)/             # shared authed layout
│   │   │   ├── (individual)/  # dashboard, contacts, companies, import, scan-card, chat, templates, analytics, agenda, events
│   │   │   ├── (startup)/     # dashboard, onboarding, projects, pitch-prep, funding, virtual-pitch-room
│   │   │   ├── (investor)/    # dashboard, discovery, portfolio, interaction-hub, program-management
│   │   │   ├── (admin)/       # approvals, users, audit-log, templates-global
│   │   │   └── pending-approval/page.tsx
│   │   ├── api/
│   │   │   ├── ai/chat/route.ts        # SSE Claude agent loop
│   │   │   ├── ai/enrich/route.ts      # one-shot enrichments
│   │   │   ├── ai/vision/route.ts      # card OCR, pitch-deck analysis
│   │   │   └── _session/bind/route.ts  # sets app.current_user via RPC
│   │   ├── layout.tsx, page.tsx, globals.css, error.tsx, not-found.tsx
│   │   └── providers.tsx       # QueryProvider + ThemeProvider
│   ├── modules/                # see §3
│   │   ├── iam/
│   │   ├── contacts/
│   │   ├── companies/
│   │   ├── networking/
│   │   ├── startup/
│   │   ├── investor/
│   │   ├── agenda/
│   │   ├── events/
│   │   ├── templates/
│   │   ├── ai-agent/
│   │   ├── analytics/
│   │   └── audit/
│   ├── lib/
│   │   ├── supabase/{client,server,middleware,admin}.ts
│   │   ├── anthropic/{client,agent-loop,prompt-cache,system-prompt,vision,types}.ts
│   │   ├── utils/{cn,normalize-job-title,day-safe-date,time-normalize,tenant-guard}.ts
│   │   └── config/env.ts        # Zod-validated env
│   ├── components/ui/           # ShadCN primitives
│   └── middleware.ts            # Supabase session refresh + sets app.current_user
└── tests/
    ├── unit/                    # vitest
    ├── rls/                     # vitest against a real Supabase test project
    └── e2e/                     # playwright
```

Each module folder follows: `schema.ts` (Zod) · `repo.ts` (repository — owns SQL) · `actions.ts` (server actions) · `tools.ts` (Claude tool defs) · `queries.ts` (TanStack hooks) · `components/`.

---

## 3. Modules

| Module | Owns | Key actions |
|---|---|---|
| `iam` | `profiles`, `roles`, `approval_requests` | `getMyProfile`, `updateProfile`, `requestApproval`, `approveUser`, `rejectUser` |
| `contacts` | `contacts`, `contact_tags` | `createContact`, `updateContact`, `deleteContact`, `searchContacts`, `bulkImportContacts` |
| `companies` | `companies` | `createCompany`, `enrichCompany`, `linkContactToCompany` |
| `networking` | `chat_sessions`, `chat_messages` | `createSession`, `appendMessage`, `runAgent` |
| `startup` | `projects`, `pitch_decks`, `funding_applications` | `createProject`, `submitApplication`, `analyzePitchDeck` |
| `investor` | `portfolio_items`, `investor_interactions`, `watchlist` | `addToPortfolio`, `recordInteraction` |
| `agenda` | `agenda_items` | `createAgendaItem`, `listForDay`, `suggestFromNotes` |
| `events` | `events`, `event_rsvps` | `createEvent`, `rsvp`, `cancelRsvp` |
| `templates` | `templates` (user), `prompt_templates` (global) | `getTemplate`, `renderTemplate`, `upsertTemplate` |
| `ai-agent` | (cross-module orchestrator) | `runChatAgent`, `enrichContact`, `extractCard` |
| `analytics` | views only | `getDashboardStats`, `getContactsByIndustry`, `getJobTitleCloud` |
| `audit` | `audit_log` | internal `recordAudit` (wraps every mutation) |

---

## 4. Database Schema (Supabase Postgres)

**Tenant-scoped** (`user_id UUID NOT NULL REFERENCES auth.users(id)`, RLS on):
`profiles`, `contacts`, `companies`, `contact_tags`, `chat_sessions`, `chat_messages`, `templates`, `projects`, `pitch_decks`, `funding_applications`, `portfolio_items`, `investor_interactions`, `watchlist`, `agenda_items`, `events`, `event_rsvps`, `audit_log`.

**Global** (read-mostly, admin-write, RLS via role):
`roles`, `prompt_templates`, `funding_opportunities`, `industries`.

**Key column rules**:
- `profiles(id PK = auth.users.id, role TEXT CHECK IN ('individual','startup','investor','admin'), status TEXT CHECK IN ('active','pending_approval','rejected','suspended'), display_name, avatar_url, timezone TEXT DEFAULT 'UTC', metadata JSONB)`.
- `contacts`: denormalized `company_name TEXT` alongside `company_id` (avoid JOIN on hot search). GIN on `tags`, `expertise`. Trigram on `(first_name||' '||last_name)`, `email`.
- `agenda_items(user_id, day_date TIMESTAMPTZ /* T12:00 UTC */, start_time TEXT, end_time TEXT, ...)` — **partial unique index**: `UNIQUE (user_id, day_date, start_time) WHERE status <> 'cancelled'`.
- `event_rsvps`: `UNIQUE (event_id, user_id) WHERE status <> 'cancelled'`.
- `chat_messages(session_id, role, content, tool_calls JSONB, contacts JSONB, created_at)`.
- `templates` + `prompt_templates`: **all AI prompts and email copy live here** — editing copy never requires redeploy (PhysioFlow lesson).
- `audit_log(user_id, action, entity_type, entity_id, diff JSONB, ip, created_at)` — monthly partitions.

**RLS template** (applied to every tenant table):
```sql
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
CREATE POLICY contacts_owner ON contacts
  USING (user_id = current_setting('app.current_user', true)::uuid)
  WITH CHECK (user_id = current_setting('app.current_user', true)::uuid);
```

**Anonymity threshold** baked into analytics views: aggregate rows where `count < 5` are suppressed.

---

## 5. Claude Integration

**Client** — `src/lib/anthropic/client.ts`: singleton with `defaultHeaders` enabling prompt caching beta. Wrapper `createMessage({system, tools, messages})` automatically attaches `cache_control: {type:'ephemeral'}` to the system prompt and the tool block.

**System prompt** — `src/lib/anthropic/system-prompt.ts`:
1. Role & anti-hallucination rules ("never invent contact IDs; only use IDs returned by tools").
2. `Today in user's TZ: <ISO>` injected per call (**not cached**).
3. User role context (individual / startup / investor / admin).
4. Available tool taxonomy summary.
5. Output format rules (concise Markdown when not tool-calling).

**Agent loop** — `src/lib/anthropic/agent-loop.ts`, ported from PhysioFlow:
- `MAX_ITERATIONS = 5`.
- Per iteration: send → if `stop_reason === 'tool_use'`, execute all `tool_use` blocks in parallel, push `tool_result`, continue. Else break.
- Every tool handler runs an **anti-cross-tenant check**: re-fetch the entity and assert `row.user_id === ctx.userId` before any mutation.
- Tool results validated through the tool's Zod output schema before being sent back to Claude.
- Stream tokens via SSE from `/api/ai/chat/route.ts`.

**Tool registry** — `src/modules/ai-agent/tool-registry.ts` aggregates per-module `tools.ts`:

| Tool | Module | Purpose |
|---|---|---|
| `search_contacts` | contacts | filter by name/company/title/tags/expertise |
| `get_contact`, `create_contact`, `update_contact` | contacts | CRUD |
| `search_companies`, `enrich_company` | companies | |
| `list_agenda_for_day`, `create_agenda_item` | agenda | double-booking guarded |
| `list_funding_opportunities`, `recommend_funding` | startup | |
| `render_template` | templates | DB-stored prompt fetch |
| `parse_search_intent` | networking | NL → filter policy |

**Mapping beta's 21 Genkit flows → Claude** (the agent-loop tools above cover the multi-turn cases; the rest are one-shot structured-output calls):

| Beta flow | Claude replacement |
|---|---|
| `extract-contact-from-card-flow` | Vision (Sonnet) + JSON-mode + Zod parse — **replaces Tesseract.js** |
| `extract-contact-from-image-flow` | Vision + structured output |
| `analyze-pitch-deck-flow` | Multi-page PDF → images → vision + structured output |
| `complete-contact-info-flow` | One-shot Sonnet structured output |
| `enrich-contact-flow` / `enrich-company-flow` | One-shot Haiku structured output |
| `contact-qa-flow` | Full agent loop with `search_contacts` |
| `policy-generator-flow` | Tool `parse_search_intent` returning `GeneratedFilterPolicy` |
| `suggest-tags-flow` / `suggest-followup-timing-flow` | One-shot Haiku |
| `suggest-bio-flow` / `suggest-company-description-flow` / `generate-email-template-flow` / `generate-outreach-message-flow` / `generate-qa-flow` / `meeting-summary-flow` / `improvement-suggestions-flow` / `investor-sentiment-analysis-flow` | One-shot Sonnet structured output |
| `suggest-agenda-from-notes-flow` | Tool-using loop calling `create_agenda_item` |
| `pitch-practice-feedback-flow` | One-shot (audio via separate transcription) |
| `competitive-analysis-flow` | Agent loop with Anthropic `web_search` beta tool |
| `predict-funding-timeline-flow` / `score-application-success-flow` | One-shot structured output |
| `recommend-funding-opportunities-flow` | Agent loop with `list_funding_opportunities` |
| `alert-new-opportunities-flow` | Cron → Haiku scoring → notification table |

---

## 6. Auth + RLS Flow

1. `src/middleware.ts` runs `updateSession()` → refresh Supabase JWT cookies on every request.
2. Middleware (or a per-request server helper) calls `set_current_user(uid)` Postgres function so RLS reads `current_setting('app.current_user')`.
3. `(auth)/callback/route.ts` handles OAuth code exchange (Google, GitHub, LinkedIn enabled in Supabase dashboard).
4. **Signup**: form selects role. Server action inserts `profiles` row with `status='pending_approval'` if `role='investor'`, else `'active'`. A trigger inserts a row in `approval_requests` for investors.
5. `(app)/layout.tsx` server-loads the profile and redirects to `/pending-approval` if `status !== 'active'`. Role-segment layouts (`(investor)/layout.tsx`, etc.) assert role match.
6. Admin role granted manually via SQL initially, or by another admin in `(admin)/approvals`.

---

## 7. Implementation Phases

- **M0 Scaffold** — `package.json`, `next.config.ts`, `tsconfig.json`, `tailwind.config.ts`, `components.json`, `.env.example`, `src/lib/config/env.ts`, ShadCN init, Dockerfile.
- **M1 Supabase + RLS + Auth** — 0001 migration (`profiles`, `roles`), policies, `src/lib/supabase/*.ts`, `src/middleware.ts`, `(auth)/*` routes.
- **M2 IAM + approval gating** — `src/modules/iam/*`, `(admin)/approvals`, `(app)/pending-approval`.
- **M3 Contacts + Companies CRUD** — 0002 migration, ported `contactSchema` from MVP `src/lib/schema.ts`, ported `normalizeJobTitleForDisplay` from beta `src/lib/utils.ts`, `(individual)/contacts/*`, `(individual)/companies/*`.
- **M4 CSV import wizard** — Multi-step upload → column-map → preview → commit; `bulkImportContacts` with chunked inserts.
- **M5 Claude agent core** — `src/lib/anthropic/*`, `src/modules/ai-agent/*`, `/api/ai/chat`, `/api/ai/enrich`. Implement `search_contacts`, `parse_search_intent`, `enrich_contact`, `enrich_company` first.
- **M6 Vision (card scan + image extract)** — `src/lib/anthropic/vision.ts`, `/api/ai/vision`, `(individual)/scan-card`.
- **M7 Templates module** — 0003 migration, `prompt_templates` seed, `(individual)/templates`. All AI prompts source from DB via `render_template`.
- **M8 Networking chat UI** — `(individual)/chat` with sessions sidebar, SSE message stream, contacts panel.
- **M9 Agenda + Events** — 0004 migration with partial unique indexes, day-safe util, time normalize util, `suggest_agenda_from_notes` tool, `(individual)/agenda`, `(individual)/events`.
- **M10 Startup module** — 0005 migration, `(startup)/*` pages, pitch-deck vision analyzer, funding recommender agent.
- **M11 Investor module** — 0006 migration, `(investor)/*` pages, sentiment + timeline tools.
- **M12 Analytics dashboard** — 0007 views with anonymity threshold, `(individual)/analytics`, recharts, job-title cloud.
- **M13 Audit log + admin tools** — 0008 migration, repo wrapper that writes `audit_log` on every mutation, `(admin)/audit-log`, `(admin)/users`.
- **M14 Hardening + deploy** — Rate limit (`@upstash/ratelimit`), Sentry, CI (typecheck + lint + RLS + E2E), Dockerfile + `railway.toml`, Supabase prod migration.

---

## 8. Files to Port / Reuse

- **MVP `src/lib/schema.ts`** → split into `src/modules/{contacts,companies,templates,networking}/schema.ts`.
- **MVP `src/lib/contact-actions.ts` `searchContacts` body** → `src/modules/contacts/repo.ts` (drop manual `user_id` filter — RLS enforces it).
- **MVP `src/lib/chat-actions.ts`** → `src/modules/networking/repo.ts`.
- **Beta `src/lib/utils.ts` `normalizeJobTitleForDisplay`** → `src/lib/utils/normalize-job-title.ts`.
- **Beta `src/types/*` interfaces** → split into per-module `schema.ts` Zod schemas.
- **Beta `src/context/QueryProvider.tsx`** → `src/app/providers.tsx`.
- **Beta `components.json`** → root `components.json` (re-init ShadCN with the same registry).
- **Beta per-route `error.tsx`** pattern → repeat on every protected route group.

---

## 9. Verification Plan

- **M0** — `pnpm dev` boots; root page renders ShadCN button; `env.ts` throws on missing required vars.
- **M1** — Sign up via email; cookie set; from a server action `SELECT current_setting('app.current_user')` returns the UUID; logging out clears cookies.
- **M2** — Investor signup → `/pending-approval`; admin clicks **Approve** → user reaches `/dashboard`. **RLS probe**: with a different `app.current_user`, `SELECT FROM profiles WHERE id=<other>` returns zero rows.
- **M3** — Contact CRUD round-trips; **RLS probe** confirms cross-tenant reads/writes blocked; Vitest unit test on `normalizeJobTitleForDisplay`.
- **M4** — Upload a 1k-row CSV → progress UI → all rows inserted; malformed rows reported, rest succeed.
- **M5** — `/chat` → "find software engineers at Acme" returns matching contacts with citations and persists session/messages. Agent-loop log shows ≤5 iterations. **Cross-tenant probe**: `update_contact` tool rejects an ID belonging to another user.
- **M6** — Real business-card photo upload → fields prefilled in the new-contact form; vision endpoint accepts JPEG/PNG/HEIC.
- **M7** — Editing a `prompt_template` row changes Claude behavior on the next request without redeploy.
- **M8** — Two chat sessions in sidebar; messages persist on reload; contacts panel updates as `search_contacts` fires.
- **M9** — Create two agenda items at the same day+time → second fails with a unique-violation toast. TZ-shift test: an item created at "today" still shows as "today" when client TZ is `Asia/Tokyo`.
- **M10** — Startup user blocked from `/investor/discovery`; pitch-deck PDF → structured analysis returned; funding recommender returns ≥3 opportunities.
- **M11** — Investor sees only investor routes; sentiment scoring returns numeric + rationale; portfolio CRUD round-trips.
- **M12** — Dashboard job-title cloud renders; an industry with <5 contacts is suppressed (anonymity threshold).
- **M13** — Updating a contact writes an `audit_log` row with a JSON diff; admin audit-log page filters by user.
- **M14** — CI green on PR (typecheck + lint + Vitest + RLS + Playwright); Docker image builds; Railway deploy responds; rate limit returns 429 after threshold.

**Test infrastructure**:
- Vitest covers utils (`day-safe-date`, `time-normalize`, `normalize-job-title`) and every module's Zod schemas.
- RLS suite uses a dedicated Supabase test project: each test connects with `service_role` to seed, then a per-user client to prove RLS blocks the wrong user.
- Playwright covers auth golden paths and contact CRUD for individual + admin roles.

---

## 10. Critical Files to Modify (anchors for execution)

- `/home/zeus/projects/findthem/src/middleware.ts` — Supabase session refresh + `app.current_user` binding.
- `/home/zeus/projects/findthem/src/lib/supabase/server.ts` — server client honoring per-request session.
- `/home/zeus/projects/findthem/src/lib/anthropic/agent-loop.ts` — bounded tool-use loop, cross-tenant guard.
- `/home/zeus/projects/findthem/src/modules/ai-agent/tool-registry.ts` — central tool aggregation + Zod validation.
- `/home/zeus/projects/findthem/src/modules/contacts/repo.ts` — search query (trigram + GIN), bulk import.
- `/home/zeus/projects/findthem/db/migrations/0001_iam.sql` + `db/policies/profiles.sql` — RLS policy template reused by every later migration.
- `/home/zeus/projects/findthem/db/migrations/0005_agenda_events.sql` — partial unique indexes against double-booking.
- `/home/zeus/projects/findthem/db/migrations/0008_analytics_views.sql` — anonymity-threshold-enforced views.

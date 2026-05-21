# findthem

Multi-role professional-network CRM with AI-driven contact enrichment, NL search, agendas, events, and startup/investor matchmaking.

## Stack

- **Next.js 15** App Router · React 19 · TypeScript strict
- **Supabase** (Postgres + RLS + Auth)
- **Anthropic Claude** (Sonnet + Haiku, prompt caching, tool-use agent loop)
- **ShadCN** + Radix + Tailwind
- **TanStack Query** + react-hook-form + Zod
- **pnpm** + Node 20 LTS

## Getting started

```bash
pnpm install
cp .env.example .env             # fill in Supabase + Anthropic keys
pnpm supabase:start              # local Supabase via supabase CLI
pnpm db:migrate                  # apply migrations
pnpm dev                         # http://localhost:9002
```

## Architecture

Modular monolith — code lives in `src/modules/<module>/` with `schema.ts`, `repo.ts`, `actions.ts`, `tools.ts`, `queries.ts`, `components/`. RLS is enabled on every tenant-scoped table; `src/middleware.ts` binds `app.current_user` per request.

See `./PLAN.md` for the full implementation plan (M0–M14).

## Scripts

| Script | What |
|---|---|
| `pnpm dev` | Next dev on port 9002 (Turbopack) |
| `pnpm build` / `pnpm start` | Production build / start |
| `pnpm typecheck` | `tsc --noEmit` |
| `pnpm lint` | Next/ESLint |
| `pnpm test` | Vitest unit tests |
| `pnpm test:rls` | RLS integration tests against a Supabase test project |
| `pnpm test:e2e` | Playwright |
| `pnpm db:migrate` | `supabase db push` |
| `pnpm db:reset` | Reset local DB |
| `pnpm db:gen-types` | Regenerate `database.types.ts` |

## Conventions

- kebab-case folders, named exports.
- Conventional commits (`feat(contacts): ...`).
- Day-safe dates: agenda/event `day_date` stored as `T12:00:00.000Z`; `start_time` lives in a separate `TEXT` column.
- All AI prompts in the `prompt_templates` table — editing copy never requires a redeploy.

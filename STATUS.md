# findthem — status

**Last touched:** 2026-05-22

**Current state:** M4 (CSV import wizard) **complete and browser-verified** — happy path walked through end-to-end with `samples/sample-contacts.csv` (12 rows, mixed-case headers). Also added `src/app/global-error.tsx` after the dev overlay flagged "missing required error components"; root `error.tsx` can't catch root-layout errors, so Next was refusing to render the real error.

Tests: 17/17 passing. `pnpm build` green; `pnpm typecheck` clean.

**Next action:** Start M5 (Claude agent core) — see CLAUDE.md M5 scope: tool registry, `/api/ai/chat` SSE stream, enrichment tools. Recommend kicking that off in a fresh chat opened inside this folder so M5 starts with a clean context window.

**Blocked on / open questions:**
- **Companies UI never shipped** (carry-over from M3). `src/modules/companies/` is empty; CLAUDE.md still claims "M3 ✓ Contacts + Companies CRUD". Either build it or update CLAUDE.md.
- `set_current_user` SQL function in 0001 is dead code — drop in a future cleanup migration.
- 0003+0004+0005 are patches over 0001/0002; consider folding back for fresh-DB bootstraps.
- Signup is not atomic — orphan `auth.users` row if `profiles` insert fails. Cleanup in error path.
- No admin user is seeded; `/admin/approvals` unreachable until someone is promoted via SQL.
- M4 v1 has no email-based dedupe — duplicate emails will be inserted as separate rows.

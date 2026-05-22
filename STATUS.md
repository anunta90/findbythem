# findthem — status

**Last touched:** 2026-05-22

**Current state:** M4 (CSV import wizard) implemented. New route `/contacts/import` with a 4-step client wizard (upload → map → preview → commit). Reuses the existing `bulkImportContactsAction`. Entry points added: `/contacts` header, `/contacts` empty state, and `/dashboard`. Auto-mapping heuristic covers common synonyms (`firstname`/`first name`/`given name` → `first_name`, etc). Per-row validation via the existing `contactFormSchema`. Cap is 5,000 rows / 5 MB; no dedupe in v1.

Tests: 17/17 passing (added 14 new tests for parse, mapping, validate). `pnpm build` is green; `pnpm typecheck` is clean. Also fixed four pre-existing `any` annotations in `src/modules/contacts/repo.ts` that were blocking `pnpm build` lint.

**Not yet verified in-browser** — the wizard needs a real CSV upload to confirm the happy path end-to-end. M3's browser verification was multi-user RLS; M4's still pending.

**Next action:** Open `/contacts/import` with a small test CSV (5–10 rows) and walk through upload → map → preview → commit. Confirm a contact-name like "John Doe" appears in `/contacts` afterward and is RLS-scoped to the importing user. Once that's confirmed, M4 is closed and M5 (Claude agent core) is next.

**Blocked on / open questions:**
- **Companies UI never shipped** (carry-over from M3). `src/modules/companies/` is empty; CLAUDE.md still claims "M3 ✓ Contacts + Companies CRUD". Either build it or update CLAUDE.md.
- `set_current_user` SQL function in 0001 is dead code — drop in a future cleanup migration.
- 0003+0004+0005 are patches over 0001/0002; consider folding back for fresh-DB bootstraps.
- Signup is not atomic — orphan `auth.users` row if `profiles` insert fails. Cleanup in error path.
- No admin user is seeded; `/admin/approvals` unreachable until someone is promoted via SQL.
- M4 v1 has no email-based dedupe — duplicate emails will be inserted as separate rows.

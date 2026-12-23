# TECHSTUFF AI FACTORY - PHASE 5 REPORT

Date: 2026-12-12 (local)
Branch: `main` (HEAD `08cce10` at inspection; local uncommitted changes present)
Scope: Phase 4 blocker verification + safe Phase 5 hardening/groundwork (no production deploy/config changes, no workflow activation, no destructive cleanup)

## Executive verdict
**CONDITIONAL GO** (local code/groundwork).  
**NO-GO** for production cutover / full Neon Auth production-readiness claim.

Phase 4 bridge/migration groundwork is real and locally verified. Production readiness remains blocked by owner-approved Neon Auth config, real-provider E2E evidence, SQLite->Postgres runtime cutover, and n8n signed integration validation.

## Phase 4 claimed vs actually verified

| Phase 4 claim | Actual verification (evidence) | Status |
|---|---|---|
| Neon Auth bridge endpoint added (`POST /api/v1/ai/auth/neon/session`) | Present in `server/app.mjs`; `loginLimiter` + `requireSameOrigin`; verifies Neon JWT via JWKS (`server/neonAuth.mjs`); rejects missing token 401, bad/invalid token 401, unverified email 403 (code + endpoint smoke) | VERIFIED |
| Additive identity migration 005 preserves legacy auth/accounts | `server/migrations/005_platform_identity_neon_auth.sql` exists; temp-copy test on backup DB: applies after 004, preserves workspace id/email/name/password_hash, preserves session with `auth_provider='legacy'`, rerun skipped by migration runner | VERIFIED (temp DB) |
| Legacy auth preserved | Legacy `/api/v1/ai/auth/register|login|logout|me` remain; `npm run build` PASS; `npm run test:api` PASS (21/21) | VERIFIED |
| Neon Auth provisioned/config inspected | Neon CLI (read-only): project `icy-bread-91888443`, branch `production` (`br-empty-bonus-bekzqbix`), Better Auth enabled; email/password enabled; OTP verification method; `require_verification=false`; `send_email_on_sign_up=false`; shared email provider; trusted domains none; allow_localhost true | VERIFIED (CLI) |
| Env alignment for Neon Auth runtime | `.env.local` (gitignored) has `VITE_NEON_AUTH_URL`, `NEON_AUTH_BASE_URL`, `NEON_AUTH_JWKS_URL` set and aligned (name/boolean match only; values not printed). `.env.example` documents vars + optional `NEON_AUTH_ISSUER`/`NEON_AUTH_AUDIENCE`. Frontend reads only `VITE_NEON_AUTH_URL`. | PARTIALLY RESOLVED (local; deploy env unverified) |
| Real-provider E2E auth | Not executed against real Neon Auth/provider flows | BLOCKED |
| Postgres schema/migration scripts prepared | `server/migrations_pg/001_initial_platform.sql`, `server/dbPostgres.mjs`, `scripts/migrate-sqlite-to-postgres.mjs` exist | VERIFIED (artifacts) |
| Postgres runtime cutover | Not wired; runtime still SQLite (`server/index.mjs` -> `createApp` -> `server/db.mjs`). Safe guard added: `DB_PROVIDER!=sqlite` fails fast with clear message. | VERIFIED BLOCKED (guard added) |
| WF13 atomic claim fix | SQL pattern/docs only (`docs/TECHSTUFF_WF13_ATOMIC_CLAIM.sql`); no workflow patch published | VERIFIED BLOCKED |
| n8n live signed E2E/callback validation | Not executed | BLOCKED |

## Blocker-by-blocker status

| # | Blocker | Status | Evidence |
|---|---|---|---|
| 1 | Neon Auth runtime config | **PARTIALLY RESOLVED** | Local `.env.local` contains aligned `VITE_NEON_AUTH_URL`/`NEON_AUTH_BASE_URL`/`NEON_AUTH_JWKS_URL` (values not printed). `.env.example` updated. Frontend uses only `VITE_NEON_AUTH_URL`. Rebuild/restart required after env changes; deployment env not verified. |
| 2 | Neon Auth production config (owner approval) | **NEEDS OWNER APPROVAL** | Neon CLI: trusted domains none; verification not enforced (`require_verification=false`, `send_email_on_sign_up=false`); reset/session policy permissive (`revoke_sessions_on_reset=false`); shared email provider; allow_localhost true. No config changes made. |
| 3 | Real-provider E2E auth evidence | **VERIFIED BLOCKED** | No live provider E2E. Local evidence only: endpoint smoke (missing token 401, bad token 401, mismatched origin 403); temp-DB bridge logic (unverified 403; deterministic link; legacy password hash preserved; same-email different-subject 409; same-subject different-email 409; ownership transfer 409; bridged session resolves with `auth_provider='neon_auth'`). Missing real matrix: register/duplicate/verify/login/invalid/login/logout/reset/persistence/expiry/protected routes/workspace isolation/existing-account compatibility/mobile. |
| 4 | SQLite active / no Postgres cutover | **VERIFIED BLOCKED** | Local DB (`data/techstuff.sqlite`) schema_migrations: 001-003 only; no AI tables; 004/005 not applied locally. Runtime is SQLite-only. Added `DB_PROVIDER` guard in `server/index.mjs` to fail fast for non-sqlite until async adapter/cutover exists. Postgres assets exist but no schema apply/data migration/reconciliation/runtime cutover. |
| 5 | n8n integration blocked | **VERIFIED BLOCKED** | No live validation this pass. Prior verified blockers remain: WF01/WF12 HMAC creds missing, WF02-10 LLM creds unverified, N8N secret parity unverified, no signed E2E callback flow. n8n MCP namespace not available in-session. |
| 6 | WF13 not atomic | **VERIFIED BLOCKED** | `docs/TECHSTUFF_WF13_ATOMIC_CLAIM.sql` exists (pattern only). No draft/published workflow patch; requires DB-backed runtime/cutover + controlled workflow update. |
| 7 | Outbox test rows cleanup (IDs 1-10) | **NEEDS OWNER APPROVAL** | Not deleted/modified. Prior report identified 10 test rows (IDs 1-10) in n8n `ts_callback_outbox`; cleanup requires approved n8n DB access/tooling. |
| 8 | MCP/Code Mode availability drift | **PARTIALLY RESOLVED** | `tools.opencode.list_mcp_resources()` returned empty in-session; no `neon`/`n8n` Code Mode tool namespace exposed. Used Neon CLI read-only fallback for auth inspection. |

## Phase 5 safe implementation completed
- `server/index.mjs`: added `DB_PROVIDER` startup guard. Default `sqlite` unchanged; non-sqlite fails fast with explicit message pointing to `docs/TECHSTUFF_DATABASE_CUTOVER.md` (prevents accidental broken partial cutover).
- Re-verified bridge hardening already in code (no weakening): JWKS signature verification; issuer default = `NEON_AUTH_BASE_URL` (optional `NEON_AUTH_ISSUER`/`NEON_AUTH_AUDIENCE`); exp/nbf enforced by `jwtVerify`; verified-email required; deterministic subject/email linking; 409 on identity/workspace ownership conflicts; no ownership transfer; legacy password hash preserved; rate-limited + same-origin; HttpOnly/SameSite=Lax/Secure cookie.
- Re-verified auth UX routing/guards exist: `/auth`, `/login`, `/signup` routes and protected dashboard guard in `src/App.tsx`; visible Sign In/Get Started/account menu in `src/components/layout/SiteHeader.tsx`; Neon flow only when `VITE_NEON_AUTH_URL` configured, else legacy fallback (`src/pages/ai/AiAuthPage.tsx`).
- Re-verified local env alignment (names/boolean match only; no values printed).

## Files changed (Phase 5 pass)
- `server/index.mjs` (safe DB_PROVIDER guard)
- `TECHSTUFF_AI_PHASE4_REPORT.md` (env-alignment addendum)
- `TECHSTUFF_AI_PHASE5_REPORT.md` (this report)

Uncommitted pre-existing/user-requested items (not changed by this pass): `package.json`, `package-lock.json` (npm install requested by user), `hello.ts` leftover, `.env.local` (gitignored).

## DB backup / migration test evidence
- Backup: `backups/auth-migration-20261212-165648/techstuff.sqlite` (SHA256 `6E8F7332B2201231BFE7C77ED442DC6E14CA66965D34DBBA667E952AA346FADD`, matches `data/techstuff.sqlite`).
- Read-only local DB state: `schema_migrations` = 001-003 only; no AI tables; 004/005 not applied.
- Temp-copy migration test (real migration files on DB copy): 001 skipped, 002-004 applied, legacy workspace/session seeded, 005 applied. Result: workspace id/email/name/password_hash preserved; `owner_user_id` added nullable; session preserved with `auth_provider='legacy'`; rerun skipped. **PASS**.
- Temp DB bridge logic test (real `server/aiFactory.mjs`): unverified 403; linked existing workspace (password hash preserved); deterministic relink; same-email different-subject 409; same-subject different-email 409; ownership transfer 409; bridged session resolves with `auth_provider='neon_auth'`. **PASS**.

## Auth architecture (before / after)
- **Before:** custom SQLite workspace auth only (scrypt password), no Neon bridge, no identity mapping table.
- **After (safe current state):** legacy auth remains active/default. Neon Auth frontend activates only when `VITE_NEON_AUTH_URL` is configured; bridge verifies Neon JWT (JWKS sig + issuer/exp/nbf + verified email) then maps/links identity to existing workspace and issues local TechStuff session. Additive `platform_users` mapping; no ownership transfer; no legacy removal; SQLite remains runtime source of truth.

## Security findings
- **Mitigated in code:** unverified-email claim blocked; issuer enforcement (configurable/defaulted); deterministic conflict-safe linking; no ownership transfer; rate limit + same-origin; server-side hashed sessions; HttpOnly/SameSite/Lax/Secure cookies.
- **Residual/pre-existing:** `requireSameOrigin` allows missing `Origin` header (pre-existing; mitigated by SameSite and bearer-token requirement on bridge but should be reviewed). No JWT jti replay store (limited by token validity/signature). Provider verification not enforced (`require_verification=false`) so server bridge must remain strict. Trusted domains not configured.
- **Operational:** deployment env unverified; no real-provider E2E; SQLite still active.

## Exact tests/commands run
- `npm run build` — PASS
- `npm run test:api` — PASS (21 tests, 3 suites, 0 fail)
- `git status --short` / `git log --oneline -5` — inspected
- Read-only local DB migration-state inspection (temp script, `node:sqlite`) — PASS
- Temp-copy migration apply test (001-005 on backup copy) — PASS
- Temp DB bridge logic test (real `server/aiFactory.mjs`) — PASS
- Endpoint smoke (temp app): missing token 401, bad token 401, mismatched origin 403 — PASS
- Neon CLI read-only: `neon neon-auth status/config email-password get/plugins list/domain list` — PASS (no secrets printed)

## What still needs owner approval
- Configure Neon Auth trusted domains and verification/reset/session policy for production.
- Set/verify deployment env vars and rebuild/redeploy.
- Run real-provider isolated-account E2E matrix (desktop/mobile) after config.
- Apply Postgres schema/data migration to Neon and perform controlled DB runtime cutover (async adapter required).
- Wire n8n HMAC creds/secret parity and run signed E2E callback tests.
- Patch/publish WF13 atomic-claim fix (draft-only until approved).
- Delete/cleanup n8n outbox test rows IDs 1-10.

## Safe next commands (no secrets)
```powershell
# Local verification
npm run build
npm run test:api

# Read-only Neon Auth checks
neon neon-auth status
neon neon-auth config email-password get
neon neon-auth domain list

# Safe local migration test (copy DB to temp first; do not touch production)
# apply server/migrations/*.sql to temp copy and verify row counts/IDs/sessions

# After owner approval only:
# - set production env vars (VITE_NEON_AUTH_URL / NEON_AUTH_* / APP_ORIGIN / TRUST_PROXY)
# - configure Neon Auth trusted domains + verification/reset policy
# - apply server/migrations_pg/001_initial_platform.sql to Neon
# - run scripts/migrate-sqlite-to-postgres.mjs
# - implement async Postgres runtime adapter before DB_PROVIDER=postgres cutover
```

## Final verdict
**CONDITIONAL GO** for safe Phase 5 groundwork/local readiness.  
**NO-GO** for production cutover or full Neon Auth production-readiness claim until owner-approved Neon Auth config + real-provider E2E + DB runtime cutover + n8n signed integration validation are completed.
## Addendum - Local end-to-end integration verification (2026-12-12)

Executed against a temp copy of data/techstuff.sqlite using the real createApp() server (local HTTP, no production changes):

- Server startup on temp DB applied pending migrations automatically:  04_ai_agent_factory.sql and  05_platform_identity_neon_auth.sql applied (confirmed by schema_migrations and presence of i_workspaces/platform_users tables).
- GET /api/health => 200 ok.
- Legacy register POST /api/v1/ai/auth/register => 201 + session cookie.
- Duplicate register same email => 409.
- GET /api/v1/ai/auth/me with session cookie => 200 (correct workspace email).
- Protected route without auth GET /api/v1/agent-builds => 401; GET /api/v1/ai/agents => 401.
- Logout POST /api/v1/ai/auth/logout => 200; /me after logout => 401.
- Invalid login => 401; valid login => 200 + cookie; /me after login => 200.
- Neon bridge POST /api/v1/ai/auth/neon/session missing token => 401; bad token => 401; request without Origin header reached auth rejection (401) due pre-existing missing-Origin same-origin behavior (risk noted; no secret leakage).
- Workspace isolation (two registered workspaces): each authenticated user received 200 with only own empty gent-builds/gents lists (count 0 / count 0), unauthenticated blocked.

**Not verified (blocked):** real Neon Auth provider E2E (sign-up/OTP verification/reset/live session with trusted domains), real n8n signed webhook/callback E2E, Postgres runtime cutover, mobile browser UX on real device.

## Addendum - n8n end-to-end integration verification (read-only, 2026-12-12)

Verified via n8n MCP (read-only; no workflow changes/publish/execute):

- All 14 workflows in folder 9rKQLVG9g9emSAOT (project 5Pyi9ZaCu2aqxdcw) are **inactive** (ctive:false, 
ot_published, no active version). Confirmed by search_workflows.
- WF01  1 - TechStuff AI Request Receiver (DZMv6a1bleEVtkBF): contains Verify Request Signature/Compare Signature/Signature Valid?/Respond 401 Unauthorized and Sign Received Body (Crypto) nodes, but no attached credentials (creds:[] on nodes). Draft logic present; credential wiring/secret parity still unverified.
- WF12 12 - TechStuff AI Callback Handler (RuDysb18aa9Ou4td): contains Sign Payload (Crypto) and callback send nodes; no attached credentials. Draft logic present.
- WF13 13 - Agent Build Recovery Handler (7I9EYFv7BuNVIdBJ): schedule/error-trigger recovery flow present (Get Pending Callbacks -> Select Due Callbacks -> Retry Callback; stalled build timeout path). No atomic DB claim/transaction node visible in node list; remains **not atomic** (race-risk) as previously reported.
- WF14 14 - Agent Factory Monitoring (WEt4huxevd0YA8I): monitoring flow present (Build Health Report -> Needs Attention? -> Flag Failed Run).
- Data table 	s_callback_outbox (TZOGA7ZBtG2pxv6S, project 5Pyi9ZaCu2aqxdcw) still contains 10 test rows (IDs 1-10) with statuses delivered/pending/pending/pending/failed/failed/dead/dead/failed/rejected; not modified.

**n8n E2E status:** NOT VERIFIED end-to-end (no credentials/secret parity, no signed live callback flow, workflows inactive). Read-only state verification only.

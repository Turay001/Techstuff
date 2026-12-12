# TechStuff Security Review (Phase 4)

## Scope reviewed
- Existing server auth (admin sessions + AI workspace sessions)
- AI build submission + n8n webhooks
- Neon provisioning/config artifacts
- New Phase 4 foundation modules (Postgres/Neon Auth/Object Storage)

## Positive controls (verified in code)
- HMAC signature verification uses raw request body (`req.rawBody`) and constant-time compare (`server/aiFactory.mjs`, `server/app.mjs`).
- n8n webhook secret required for callback acceptance (`N8N_CALLBACK_SECRET`).
- AI build submit signs raw JSON body with `N8N_WEBHOOK_SECRET`.
- Idempotency/dedupe exists for AI build requests and webhook events (`idempotency_key`, `ai_webhook_events.dedupe_key`).
- Session cookies are HttpOnly/SameSite; Secure in secure-cookie mode.
- Basic rate limiting on upload/submit/login endpoints.
- Same-origin checks for admin mutation and AI auth/build mutation routes.
- `.env`/`.env.local` ignored by git; DB/backups ignored.

## Findings / gaps (open)
1. **Neon Auth not integrated (High):** app still uses custom AI workspace password auth; shared Neon Auth requirement not met.
2. **Server-side RBAC/workspace isolation not migrated to Neon identity (High):** current checks are based on legacy workspace session model.
3. **SQLite still primary DB (High for Phase 4 objective):** no Postgres cutover; no migration reconciliation evidence.
4. **WF13 not atomic (High):** recovery overlap guard is static-data only; needs DB conditional claim/transaction (SQL pattern drafted in `docs/TECHSTUFF_WF13_ATOMIC_CLAIM.sql`).
5. **Webhook replay window on callbacks (Medium):** callbacks verify signature but do not enforce timestamp freshness window.
6. **Secrets/config parity unknown (High):** n8n Crypto credentials and `N8N_WEBHOOK_SECRET`/`N8N_CALLBACK_SECRET` parity not configured/verified.
7. **Object storage app integration missing (Medium):** private bucket provisioned; no authorized upload/download/delete routes implemented.
8. **No live signed E2E evidence (High):** no controlled invalid/duplicate/race/retry callback tests executed.

## Secret handling
- No secrets committed. `.env.local` contains provisioned values and must remain uncommitted.
- `opencode.json` is sensitive and gitignored.
- Do not print or log DB URLs, JWKS secrets, AWS keys, n8n tokens.

## Recommendations before GO
- Complete Neon Auth + server-side session/JWT verification and role/workspace enforcement.
- Migrate/cut over DB with reconciliation and rollback test.
- Implement atomic WF13 claim in real Postgres-backed outbox.
- Configure n8n secrets/credentials and run signed E2E failure/race matrix.
- Add callback timestamp/replay policy if supported by contract.

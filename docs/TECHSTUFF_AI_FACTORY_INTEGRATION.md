# TechStuff AI Factory Integration (Phase 4)

## Current integration (preserved)
- AI Factory is integrated into existing TechStuff app/routes (`/ai/*`, `/dashboard/ai/*`) and existing Express backend (`/api/v1/ai/*`, `/api/v1/agent-builds*`).
- Build request contract remains `agent.build.requested` with HMAC-SHA256 signed raw JSON when secret configured.
- Callback endpoints preserved:
  - `/api/v1/webhooks/n8n/progress`
  - `/api/v1/webhooks/n8n/completion`
  - `/api/v1/webhooks/n8n/failure`
- Backend verifies raw-body HMAC signatures for callbacks; dedupe/idempotency handled via DB constraints/event records.

## Phase 4 foundation added (no runtime cutover)
- Neon Postgres schema drafted for full shared platform (`server/migrations_pg/001_initial_platform.sql`).
- Postgres pool/migration helpers (`server/dbPostgres.mjs`).
- SQLite->Postgres migration script (`scripts/migrate-sqlite-to-postgres.mjs`).
- Neon Auth server verification helper (`server/neonAuth.mjs`).
- Neon Object Storage helper (`server/objectStorage.mjs`).
- Migration plan/security/cutover docs.

## Compatibility status
- Existing AI factory routes and UI remain functional on SQLite baseline (tests/build pass).
- n8n workflows remain inactive/unpublished.
- No production cutover performed.

## Remaining work to complete Phase 4
- Switch server data access to Postgres (async) or controlled adapter across platform modules.
- Replace/bridge AI workspace custom auth with Neon Auth shared identity + server-side RBAC/workspace isolation.
- Add authorized object storage endpoints/UI for knowledge files.
- Implement WF13 atomic claim against real Postgres outbox table.
- Execute signed E2E build/callback matrix and reconciliation evidence.

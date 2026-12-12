# TechStuff Database Migration Plan (Phase 4)

**Date:** 2026-12-12  
**Scope:** Shared TechStuff.tech platform DB (not AI-only)  
**Source (current):** SQLite `data/techstuff.sqlite` (`node:sqlite`, synchronous)  
**Target:** Neon PostgreSQL (project `icy-bread-91888443`, branch `production`)  
**Rollback source:** SQLite DB + backup remain until verified cutover

## 1. Audit summary (evidence)
- DB engine: `server/db.mjs` opens SQLite via `node:sqlite` `DatabaseSync`, enables WAL/FK/busy timeout, applies SQL migrations from `server/migrations/`.
- Migrations present:
  - `001_product_requests.sql` (admin users/sessions, product requests, attachments, notes, status events, notifications)
  - `002_contact_requests.sql` (contact/journey requests, attachments, notifications)
  - `003_contact_request_admin.sql` (contact notes/status events)
  - `004_ai_agent_factory.sql` (ai workspaces/sessions/agents/versions/build requests/build steps/webhook events)
- Direct SQLite usage is widespread and synchronous (`db.prepare(...).get/all/run`, transactions in service layer) across: `server/app.mjs`, `server/service.mjs`, `server/journeyService.mjs`, `server/aiFactory.mjs`, `server/auth.mjs`.

## 2. Table inventory / mapping (SQLite -> PostgreSQL)
| SQLite table | Postgres table | Key mapping notes |
|---|---|---|
| `schema_migrations` | `schema_migrations` | same purpose; `applied_at` becomes `TIMESTAMPTZ` |
| `admin_users` | `admin_users` | `INTEGER PK` -> `BIGINT GENERATED ALWAYS AS IDENTITY`; `is_active` int -> boolean; unique email case-insensitive index |
| `admin_sessions` | `admin_sessions` | token hash PK preserved; timestamps -> `TIMESTAMPTZ`; FK to admin_users |
| `product_requests` | `product_requests` | IDs preserved during migration; `product_context` text JSON -> `JSONB`; money numeric; timestamps -> `TIMESTAMPTZ` |
| `request_attachments` | `request_attachments` | text PK preserved; FK to product_requests |
| `request_notes` | `request_notes` | identity PK; FK to product_requests/admin_users |
| `status_events` | `status_events` | identity PK; FK to product_requests/admin_users |
| `notifications` | `notifications` | identity PK; status check preserved |
| `contact_requests` | `contact_requests` | `values_json` -> `JSONB`; journey/status checks preserved |
| `contact_request_attachments` | `contact_request_attachments` | text PK preserved |
| `contact_request_notifications` | `contact_request_notifications` | identity PK |
| `contact_request_notes` | `contact_request_notes` | identity PK |
| `contact_request_status_events` | `contact_request_status_events` | identity PK |
| `ai_workspaces` | `ai_workspaces` | preserved; `is_active` bool; add nullable `owner_user_id` FK to `platform_users` for Neon Auth mapping |
| `ai_workspace_sessions` | `ai_workspace_sessions` | preserved for rollback compatibility during cutover |
| `ai_agents` | `ai_agents` | text PK preserved; JSON columns -> `JSONB`; `is_template` bool |
| `ai_agent_versions` | `ai_agent_versions` | text PK preserved; JSON -> `JSONB` |
| `ai_agent_build_requests` | `ai_agent_build_requests` | text PK preserved; `request_payload_json` -> `JSONB`; `retryable` bool |
| `ai_agent_build_steps` | `ai_agent_build_steps` | identity PK; `output_json` -> `JSONB`; unique(build_request_id, stage) preserved |
| `ai_webhook_events` | `ai_webhook_events` | text PK preserved; `payload_json` -> `JSONB`; unique dedupe_key preserved |

## 3. New shared-platform tables (Phase 4)
- `platform_users`: maps Neon Auth user (`neon_auth_user_id`, email) to shared TechStuff identity/role; used to link AI workspaces and future platform modules.
- `storage_objects`: private object metadata (workspace/owner, bucket, key, checksum, purpose, status).

## 4. Migration safety / backup
- Pre-migration backup required (completed for Phase 4): timestamped copy of `data/techstuff.sqlite` (+WAL/SHM when present), size+SHA256 recorded.
- No destructive operation on SQLite. No table drops. No production cutover without verification.
- Migration script: `scripts/migrate-sqlite-to-postgres.mjs` (upsert-based, preserves IDs, reports per-table counts/failures, resets identity sequences).
- Postgres schema: `server/migrations_pg/001_initial_platform.sql`.

## 5. Reconciliation checks (required before cutover)
For every table:
- SQLite row count == Postgres row count (or explained delta)
- sample ID/PK parity checks
- FK integrity checks (orphans = 0)
- JSON parse/shape sanity checks (`product_context`, `values_json`, AI JSON fields)
- unique keys preserved (`submission_key`, `idempotency_key`, `dedupe_key`, emails, slugs)
- auth/workspace ownership mapping review (`ai_workspaces.owner_email` / `owner_user_id`)

## 6. Cutover prerequisites (blocking)
- Postgres schema applied successfully on Neon.
- Data migrated and reconciled.
- App DB access layer supports Postgres with transaction handling (or controlled dual-mode with explicit provider).
- Neon Auth integrated and server-side RBAC/workspace isolation verified.
- Webhook HMAC verification still passes against raw body.
- Build/tests pass and controlled E2E pass.
- Rollback procedure documented and tested on staging/local.

## 7. Known risks / blockers
- **Major blocker:** existing code uses synchronous `node:sqlite` API everywhere; full runtime cutover requires async Postgres repository/service adaptation (high regression risk).
- Identity mapping must not merge distinct users by name; email+Neon Auth subject is the safe key.
- Existing AI workspace passwords are legacy; Neon Auth becomes target, but migration/linking must preserve access safely.
- WF13 recovery atomic claim must move to Postgres conditional update/transaction (not staticData lock) before relying on recovery.
- No production secrets/credential changes or workflow activation without approval.

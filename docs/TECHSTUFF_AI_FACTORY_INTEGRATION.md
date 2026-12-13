# TechStuff AI Factory Integration (Phase 4)

## Current integration (preserved)
- AI Factory is integrated into existing TechStuff app/routes (`/ai/*`, `/dashboard/ai/*`) and existing Express backend (`/api/v1/ai/*`, `/api/v1/agent-builds*`).
- Build request contract remains `agent.build.requested` with HMAC-SHA256 signed raw JSON when the external factory is enabled.
- Callback endpoints preserved:
  - `/api/v1/webhooks/n8n/progress`
  - `/api/v1/webhooks/n8n/completion`
  - `/api/v1/webhooks/n8n/failure`
- Backend verifies raw-body HMAC signatures for callbacks; dedupe/idempotency handled via DB constraints/event records.

## Build path: local first, n8n gated
- `submitBuildToN8n` in `server/aiFactory.mjs` chooses the path. The external factory only runs when **all** of these are true:
  - `N8N_FACTORY_ENABLED` is truthy (`1`/`true`/`yes`/`on`)
  - `N8N_AGENT_FACTORY_WEBHOOK_URL` is set
  - `N8N_WEBHOOK_SECRET` is set
  - `APP_ORIGIN` is an HTTPS URL (callbacks must be signed over HTTPS)
- In every other case the built-in local builder runs. It advances the persisted build through the same stage list, saves a real agent, and records an evaluation with `mode: local_readiness_check`.
- The switch exists because the n8n evaluation stage currently errors. Without it, a deployment that has the webhook URL and secrets configured would send builds into the failing path.
- Retrying a failed/cancelled build uses the same gate.

### Local builder contract
- Deterministic: no external calls, no LLM dependency.
- Output includes instructions, capabilities, tools, guardrails, knowledge status, deployment channels, and evaluation.
- `provenance.generator = techstuff_local_builder`, so local output is distinguishable from n8n output.

## Category contract
- Canonical categories live in `CATEGORY_OPTIONS` (`src/lib/aiApi.ts`) and `CATEGORY_DEFINITIONS` (`server/aiFactory.mjs`).
- The server accepts legacy TechStuff category names and normalises them before validation and before any n8n submission (for example `education` → `education_tutor`).
- Unknown categories are rejected with `422` / `INVALID_CATEGORY`.
- The marketplace seed and filters use the same canonical set.

## n8n contract (published workflows)
- All workflows 01–14 are published and active.
- Request receiver `01` (`DZMv6a1bleEVtkBF`):
  - HMAC-SHA256 over the exact raw body (`x-techstuff-signature: sha256=<hex>`)
  - ±5 minute timestamp window, constant-time compare, fail closed
  - loads `intake_hmac_secret` from `ts_factory_config`
  - validates TechStuff build/workspace IDs and category aliases
  - rejects callback hosts outside `allowed_callback_domains` and rejects non-HTTPS callbacks
- Callback handler `12` (`RuDysb18aa9Ou4td`):
  - signs the exact callback body with `callback_hmac_secret`
  - loads the secret from `ts_factory_config`
  - records delivery state in its outbox and retries with backoff
- Signing nodes use **Crypto node v1**. Crypto v2 requires a stored HMAC credential, and this project has none (and MCP cannot create credentials). Crypto v1 reads the secret from the config row, so no secret is hardcoded in node JSON.
- Code nodes must not use `new URL()`; the sandbox has no WHATWG `URL` global. Callback URLs are validated with a strict HTTPS regex instead.

## Environment

```
N8N_FACTORY_ENABLED=false
N8N_AGENT_FACTORY_WEBHOOK_URL=
N8N_WEBHOOK_SECRET=
N8N_CALLBACK_SECRET=
```

- Default deployment: leave everything blank/false; builds use the local builder and complete.
- `N8N_CALLBACK_SECRET` must match `callback_hmac_secret` in n8n; `N8N_WEBHOOK_SECRET` must match `intake_hmac_secret`.
- `render.yaml` sets `N8N_FACTORY_ENABLED=false` and leaves the secrets for the dashboard.
- `.env.example` documents the same switch.

## Verification evidence
- Signed intake matrix against the production webhook: bad signature `401`; valid signature + legacy category `202`; unknown category `400 INVALID_CATEGORY`; untrusted host `400 UNTRUSTED_CALLBACK`; `http` callback `400`.
- Callback signing: WF12 test execution `50` produced a signature that matched an independently computed HMAC.
- Live callbacks: execution `26` sent progress and failure callbacks to `https://techstuff.tech` and got HTTP 200. **Caveat:** the production host currently serves the static site for `/api/*`, so that 200 came from the static host, not the Express webhook. Confirm the Node service is live before treating callback delivery as verified.
- Local builder: `tests/ai.test.mjs` passes 3/3.

## Phase 4 foundation added (no runtime cutover)
- Neon Postgres schema drafted for full shared platform (`server/migrations_pg/001_initial_platform.sql`).
- Postgres pool/migration helpers (`server/dbPostgres.mjs`).
- SQLite->Postgres migration script (`scripts/migrate-sqlite-to-postgres.mjs`).
- Neon Auth server verification helper (`server/neonAuth.mjs`).
- Neon Object Storage helper (`server/objectStorage.mjs`).
- Migration plan/security/cutover docs.

## Compatibility status
- Existing AI factory routes and UI remain functional on the SQLite baseline (tests/build pass).
- The external n8n path is published but disabled by default because `10 Test Agent` currently errors (`EVALUATION_ERROR`, 0/14 tests).
- No production cutover performed.

## Remaining work to complete Phase 4
- Serve the app from the Express/Node Render service (or a separate Node service with `/api/*` routed to it). The live domain is still a static Render site, so `/api/*` does not reach Express.
- Fix `10 Test Agent` so evaluation executes and returns a real pass/fail result.
- Re-run the signed E2E matrix after the evaluation fix: completion callback, duplicate event, unknown build, cancelled-vs-completed race, retry/5xx/429.
- Flip `N8N_FACTORY_ENABLED=true` only after a green n8n build completes with a completion callback.
- Switch server data access to Postgres (async) or controlled adapter across platform modules.
- Replace/bridge AI workspace custom auth with Neon Auth shared identity + server-side RBAC/workspace isolation.
- Add authorized object storage endpoints/UI for knowledge files.
- Implement WF13 atomic claim against real Postgres outbox table.

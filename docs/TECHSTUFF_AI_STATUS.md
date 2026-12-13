# TechStuff AI Agent Factory — Current Status

**Date:** 2026-12-13  
**Repo:** `C:\Users\Turay\Desktop\Techstuff` (branch `main`)  
**n8n project:** Alimamy Turay (`5Pyi9ZaCu2aqxdcw`) — `https://aturay.app.n8n.cloud`  
**Overall verdict:** **GO for agent creation in the app runtime** (built-in local builder is the default). **NO-GO for switching builds to n8n** until the evaluation stage succeeds. **Production hosting still needs the Express service**: `techstuff.tech` currently answers `/api/*` from the static site (see below).

## Executive summary
- Agent creation no longer gets stuck at `queued`. `submitBuildToN8n` falls back to a deterministic built-in local builder whenever the external factory is disabled, unconfigured, missing a secret, or `APP_ORIGIN` is not HTTPS. The local builder runs the full stage list and saves a real agent + evaluation.
- The external factory is now gated by **`N8N_FACTORY_ENABLED` (default `false`)**. Setting the n8n webhook URL and secrets is not enough on its own; the switch must be explicitly enabled.
- All n8n workflows **01–14 are published and active**, including the request receiver, every stage workflow, the callback handler, recovery, and monitoring.
- Signed intake and signed callbacks are verified end to end against the production webhook. The n8n chain runs through all stages, but the evaluation stage currently errors, so production stays on the local builder.
- Categories are canonicalised. Legacy TechStuff names such as `education` are accepted and normalised (e.g. `education_tutor`), and unknown categories are rejected with `INVALID_CATEGORY`.

## Runtime behaviour

### Build path selection
`server/aiFactory.mjs` → `submitBuildToN8n(db, build, { enabled, webhookUrl, secret, appOrigin })`

| Condition | Result |
|---|---|
| `N8N_FACTORY_ENABLED` is not truthy | Local builder (`reason: disabled`) |
| Webhook URL missing | Local builder (`reason: not_configured`) |
| Webhook secret missing | Local builder (`reason: missing_secret`) |
| `APP_ORIGIN` is not HTTPS | Local builder (`reason: insecure_callback_origin`) |
| All of the above present | Signed request to n8n |

The same gate is applied to build creation and to retrying a failed/cancelled build (`server/app.mjs`).

### Local builder
- Stages: receive → analyse → design → instructions → tools → knowledge → safety → validate → evaluate → compose.
- Produces a saved agent with instructions, capabilities, tool manifest, guardrails, knowledge status, deployment channels, and an evaluation record.
- Provenance is marked `techstuff_local_builder` / `local_readiness_check` so local and n8n output are distinguishable.

### Categories
- Canonical list lives in `CATEGORY_OPTIONS` (`src/lib/aiApi.ts`) and `CATEGORY_DEFINITIONS` (`server/aiFactory.mjs`).
- Legacy labels are mapped server-side, so old requests keep working.
- Validation runs before submission, so an unsupported category fails fast with `INVALID_CATEGORY` rather than producing a broken build.

## n8n workflow inventory (published)

| # | Workflow | ID | Live version ID |
|---|---|---|---:|
| 01 | TechStuff AI Request Receiver | `DZMv6a1bleEVtkBF` | `3f04d65b-a08f-4e54-ac9b-2c2cba6d13be` |
| 02 | Agent Requirements Analyser | `8QhAZPI59kAgIWap` | `4ffc5ed0-2116-4ec0-93a3-42ebe19d1ed1` |
| 03 | Agent Architecture Designer | `HcOOIuSEOImNULIX` | `e6a46556-e722-4ce2-9fdd-6c28109f8d76` |
| 04 | Agent Instruction Generator | `G8JxZAP0EAG5VGB5` | `1823f101-c04e-4337-a6c7-bfd68c233689` |
| 05 | Agent Tool Selector | `FwONX5n6GoayuyEX` | `ce880098-1d2d-42e6-860b-debb600f5ea2` |
| 06 | Agent Knowledge Designer | `7fUNlfrzour6lOo8` | `0684d66c-1385-4425-97b0-cf9fb7e5c53c` |
| 07 | Agent Safety Validator | `qpsMwi0AA7WsFv8b` | `bce6c6b6-4e89-4ba8-a580-5ad75209db22` |
| 08 | Agent Specification Validator | `4OtYxwUd2VOkRKaL` | `8602a1b2-3d58-4be3-9bd0-88b08ed7ab53` |
| 09 | Agent Evaluation Generator | `rPTDRfgj7xKmx20r` | `c4e14992-37b5-44ed-bf9b-91f19d88b2e7` |
| 10 | Agent Testing Engine | `k7ADL95EgTdrTcEO` | `c3330c6e-819d-4b24-a390-7edeea062318` |
| 11 | Agent Specification Composer | `H2gqKIXb3mSPXldU` | `5a4e2777-2c2c-4b2c-a4a3-d2d66a719e29` |
| 12 | TechStuff AI Callback Handler | `RuDysb18aa9Ou4td` | `2757e96e-d1ce-4979-b972-369f9f0f186d` |
| 13 | Agent Build Recovery Handler | `7I9EYFv7BuNVIdBJ` | `f3f9f48a-31fc-4e0a-af5f-b7ded0031853` |
| 14 | Agent Factory Monitoring | `vWEt4huxevd0YA8I` | `d0c04d0e-ff29-4bd6-a986-5bb41325a637` |

## Security model (live-verified)

### Inbound request signing (TechStuff → n8n)
- HMAC-SHA256 over the exact raw JSON body, sent as `x-techstuff-signature: sha256=<hex>`.
- WF01 verifies the signature **before** validation, enforces a ±5 minute timestamp window, and fails closed.
- Verification order: receive → verify format/timestamp → load intake secret → Crypto HMAC → constant-time compare → validate → register.

### Callback signing (n8n → TechStuff)
- WF12 signs the exact callback body with `callback_hmac_secret`.
- TechStuff verifies the raw body with `N8N_CALLBACK_SECRET` (falling back to `N8N_WEBHOOK_SECRET`), constant-time.
- Delivery is idempotent via event IDs; WF12 records delivered/failed state in its outbox.

### Crypto node version
- Signing uses **Crypto node v1**. Crypto v2 requires a stored credential for HMAC, and this n8n project has no credentials and the MCP server cannot create them. Crypto v1 accepts the secret as a parameter sourced from `ts_factory_config`, so no secret is copied into node JSON.
- `ts_factory_config` holds `intake_hmac_secret`, `callback_hmac_secret`, `allowed_callback_domains` (`techstuff.tech`), supported categories, and related factory settings.

### Callback URL validation
- n8n Code nodes do not expose the WHATWG `URL` global. Both WF01 and WF12 parse callback URLs with a strict HTTPS regex and reject embedded credentials and hosts outside `allowed_callback_domains`. Do not reintroduce `new URL()` in Code nodes.

## Tests executed (evidence)

| Test | Result | Evidence |
|---|---|---|
| Local builder creates a saved agent | Pass | `tests/ai.test.mjs` (3/3) |
| `npm run build` / TypeScript | Pass | `tsc --noEmit -p tsconfig.app.json` clean |
| WF01 bad signature | `401 INVALID_SIGNATURE` | production webhook |
| WF01 valid signature + legacy `education` | `202` accepted, normalised to `education_tutor` | execution `26` |
| WF01 unknown category | `400 INVALID_CATEGORY` | production webhook |
| WF01 untrusted callback host | `400 UNTRUSTED_CALLBACK` | production webhook |
| WF01 `http` callback | `400 UNTRUSTED_CALLBACK` | production webhook |
| WF12 callback signing | HMAC matched independently computed value | test execution `50`, `3de40bde…03d5` |
| WF12 live delivery | progress + failure callbacks returned HTTP 200 | execution `26`, delivered to `techstuff.tech` |
| Full n8n stage chain | Runs all stages; evaluation errors | execution `26` |

## Known blocker: evaluation stage

The n8n chain completes analysis, design, instructions, tools, knowledge, safety, validation, evaluation generation, testing, and callback delivery, but `10 Test Agent` returns:

- `status: "error"`
- `tests_total: 14`, `tests_passed: 0`, `tests_failed: 14`, `tests_errored: 14`
- `pass_rate: 0`
- failure callback `EVALUATION_ERROR` / "The evaluation suite could not be executed completely"

Because of this, production must keep `N8N_FACTORY_ENABLED=false` and use the local builder. The failure callback still arrives, so progress/retry UX is exercised.

## Production hosting check (2026-12-13)

`https://techstuff.tech` and `https://techstuff-3ri1.onrender.com` both respond to API paths with the static site, not the Express app:

- `GET /api/health` → `200 text/html` (the SPA `index.html`), not the JSON health response.
- `GET /api/v1/ai/marketplace` → `200 text/html`.
- `POST /api/v1/webhooks/n8n/progress` → `200` with an empty body, not the signed-callback handler.
- `POST /api/v1/ai/auth/register` → `200` with an empty body.

`render.yaml` declares a `runtime: node` web service with `startCommand: npm start`, `healthCheckPath: /api/health`, and a persistent disk. The live service appears to have been created from the dashboard as a static site (the earlier `render.yaml` revision used `runtime: static`), and existing dashboard-created services do not pick up Blueprint changes automatically.

Until the Render service is converted (or a separate web service is created and `/api/*` is routed to it):

- AI agent creation, auth, marketplace, builds, product requests, and admin APIs are not reachable in production.
- n8n callbacks receive a static-site response, so the earlier "HTTP 200" delivery does not prove the Express webhook handled them.

Dashboard steps: set the service Runtime to **Node**, build `npm ci && npm run build`, start `npm start`, health check `/api/health`, attach the persistent disk at `/var/data`, and set `APP_ORIGIN=https://techstuff.tech` plus the n8n variables. If the static site must stay, create a second Node web service and add a rewrite/proxy for `/api/*` to it.

## Deployment settings

```
N8N_FACTORY_ENABLED=false
N8N_AGENT_FACTORY_WEBHOOK_URL=
N8N_WEBHOOK_SECRET=
N8N_CALLBACK_SECRET=
```

- Leave all four unset/false for the reliable local builder.
- To test the n8n path, set all four, point `APP_ORIGIN` at an HTTPS deployment, and accept that builds will fail at evaluation until that stage is fixed.
- `render.yaml` declares `N8N_FACTORY_ENABLED=false` and leaves the secrets for the dashboard.
- `.env.example` documents the same switch.

## Remaining work

1. Fix `10 Test Agent` so the evaluation suite executes and returns pass/fail instead of `status: "error"`.
2. Re-run the signed E2E matrix after that fix: completion callback, duplicate event, unknown build, cancelled-vs-completed race, retry/5xx/429.
3. Flip `N8N_FACTORY_ENABLED=true` only after a green n8n build reaches `completed` with a completion callback.
4. WF13 still uses a best-effort overlap lock; it is not an atomic claim. WF12 dedupe remains the second guard.

# TechStuff AI Agent Factory — Current Status

**Date:** 2026-12-12  
**Repo:** `C:\Users\Turay\Desktop\Techstuff` (branch `main`, synced with `origin/main` @ `22742d0`)  
**n8n project:** Alimamy Turay (`5Pyi9ZaCu2aqxdcw`) — `https://aturay.app.n8n.cloud`  
**Overall verdict:** **CONDITIONAL NO-GO** for production publish/live E2E (draft fixes in place; live integration blocked).

## Executive summary
- Existing TechStuff AI foundation is in code (`22742d0`): server-side n8n submission, raw-body HMAC callback verification, build progress/callback endpoints, AI UI pages.
- n8n factory workflows (01-14) exist but are **all draft/inactive (not published)**.
- Phase 1 workflow fixes were applied as minimal drafts: WF12 callback signing/body-contract fix, WF13 overlap mitigation, WF14 failed/dead/rejected alert visibility.
- This continuation added a **WF01 HMAC intake verification chain** (draft) to align inbound auth with TechStuff’s signed request contract.
- No live signed E2E run was executed. No credentials are configured in n8n. Test outbox rows remain because MCP row-delete is unavailable.

## Workflow inventory (actual)
All workflows inactive/draft.

| # | Workflow | ID | Version ID | Updated (UTC) |
|---|---|---:|:---:|---|
| 01 | TechStuff AI Request Receiver | `DZMv6a1bleEVtkBF` | `36c14548-d3e8-4a39-95fd-a45ad0c0a246` | 2026-12-12T08:00:20.094Z |
| 02 | Agent Requirements Analyser | `8QhAZPI59kAgIWap` | `4ffc5ed0-2116-4ec0-93a3-42ebe19d1ed1` | 2026-12-12T06:09:36.258Z |
| 03 | Agent Architecture Designer | `HcOOIuSEOImNULIX` | `e6a46556-e722-4ce2-9fdd-6c28109f8d76` | 2026-12-12T06:09:36.258Z |
| 04 | Agent Instruction Generator | `G8JxZAP0EAG5VGB5` | `1823f101-c04e-4337-a6c7-bfd68c233689` | 2026-12-12T06:09:36.258Z |
| 05 | Agent Tool Selector | `FwONX5n6GoayuyEX` | `ce880098-1d2d-42e6-860b-debb600f5ea2` | 2026-12-12T06:09:36.258Z |
| 06 | Agent Knowledge Designer | `7fUNlfrzour6lOo8` | `0684d66c-1385-4425-97b0-cf9fb7e5c53c` | 2026-12-12T06:09:36.258Z |
| 07 | Agent Safety Validator | `qpsMwi0AA7WsFv8b` | `bce6c6b6-4e89-4ba8-a580-5ad75209db22` | 2026-12-12T06:09:36.258Z |
| 08 | Agent Specification Validator | `4OtYxwUd2VOkRKaL` | `8602a1b2-3d58-4be3-9bd0-88b08ed7ab53` | 2026-12-12T06:09:36.258Z |
| 09 | Agent Evaluation Generator | `rPTDRfgj7xKmx20r` | `c4e14992-37b5-44ed-bf9b-91f19d88b2e7` | 2026-12-12T06:09:36.258Z |
| 10 | Agent Testing Engine | `k7ADL95EgTdrTcEO` | `c3330c6e-819d-4b24-a390-7edeea062318` | 2026-12-12T06:09:36.258Z |
| 11 | Agent Specification Composer | `H2gqKIXb3mSPXldU` | `5a4e2777-2c2c-4b2c-a4a3-d2d66a719e29` | 2026-12-12T06:09:36.258Z |
| 12 | TechStuff AI Callback Handler | `RuDysb18aa9Ou4td` | `bc48b500-d1f8-4b73-ac98-0a0e37ed4253` | 2026-12-12T07:51:35.627Z |
| 13 | Agent Build Recovery Handler | `7I9EYFv7BuNVIdBJ` | `f3f9f48a-31fc-4e0a-af5f-b7ded0031853` | 2026-12-12T07:44:45.453Z |
| 14 | Agent Factory Monitoring | `vWEt4huxevd0YA8I` | `d0c04d0e-ff29-4bd6-a986-5bb41325a637` | 2026-12-12T07:44:05.166Z |

## What changed (drafts only)

### WF01 — TechStuff AI Request Receiver (auth aligned)
- Replaced mismatched static `headerAuth` with explicit HMAC verification (n8n webhook node has no native HMAC mode).
- Webhook: `authentication=none`, `responseMode=responseNode`, `rawBody=true`.
- Added nodes: `Verify Request Signature` (format + timestamp/replay window + canonical body), `Sign Received Body` (Crypto v2 HMAC SHA256, **credential required**), `Compare Signature` (constant-time compare, fail-closed), `Signature Valid?`, `Respond 401 Unauthorized`.
- Preserved request schema and downstream flow. No new header/signing format.
- Limitation: raw-byte verification uses `rawBody` when surfaced; fallback is `JSON.stringify(body)` which matches current TechStuff signing.

### WF12 — TechStuff AI Callback Handler
- Fixed signing to exact raw callback body (`signing_input = body`) so HMAC matches TechStuff raw-body verification.
- Removed broken unused Send Callback HTTP generic-auth config.
- Still requires Crypto HMAC credential/secret for `Sign Payload`.

### WF13 — Agent Build Recovery Handler
- Added overlap guard (staticData lock, 4-minute window) and stricter pending/due selection.
- **Not atomic:** no conditional row-claim/compare-and-swap in current n8n Data Table interface. Lock is mitigation only; WF12 dedupe remains second guard.

### WF14 — Agent Factory Monitoring
- Monitors `pending` + `dead/failed/rejected` (previously missed `failed`).
- Alert report includes sanitized details; fingerprint dedupe suppresses unchanged repeats.
- `Flag Failed Run` is intentional to surface alert state as execution failure.

## Dependency map (01-11 + callbacks)
- **01 Receiver/Orchestrator (`DZMv6a1bleEVtkBF`)**: webhook intake -> HMAC verify -> config load -> validate/dedupe/register (`ts_build_ledger`) -> 202 -> stage chain -> callbacks.
- **Stage chain:** 02 `8QhAZPI59kAgIWap` (requirements) -> 03 `HcOOIuSEOImNULIX` (architecture) -> 04 `G8JxZAP0EAG5VGB5` (instructions) -> 05 `FwONX5n6GoayuyEX` (tool selection, registry-clamped) -> 06 `7fUNlfrzour6lOo8` (knowledge) -> 07 `qpsMwi0AA7WsFv8b` (safety) -> 08 `4OtYxwUd2VOkRKaL` (deterministic validation) -> 09 `rPTDRfgj7xKmx20r` (evaluation cases) -> 10 `k7ADL95EgTdrTcEO` (testing/scoring) -> 11 `H2gqKIXb3mSPXldU` (spec composer).
- **Callbacks:** WF01/WF13 call **12 `RuDysb18aa9Ou4td`** for signed progress/completion/failure delivery to TechStuff.
- **Recovery:** WF01 error workflow = **13 `7I9EYFv7BuNVIdBJ`**.
- **Monitoring:** **14 `vWEt4huxevd0YA8I`** scheduled audit/alert.

## Contract checks (evidence-based)
- **TechStuff outbound signing:** HMAC-SHA256 over raw JSON body, `x-techstuff-signature: sha256=<hex>` (`server/aiFactory.mjs`).
- **TechStuff callback verification:** raw-body HMAC, constant-time compare, accepts `N8N_CALLBACK_SECRET || N8N_WEBHOOK_SECRET` (`server/aiFactory.mjs` / `server/app.mjs`).
- **WF01 intake:** now enforces same HMAC contract (draft) + timestamp replay window.
- **WF12 callback:** signs exact raw JSON body (draft fix).
- **Sample agent contract (code-level only):** customer-support/website_widget supported by config; required registry tools exist; WF11 spec includes required fields (name/description/category/version, instructions, model profile, capabilities, tools+permissions, knowledge, guardrails, deployment, evaluation, provenance); WF01/WF12 completion payload shape matches TechStuff callback consumer. **Not live-validated.**

## Tests executed (actual)
| Test | Result | Evidence |
|---|---|---|
| WF01-14 / config / tables / credentials audit | Completed | n8n MCP inspection |
| WF14 manual alert-path run | Alert detected; execution errored by design at `Flag Failed Run` | Execution `20` (`vWEt4huxevd0YA8I`, 2026-12-12T07:46:44Z, manual) |
| WF12 historical executions inspected | Not live delivery proof (old error + pinned simulation) | Executions `4`, `17` |
| WF01 live signature accept/reject | Not run | blocked by missing credential/publish/test setup |
| Real E2E / race / idempotency / invalid-schema / unknown-build | Not run | blocked |

## Current data / cleanup state
`ts_callback_outbox` still contains **only the 10 confirmed test rows** (no deletion performed):
`#1 ::final` (rejected), `#2 TEST_exh:agent.build.progress:requirements` (dead), `#3 TEST_dead:agent.build.completed:final` (dead), `#4 TEST_failed:agent.build.failed:final` (failed), `#5 TEST_401:agent.build.failed:final` (failed), `#6 TEST_403:agent.build.failed:final` (failed), `#7 TEST_429:agent.build.progress:architecture` (pending), `#8 TEST_500:agent.build.progress:requirements` (pending), `#9 TEST_tmo:agent.build.progress:requirements` (pending), `#10 TEST_ok:agent.build.completed:final` (delivered).

`ts_build_ledger` has 0 rows.

## Blockers
1. **No n8n credentials configured** (`list_credentials` empty). WF01/WF12 Crypto HMAC nodes require a configured secret credential.
2. **Secret parity not configured/verified:** TechStuff `N8N_WEBHOOK_SECRET` / `N8N_CALLBACK_SECRET` must match the corresponding n8n HMAC secrets.
3. **WF13 concurrency not atomic** (no conditional claim/transaction in current Data Table interface).
4. **Test outbox rows not deletable via MCP**; manual approved deletion + re-query required.
5. **No live signed E2E** (invalid/missing signature, duplicate, unknown build, invalid schema, cancelled/completed race, retry path) executed.
6. **LLM credentials for WF02-10 unverified** (required for real factory run).

## Required manual steps (exact)
1. Create n8n Crypto HMAC credential in project `5Pyi9ZaCu2aqxdcw` with the shared secret (do not paste secret into nodes).
2. Attach credential to WF01 `Sign Received Body` and WF12 `Sign Payload`.
3. Set TechStuff env: `N8N_AGENT_FACTORY_WEBHOOK_URL`, `N8N_WEBHOOK_SECRET`, `N8N_CALLBACK_SECRET` (and confirm public origin/callback host). Ensure secret parity for each HMAC exchange.
4. Keep WF01 on explicit HMAC verification (no static headerAuth). Confirm `ts_factory_config.allowed_callback_domains` covers the TechStuff callback host.
5. Delete only `ts_callback_outbox` rows 1-10 (IDs/event_ids listed above) via approved n8n UI/DB admin path; do not truncate; re-query to confirm only those rows removed.
6. Run controlled signed tests (before publish): valid/invalid/missing/old signature, duplicate event, unknown build, invalid schema, cancelled-vs-completed race, retry/5xx/429. Capture n8n execution IDs and TechStuff webhook-event rows.
7. Only after green: decide publish for WF12/13/14 and WF01 deliberately.

## Recommendation
**Do not publish yet.** Complete credential wiring + manual test-row cleanup + controlled signed test matrix, then make a publish decision based on real execution evidence.

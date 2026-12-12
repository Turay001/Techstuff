# TechStuff Neon Auth Implementation (Phase 4)

## Status
**PARTIAL / NOT CUT OVER.** Neon Auth is provisioned and verified enabled on the target Neon branch, but the TechStuff application runtime is not yet switched to Neon Auth.

## Provisioning evidence (sanitized)
- Neon project: `icy-bread-91888443` (org `org-sweet-tooth-07195249`), branch `production` (`br-empty-bonus-bekzqbix`).
- `neon deploy` (2026-12-12): utilized Postgres, Neon Auth, Object Storage; private `uploads` bucket applied; env var names pulled into `.env.local`.
- `neon neon-auth status`: provider `better_auth`, Auth enabled, base URL/JWKS URL present (values not recorded here).

## App integration added in repo (foundation)
- `server/neonAuth.mjs`: server-side Neon Auth config/JWKS verification helper (`jose` `createRemoteJWKSet` + `jwtVerify`) and bearer token extraction.
- `.env.example`: includes `NEON_AUTH_BASE_URL`, `NEON_AUTH_JWKS_URL`, `VITE_NEON_AUTH_URL`, `NEON_AUTH_COOKIE_SECRET` placeholders.
- `server/migrations_pg/001_initial_platform.sql`: includes `platform_users` mapping table (`neon_auth_user_id` unique, email unique) for shared platform identity.

## Target architecture (required before cutover)
1. Frontend uses Neon Auth (Better Auth) client for register/login/logout/session/reset-password on shared TechStuff auth UX (no separate AI-only auth system).
2. Backend verifies Neon Auth session/JWT server-side (JWKS) and resolves a `platform_users` record.
3. `ai_workspaces` are linked to `platform_users` (`owner_user_id`) by verified email/subject; no name-based merges.
4. All protected AI routes authorize by verified platform identity + workspace ownership (server-side). Client-supplied IDs are never trusted.
5. Admin/staff roles remain server-side (`platform_users.role` / existing admin model) and enforced per endpoint.

## Not yet implemented (blocking)
- No frontend Neon Auth UI wiring (`/ai/auth` still uses existing custom workspace auth).
- No backend route middleware switched to Neon Auth sessions.
- No account linking/migration execution for existing AI workspace owners/admin users.
- No end-to-end tests for register/verify/login/logout/password reset/session expiry with real Neon Auth.

## Security notes
- Do not expose Neon secrets in frontend bundle; only publishable/base URL vars belong in `VITE_*`.
- Keep server-side verification mandatory for protected APIs.
- Preserve HMAC webhook verification and do not weaken auth checks to pass tests.

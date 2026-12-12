# TechStuff Database Cutover (Phase 4)

## Status
**NOT EXECUTED.** SQLite remains the active runtime DB. PostgreSQL migration/cutover not completed.

## Preconditions (must all pass before cutover)
- [ ] Postgres schema applied to Neon (`server/migrations_pg/001_initial_platform.sql`).
- [ ] SQLite backup verified (timestamped copy + SHA256).
- [ ] `scripts/migrate-sqlite-to-postgres.mjs` executed successfully.
- [ ] Reconciliation report shows matching counts / explained deltas for all tables.
- [ ] FK integrity and JSON validity checks passed.
- [ ] App DB layer supports Postgres for all active modules (async-safe) or a controlled adapter with parity tests.
- [ ] Neon Auth integrated and server-side RBAC/workspace isolation verified.
- [ ] AI build callbacks (progress/completion/failure) verified with HMAC against raw body on Postgres-backed app.
- [ ] WF13 uses atomic DB claim (no staticData-only lock).
- [ ] Build + API tests + controlled E2E pass.
- [ ] Rollback drill completed locally/staging.

## Controlled cutover steps (when ready)
1. Freeze writes (maintenance window) / disable build submission temporarily.
2. Backup SQLite and record checksum.
3. Apply Postgres migrations.
4. Run SQLite->Postgres migration script.
5. Run reconciliation + FK/unique checks.
6. Set `DB_PROVIDER=postgres` and `DATABASE_URL` in target environment (no secret commit).
7. Start app and run smoke tests (auth, product requests, contact requests, AI marketplace, AI builds, callbacks).
8. Verify new rows land in Postgres only.
9. Keep SQLite read-only backup for rollback window.

## Rollback
1. Set `DB_PROVIDER=sqlite` (or previous env config).
2. Point `DB_FILE`/`DATA_DIR` to preserved SQLite backup.
3. Restart app.
4. Confirm health/login/core flows.
5. Do **not** delete SQLite backup or migrated Postgres data; investigate delta before retry.

## Current blocker
Primary blocker is code-level: existing server uses synchronous `node:sqlite` calls across services/routes. Full runtime cutover requires async Postgres-compatible data access refactor (or a complete adapter) with regression testing.

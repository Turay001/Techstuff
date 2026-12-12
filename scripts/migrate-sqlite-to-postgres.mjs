#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import pg from 'pg'

/**
 * Safe-ish SQLite -> Postgres migration for TechStuff shared platform.
 * - Does NOT delete SQLite.
 * - Requires DATABASE_URL.
 * - Requires Postgres schema already applied (run applyPostgresMigrations / SQL).
 * - Uses upserts where possible; reports counts.
 *
 * Usage:
 *   DB_FILE=./data/techstuff.sqlite DATABASE_URL=... node scripts/migrate-sqlite-to-postgres.mjs
 */
const { Pool } = pg
const dbFile = path.resolve(process.env.DB_FILE || './data/techstuff.sqlite')
const databaseUrl = process.env.DATABASE_URL
if (!databaseUrl) throw new Error('DATABASE_URL is required')
if (!fs.existsSync(dbFile)) throw new Error(`SQLite DB not found: ${dbFile}`)

const sqlite = new DatabaseSync(dbFile)
const pool = new Pool({ connectionString: databaseUrl, ssl: { rejectUnauthorized: true } })

function rows(table) { return sqlite.prepare(`SELECT * FROM ${table}`).all() }
function countSqlite(table) { return Number(sqlite.prepare(`SELECT COUNT(*) as c FROM ${table}`).get().c) }
async function countPg(table) { const r = await pool.query(`SELECT COUNT(*)::int AS c FROM ${table}`); return r.rows[0].c }

const tableOrder = [
  'admin_users','admin_sessions','product_requests','request_attachments','request_notes','status_events','notifications',
  'contact_requests','contact_request_attachments','contact_request_notifications','contact_request_notes','contact_request_status_events',
  'ai_workspaces','ai_workspace_sessions','ai_agents','ai_agent_versions','ai_agent_build_requests','ai_agent_build_steps','ai_webhook_events'
]

const report = { dbFile, startedAt: new Date().toISOString(), tables: {}, errors: [] }

function bool(v) { return v === 1 || v === true || v === '1' }
function jsonb(v, fallback) {
  if (v == null || v === '') return fallback
  if (typeof v === 'object') return v
  try { return JSON.parse(v) } catch { return fallback }
}

async function upsert(table, cols, row, conflict) {
  const values = cols.map((c) => row[c])
  const params = cols.map((_, i) => `$${i + 1}`)
  const updates = cols.filter((c) => !conflict.includes(c)).map((c) => `${c}=EXCLUDED.${c}`)
  const sql = `INSERT INTO ${table} (${cols.join(',')}) VALUES (${params.join(',')})
    ON CONFLICT (${conflict.join(',')}) DO ${updates.length ? `UPDATE SET ${updates.join(',')}` : 'NOTHING'}`
  await pool.query(sql, values)
}

try {
  for (const t of tableOrder) {
    const srcCount = countSqlite(t)
    report.tables[t] = { sqlite: srcCount, postgres_before: await countPg(t), migrated: 0, failed: 0 }
  }

  for (const r of rows('admin_users')) {
    try { await upsert('admin_users', ['id','email','name','password_hash','role','is_active','created_at','updated_at'],
      { ...r, email: String(r.email).toLowerCase(), is_active: bool(r.is_active) }, ['id']); report.tables.admin_users.migrated++ } catch(e){ report.tables.admin_users.failed++; report.errors.push({table:'admin_users', id:r.id, error:e.message}) }
  }
  for (const r of rows('admin_sessions')) {
    try { await upsert('admin_sessions', ['token_hash','user_id','expires_at','created_at','last_seen_at','ip','user_agent'], r, ['token_hash']); report.tables.admin_sessions.migrated++ } catch(e){ report.tables.admin_sessions.failed++; report.errors.push({table:'admin_sessions', id:r.token_hash, error:e.message}) }
  }
  for (const r of rows('product_requests')) {
    try { await upsert('product_requests', ['id','reference_number','client_name','organization','email','phone','whatsapp','location','product_categories','product_name','product_description','brand_preference','preferred_brand','specifications','product_context','quantity','product_condition','estimated_budget','currency','delivery_timeline','additional_requirements','contact_preference','sourcing_details','quotation_amount','quotation_currency','quotation_notes','status','consent_at','submission_key','source','created_at','updated_at'],
      { ...r, product_context: jsonb(r.product_context, {}) }, ['id']); report.tables.product_requests.migrated++ } catch(e){ report.tables.product_requests.failed++; report.errors.push({table:'product_requests', id:r.id, error:e.message}) }
  }
  for (const t of ['request_attachments','request_notes','status_events','notifications']) {
    const cols = {
      request_attachments:['id','request_id','draft_token','original_name','stored_name','mime_type','size_bytes','checksum_sha256','created_at'],
      request_notes:['id','request_id','author_id','author_name','body','created_at'],
      status_events:['id','request_id','from_status','to_status','note','changed_by','changed_by_name','created_at'],
      notifications:['id','request_id','channel','recipient','template','status','detail','created_at','sent_at'],
    }[t]
    for (const r of rows(t)) {
      try { await upsert(t, cols, r, [cols[0]]); report.tables[t].migrated++ } catch(e){ report.tables[t].failed++; report.errors.push({table:t, id:r[cols[0]], error:e.message}) }
    }
  }
  for (const r of rows('contact_requests')) {
    try { await upsert('contact_requests', ['id','journey','reference_number','full_name','organization','email','phone','contact_preference','location','subject','values_json','estimated_budget','currency','timeline','priority','status','consent_at','submission_key','source','created_at','updated_at'], { ...r, values_json: jsonb(r.values_json, {}) }, ['id']); report.tables.contact_requests.migrated++ } catch(e){ report.tables.contact_requests.failed++; report.errors.push({table:'contact_requests', id:r.id, error:e.message}) }
  }
  for (const t of ['contact_request_attachments','contact_request_notifications','contact_request_notes','contact_request_status_events']) {
    const cols = {
      contact_request_attachments:['id','request_id','draft_token','journey','original_name','stored_name','mime_type','size_bytes','checksum_sha256','created_at'],
      contact_request_notifications:['id','request_id','channel','recipient','template','status','detail','created_at','sent_at'],
      contact_request_notes:['id','request_id','author_id','author_name','body','created_at'],
      contact_request_status_events:['id','request_id','from_status','to_status','note','changed_by','changed_by_name','created_at'],
    }[t]
    for (const r of rows(t)) { try { await upsert(t, cols, r, [cols[0]]); report.tables[t].migrated++ } catch(e){ report.tables[t].failed++; report.errors.push({table:t, id:r[cols[0]], error:e.message}) } }
  }
  for (const r of rows('ai_workspaces')) {
    try { await upsert('ai_workspaces', ['id','name','owner_email','owner_name','password_hash','plan','is_active','created_at','updated_at'], { ...r, is_active: bool(r.is_active) }, ['id']); report.tables.ai_workspaces.migrated++ } catch(e){ report.tables.ai_workspaces.failed++; report.errors.push({table:'ai_workspaces', id:r.id, error:e.message}) }
  }
  for (const r of rows('ai_workspace_sessions')) {
    try { await upsert('ai_workspace_sessions', ['token_hash','workspace_id','expires_at','created_at','last_seen_at','ip','user_agent'], r, ['token_hash']); report.tables.ai_workspace_sessions.migrated++ } catch(e){ report.tables.ai_workspace_sessions.failed++; report.errors.push({table:'ai_workspace_sessions', id:r.token_hash, error:e.message}) }
  }
  for (const r of rows('ai_agents')) {
    try { await upsert('ai_agents', ['id','workspace_id','slug','name','description','category','status','visibility','is_template','pricing_json','capabilities_json','tools_json','integrations_json','specification_json','guardrails_json','current_version_id','created_at','updated_at'], { ...r, is_template: bool(r.is_template), pricing_json: jsonb(r.pricing_json, {}), capabilities_json: jsonb(r.capabilities_json, []), tools_json: jsonb(r.tools_json, []), integrations_json: jsonb(r.integrations_json, []), specification_json: jsonb(r.specification_json, {}), guardrails_json: jsonb(r.guardrails_json, {}) }, ['id']); report.tables.ai_agents.migrated++ } catch(e){ report.tables.ai_agents.failed++; report.errors.push({table:'ai_agents', id:r.id, error:e.message}) }
  }
  for (const r of rows('ai_agent_versions')) {
    try { await upsert('ai_agent_versions', ['id','agent_id','version','specification_json','evaluation_json','status','source_build_id','created_at'], { ...r, specification_json: jsonb(r.specification_json, {}), evaluation_json: jsonb(r.evaluation_json, {}) }, ['id']); report.tables.ai_agent_versions.migrated++ } catch(e){ report.tables.ai_agent_versions.failed++; report.errors.push({table:'ai_agent_versions', id:r.id, error:e.message}) }
  }
  for (const r of rows('ai_agent_build_requests')) {
    try { await upsert('ai_agent_build_requests', ['id','workspace_id','requested_by','request_payload_json','status','current_stage','progress_message','n8n_execution_id','idempotency_key','result_agent_id','result_version_id','error_code','error_message','retryable','callback_last_event_at','created_at','updated_at','completed_at'], { ...r, request_payload_json: jsonb(r.request_payload_json, {}), retryable: bool(r.retryable) }, ['id']); report.tables.ai_agent_build_requests.migrated++ } catch(e){ report.tables.ai_agent_build_requests.failed++; report.errors.push({table:'ai_agent_build_requests', id:r.id, error:e.message}) }
  }
  for (const r of rows('ai_agent_build_steps')) {
    try { await upsert('ai_agent_build_steps', ['id','build_request_id','stage','status','message','output_json','started_at','completed_at','created_at'], { ...r, output_json: jsonb(r.output_json, {}) }, ['id']); report.tables.ai_agent_build_steps.migrated++ } catch(e){ report.tables.ai_agent_build_steps.failed++; report.errors.push({table:'ai_agent_build_steps', id:r.id, error:e.message}) }
  }
  for (const r of rows('ai_webhook_events')) {
    try { await upsert('ai_webhook_events', ['id','source','event_type','build_request_id','dedupe_key','payload_json','received_at','processed_at','process_status'], { ...r, payload_json: jsonb(r.payload_json, {}) }, ['id']); report.tables.ai_webhook_events.migrated++ } catch(e){ report.tables.ai_webhook_events.failed++; report.errors.push({table:'ai_webhook_events', id:r.id, error:e.message}) }
  }

  // reset sequences for identity columns
  const seqTables = ['admin_users','product_requests','request_notes','status_events','notifications','contact_requests','contact_request_notifications','contact_request_notes','contact_request_status_events','ai_workspaces','ai_agent_build_steps']
  for (const t of seqTables) {
    await pool.query(`SELECT setval(pg_get_serial_sequence($1,'id'), COALESCE((SELECT MAX(id) FROM ${t}), 1), true)`, [t]).catch(() => {})
  }

  for (const t of tableOrder) report.tables[t].postgres_after = await countPg(t)
  report.finishedAt = new Date().toISOString()
  console.log(JSON.stringify(report, null, 2))
} finally {
  sqlite.close()
  await pool.end()
}

import fs from 'node:fs'
import path from 'node:path'
import pg from 'pg'

const { Pool } = pg

/**
 * Neon/PostgreSQL pool for TechStuff platform (Phase 4 foundation).
 * Default runtime remains SQLite until controlled cutover is verified.
 */
export function openPostgresDatabase({ connectionString }) {
  if (!connectionString) throw new Error('DATABASE_URL is required for PostgreSQL mode.')
  const pool = new Pool({
    connectionString,
    ssl: { rejectUnauthorized: true },
    max: Number(process.env.PG_POOL_MAX || 10),
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
  })

  return {
    pool,
    async query(text, params = []) {
      return pool.query(text, params)
    },
    async close() {
      await pool.end()
    },
  }
}

export async function applyPostgresMigrations(pool, migrationsDir = path.join(import.meta.dirname, 'migrations_pg')) {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `)

  const files = fs.readdirSync(migrationsDir).filter((f) => f.endsWith('.sql')).sort()
  const appliedRes = await pool.query('SELECT version FROM schema_migrations')
  const applied = new Set(appliedRes.rows.map((r) => r.version))

  for (const file of files) {
    if (applied.has(file)) continue
    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8')
    const client = await pool.connect()
    try {
      await client.query('BEGIN')
      await client.query(sql)
      await client.query('INSERT INTO schema_migrations (version, applied_at) VALUES ($1, NOW())', [file])
      await client.query('COMMIT')
    } catch (error) {
      await client.query('ROLLBACK')
      throw new Error(`Postgres migration ${file} failed: ${error.message}`)
    } finally {
      client.release()
    }
  }
  return { applied: files.filter((f) => !applied.has(f)) }
}

export function getDbProvider() {
  return (process.env.DB_PROVIDER || 'sqlite').toLowerCase()
}

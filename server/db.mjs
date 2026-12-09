import fs from 'node:fs'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'

/**
 * Opens the SQLite database used by the product request desk, applies any
 * pending migrations, and returns helpers shared by the API modules.
 */
export function openDatabase({ dataDir, databaseFile }) {
  const resolvedDataDir = path.resolve(dataDir)
  const resolvedDbFile = path.resolve(databaseFile)
  fs.mkdirSync(resolvedDataDir, { recursive: true })
  fs.mkdirSync(path.join(resolvedDataDir, 'uploads'), { recursive: true })
  fs.mkdirSync(path.dirname(resolvedDbFile), { recursive: true })

  const db = new DatabaseSync(resolvedDbFile)
  db.exec('PRAGMA journal_mode = WAL;')
  db.exec('PRAGMA foreign_keys = ON;')
  db.exec('PRAGMA busy_timeout = 5000;')

  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version TEXT PRIMARY KEY,
      applied_at TEXT NOT NULL
    );
  `)

  const migrationsDir = path.join(import.meta.dirname, 'migrations')
  const files = fs
    .readdirSync(migrationsDir)
    .filter((file) => file.endsWith('.sql'))
    .sort()

  const applied = new Set(db.prepare('SELECT version FROM schema_migrations').all().map((row) => row.version))
  for (const file of files) {
    if (applied.has(file)) continue
    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8')
    db.exec('BEGIN IMMEDIATE;')
    try {
      db.exec(sql)
      db.prepare('INSERT INTO schema_migrations (version, applied_at) VALUES (?, ?)').run(file, new Date().toISOString())
      db.exec('COMMIT;')
    } catch (error) {
      db.exec('ROLLBACK;')
      throw new Error(`Migration ${file} failed: ${error.message}`)
    }
  }

  return {
    db,
    dataDir: resolvedDataDir,
    databaseFile: resolvedDbFile,
    uploadsDir: path.join(resolvedDataDir, 'uploads'),
    close() {
      db.close()
    },
  }
}

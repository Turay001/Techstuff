import fs from 'node:fs'
import path from 'node:path'

/**
 * Minimal .env loader for the API process. Render supplies real environment
 * variables in production; locally we read .env.local and .env without
 * overwriting values already provided by the shell.
 */
function loadEnvFile(root, name) {
  const file = path.join(root, name)
  if (!fs.existsSync(file)) return
  for (const rawLine of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const line = rawLine.trim()
    if (!line || line.startsWith('#')) continue
    const match = line.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/)
    if (!match) continue
    const [, key, rawValue] = match
    if (process.env[key] !== undefined) continue
    const value = rawValue.replace(/^(['"])(.*)\1$/, '$2')
    process.env[key] = value
  }
}

export function loadEnvironment(root = process.cwd()) {
  loadEnvFile(root, '.env.local')
  loadEnvFile(root, '.env')
}

export function readEnv(name, fallback = '') {
  const value = process.env[name]
  return value === undefined || value === '' ? fallback : value
}

export function readBooleanEnv(name, fallback = false) {
  const value = process.env[name]
  if (value === undefined || value === '') return fallback
  return ['1', 'true', 'yes', 'on'].includes(value.toLowerCase())
}

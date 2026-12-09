import crypto from 'node:crypto'
import { promisify } from 'node:util'

const scrypt = promisify(crypto.scrypt)
const SESSION_COOKIE = 'ts_request_session'
const SESSION_TTL_MS = 12 * 60 * 60 * 1000

export function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex')
}

export async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex')
  const derived = await scrypt(password, salt, 64)
  return `scrypt$${salt}$${derived.toString('hex')}`
}

export async function verifyPassword(password, stored) {
  const [scheme, salt, expectedHex] = String(stored ?? '').split('$')
  if (scheme !== 'scrypt' || !salt || !expectedHex) return false
  const derived = await scrypt(password, salt, 64)
  const expected = Buffer.from(expectedHex, 'hex')
  if (expected.length !== derived.length) return false
  return crypto.timingSafeEqual(expected, derived)
}

export function parseCookies(header) {
  const cookies = {}
  if (!header) return cookies
  for (const part of header.split(';')) {
    const index = part.indexOf('=')
    if (index === -1) continue
    const name = part.slice(0, index).trim()
    const value = part.slice(index + 1).trim()
    if (!name) continue
    try {
      cookies[name] = decodeURIComponent(value)
    } catch {
      // Ignore malformed cookie values instead of failing the request.
    }
  }
  return cookies
}

function cookieAttributes({ secure, maxAge }) {
  const attributes = ['Path=/', 'HttpOnly', 'SameSite=Lax']
  if (secure) attributes.push('Secure')
  if (maxAge !== undefined) attributes.push(`Max-Age=${Math.floor(maxAge / 1000)}`)
  return attributes.join('; ')
}

export function setSessionCookie(res, token, { secure }) {
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE}=${encodeURIComponent(token)}; ${cookieAttributes({ secure, maxAge: SESSION_TTL_MS })}`,
  )
}

export function clearSessionCookie(res, { secure }) {
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE}=; ${cookieAttributes({ secure, maxAge: 0 })}; Expires=Thu, 01 Jan 1970 00:00:00 GMT`,
  )
}

export function createSession(db, user, { ip, userAgent }) {
  const token = crypto.randomBytes(32).toString('base64url')
  const now = new Date()
  const expires = new Date(now.getTime() + SESSION_TTL_MS)
  db.prepare(
    `INSERT INTO admin_sessions (token_hash, user_id, expires_at, created_at, last_seen_at, ip, user_agent)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    hashToken(token),
    user.id,
    expires.toISOString(),
    now.toISOString(),
    now.toISOString(),
    ip ?? null,
    (userAgent ?? '').slice(0, 300),
  )
  return token
}

export function getAdminFromRequest(db, req) {
  const cookies = parseCookies(req.headers.cookie)
  const token = cookies[SESSION_COOKIE]
  if (!token) return null
  const tokenHash = hashToken(token)
  const row = db
    .prepare(
      `SELECT s.token_hash, s.expires_at, u.id, u.email, u.name, u.role, u.is_active
       FROM admin_sessions s
       JOIN admin_users u ON u.id = s.user_id
       WHERE s.token_hash = ?`,
    )
    .get(tokenHash)
  if (!row || !row.is_active) return null
  if (new Date(row.expires_at).getTime() <= Date.now()) {
    db.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').run(tokenHash)
    return null
  }
  db.prepare('UPDATE admin_sessions SET last_seen_at = ? WHERE token_hash = ?').run(
    new Date().toISOString(),
    tokenHash,
  )
  return {
    sessionTokenHash: tokenHash,
    id: Number(row.id),
    email: row.email,
    name: row.name,
    role: row.role,
  }
}

export function destroySession(db, req) {
  const cookies = parseCookies(req.headers.cookie)
  const token = cookies[SESSION_COOKIE]
  if (!token) return
  db.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').run(hashToken(token))
}

export function pruneSessions(db) {
  db.prepare('DELETE FROM admin_sessions WHERE expires_at <= ?').run(new Date().toISOString())
}

export async function createAdminUser(db, { email, name, password, role = 'admin' }) {
  const normalizedEmail = String(email ?? '').trim().toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    throw new Error('A valid admin email is required.')
  }
  if (!name || String(name).trim().length < 2) throw new Error('An admin name is required.')
  if (!password || String(password).length < 10) {
    throw new Error('Admin passwords must be at least 10 characters.')
  }
  if (!['admin', 'staff'].includes(role)) throw new Error('Role must be admin or staff.')
  const now = new Date().toISOString()
  const passwordHash = await hashPassword(String(password))
  db.prepare(
    `INSERT INTO admin_users (email, name, password_hash, role, is_active, created_at, updated_at)
     VALUES (?, ?, ?, ?, 1, ?, ?)
     ON CONFLICT(email) DO UPDATE SET
       name = excluded.name,
       password_hash = excluded.password_hash,
       role = excluded.role,
       is_active = 1,
       updated_at = excluded.updated_at`,
  ).run(normalizedEmail, String(name).trim(), passwordHash, role, now, now)
  return db.prepare('SELECT id, email, name, role FROM admin_users WHERE email = ?').get(normalizedEmail)
}

export async function ensureBootstrapAdmin(db, { email, name, password, role = 'admin' }) {
  const count = Number(db.prepare('SELECT COUNT(*) AS count FROM admin_users').get().count)
  if (count > 0 || !email || !password) return null
  return createAdminUser(db, { email, name: name || 'TechStuff Admin', password, role })
}

export { SESSION_COOKIE, SESSION_TTL_MS }

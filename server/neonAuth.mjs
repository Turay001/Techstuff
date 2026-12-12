import { createRemoteJWKSet, jwtVerify } from 'jose'
import { readEnv } from './env.mjs'

/**
 * Neon Auth (Better Auth) server-side token verification.
 * Uses NEON_AUTH_JWKS_URL to verify JWTs issued by Neon Auth.
 * This does NOT replace existing SQLite session auth until controlled cutover.
 */
export function getNeonAuthConfig() {
  const baseUrl = readEnv('NEON_AUTH_BASE_URL').replace(/\/+$/, '')
  const jwksUrl = readEnv('NEON_AUTH_JWKS_URL')
  const issuer = readEnv('NEON_AUTH_ISSUER').replace(/\/+$/, '') || baseUrl
  const audience = readEnv('NEON_AUTH_AUDIENCE')
  return { baseUrl, jwksUrl, issuer, audience, configured: Boolean(baseUrl && jwksUrl) }
}

let _jwks = null
let _jwksUrl = null
function getJwks(jwksUrl) {
  if (!_jwks || _jwksUrl !== jwksUrl) {
    _jwks = createRemoteJWKSet(new URL(jwksUrl))
    _jwksUrl = jwksUrl
  }
  return _jwks
}

export async function verifyNeonAuthToken(token) {
  const { jwksUrl, issuer, audience, configured } = getNeonAuthConfig()
  if (!configured) throw new Error('Neon Auth is not configured (NEON_AUTH_BASE_URL / NEON_AUTH_JWKS_URL).')
  const options = {
    issuer: issuer || undefined,
    audience: audience || undefined,
  }
  const { payload } = await jwtVerify(token, getJwks(jwksUrl), options)
  return payload
}

export function getBearerToken(req) {
  const header = String(req.headers?.authorization || '')
  const m = header.match(/^Bearer\s+(.+)$/i)
  return m ? m[1].trim() : null
}

export async function getNeonAuthUserFromRequest(req) {
  const token = getBearerToken(req)
  if (!token) return null
  try {
    const payload = await verifyNeonAuthToken(token)
    const sub = String(payload.sub || '')
    const email = String(payload.email || '').toLowerCase()
    const emailVerified = payload.email_verified === true
    if (!sub || !email) return null
    return {
      neonAuthUserId: sub,
      email,
      name: String(payload.name || payload.given_name || '').trim(),
      emailVerified,
      role: String(payload.role || 'customer'),
      raw: { sub, email: payload.email, iss: payload.iss, aud: payload.aud, exp: payload.exp, email_verified: payload.email_verified },
    }
  } catch {
    return null
  }
}

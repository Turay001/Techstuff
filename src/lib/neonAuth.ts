import { createAuthClient } from '@neon/auth'
import { BetterAuthReactAdapter } from '@neon/auth/react'

const authUrl = (import.meta.env.VITE_NEON_AUTH_URL as string | undefined)?.replace(/\/$/, '') || ''

let _client: any = null

export function isNeonAuthConfigured() {
  return Boolean(authUrl)
}

export function getNeonAuthClient() {
  if (!authUrl) return null
  if (_client) return _client
  // BetterAuthReactAdapter exposes Better Auth client API directly via createAuthClient.
  _client = createAuthClient(authUrl, { adapter: BetterAuthReactAdapter() }) as any
  return _client
}

export function getNeonAuthUrl() {
  return authUrl
}

import { createAuthClient } from '@neon/auth'
import { BetterAuthReactAdapter } from '@neon/auth/react'

const buildAuthUrl = (import.meta.env.VITE_NEON_AUTH_URL as string | undefined)?.replace(/\/$/, '') || ''

let runtimeAuthUrl = ''
let _client: any = null
let _clientUrl = ''

function currentAuthUrl() {
  return buildAuthUrl || runtimeAuthUrl
}

export function isNeonAuthConfigured() {
  return Boolean(currentAuthUrl())
}

/**
 * Resolves the Neon Auth URL at runtime when it was not baked into the build
 * (for example when `VITE_NEON_AUTH_URL` is only configured on the server).
 * This keeps social sign-in visible and working on deployed builds.
 */
export async function resolveNeonAuthUrl(): Promise<string> {
  if (buildAuthUrl) return buildAuthUrl
  if (runtimeAuthUrl) return runtimeAuthUrl
  try {
    const res = await fetch('/api/v1/ai/auth/config', { credentials: 'include' })
    if (!res.ok) return ''
    const data = (await res.json().catch(() => ({}))) as { neonAuthUrl?: string | null }
    const url = (data?.neonAuthUrl || '').replace(/\/$/, '')
    if (url) runtimeAuthUrl = url
    return runtimeAuthUrl
  } catch {
    return ''
  }
}

export function getNeonAuthClient() {
  const url = currentAuthUrl()
  if (!url) return null
  if (_client && _clientUrl === url) return _client
  // BetterAuthReactAdapter exposes Better Auth client API directly via createAuthClient.
  _clientUrl = url
  _client = createAuthClient(url, { adapter: BetterAuthReactAdapter() }) as any
  return _client
}

export function getNeonAuthUrl() {
  return currentAuthUrl()
}

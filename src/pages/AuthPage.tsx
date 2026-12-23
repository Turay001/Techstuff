import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { PageShell } from '../components/layout/PageShell'
import { useCustomerAuth } from '../components/auth/CustomerAuth'
import { getNeonAuthClient, isNeonAuthConfigured, resolveNeonAuthUrl } from '../lib/neonAuth'
import { aiApi } from '../lib/aiApi'

type Mode = 'login' | 'register' | 'forgot' | 'reset' | 'verify'

const SOCIAL_PROVIDERS = [
  { id: 'google', label: 'Google' },
  { id: 'github', label: 'GitHub' },
  { id: 'microsoft', label: 'Microsoft' },
] as const

type SocialProvider = (typeof SOCIAL_PROVIDERS)[number]['id']

async function establishBridgedSession(accessToken: string) {
  const res = await fetch('/api/v1/ai/auth/neon/session', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify({ accessToken }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error((data as any)?.error?.message || 'Could not establish a local session.')
  return data
}

function unwrapNeonToken(value: any): string | null {
  if (typeof value === 'string') return value || null
  if (!value || typeof value !== 'object') return null
  if (typeof value.data === 'string' && value.data) return value.data
  if (typeof value.token === 'string' && value.token) return value.token
  if (typeof value.jwt === 'string' && value.jwt) return value.jwt
  const data = value.data
  if (typeof data?.token === 'string' && data.token) return data.token
  if (typeof data?.jwt === 'string' && data.jwt) return data.jwt
  if (typeof data?.session?.token === 'string' && data.session.token) return data.session.token
  if (typeof value.session?.token === 'string' && value.session.token) return value.session.token
  return null
}

async function getNeonAccessToken(client: any): Promise<string | null> {
  try {
    if (typeof client?.getJWTToken === 'function') {
      const token = unwrapNeonToken(await client.getJWTToken())
      if (token) return token
    }
    if (typeof client?.adapter?.getJWTToken === 'function') {
      const token = unwrapNeonToken(await client.adapter.getJWTToken())
      if (token) return token
    }
    const session = await client?.getSession?.()
    return session?.data?.session?.token || session?.data?.token || session?.token || null
  } catch {
    return null
  }
}

function providerIcon(id: SocialProvider) {
  // Simple monogram icons to avoid external assets; keeps UI self-contained.
  const letter = id === 'google' ? 'G' : id === 'github' ? 'GH' : 'M'
  return (
    <span aria-hidden="true" className="inline-flex h-5 w-5 items-center justify-center border border-[var(--ice-line)] bg-[rgba(255,255,255,0.03)] font-mono text-[9px] tracking-[0.04em] text-[var(--frost)]">
      {letter}
    </span>
  )
}

function PasswordToggleIcon({ visible }: { visible: boolean }) {
  if (visible) {
    return (
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
        <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
        <line x1="1" y1="1" x2="23" y2="23" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

/**
 * Site-wide TechStuff account sign in / sign up.
 */
export default function AuthPage() {
  const [params, setParams] = useSearchParams()
  const next = params.get('next') || '/account'
  const nav = useNavigate()
  const { workspace, loading: authLoading, refresh } = useCustomerAuth()
  const initialMode = (params.get('mode') as Mode) || 'login'
  const [mode, setMode] = useState<Mode>(['login', 'register', 'forgot', 'reset', 'verify'].includes(initialMode) ? initialMode : 'login')
  const [ownerName, setOwnerName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [otp, setOtp] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(false)
  const [socialLoading, setSocialLoading] = useState<SocialProvider | null>(null)
  const [neonReady, setNeonReady] = useState(isNeonAuthConfigured())

  // On deployed builds the Neon Auth URL may only exist on the server. Resolve it
  // at runtime so social sign-in is available without a VITE_ variable at build time.
  useEffect(() => {
    if (neonReady) return
    let cancelled = false
    void resolveNeonAuthUrl().then(() => {
      if (!cancelled) setNeonReady(isNeonAuthConfigured())
    })
    return () => { cancelled = true }
  }, [neonReady])

  const neonEnabled = neonReady && isNeonAuthConfigured()
  const neonClient = neonEnabled ? getNeonAuthClient() : null

  useEffect(() => {
    const m = params.get('mode') as Mode
    if (m && ['login', 'register', 'forgot', 'reset', 'verify'].includes(m)) setMode(m)
  }, [params])

  // Already signed in? Go straight on (keeps "next" behavior predictable).
  useEffect(() => {
    if (!authLoading && workspace) nav(next, { replace: true })
  }, [authLoading, workspace, nav, next])

  // When returning from a social OAuth redirect, Neon Auth will have a browser session.
  // Bridge it to the local TechStuff account session automatically.
  useEffect(() => {
    if (!neonEnabled || !neonClient) return
    if (workspace) return
    let cancelled = false
    ;(async () => {
      const token = await getNeonAccessToken(neonClient)
      if (!token || cancelled) return
      try {
        const me = await fetch('/api/v1/ai/auth/me', { credentials: 'include' })
        if (me.ok) {
          await refresh()
          if (!cancelled) nav(next, { replace: true })
          return
        }
      } catch {
        // No local session yet; continue to bridge.
      }
      try {
        setLoading(true)
        await establishBridgedSession(token)
        await refresh()
        if (!cancelled) nav(next, { replace: true })
      } catch {
        // Silent: user can still sign in manually.
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => { cancelled = true }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [neonEnabled, workspace])

  function switchMode(nextMode: Mode) {
    setMode(nextMode)
    setError('')
    setNotice('')
    if (nextMode === 'login' || nextMode === 'register') {
      const q = new URLSearchParams(params)
      q.set('mode', nextMode)
      setParams(q, { replace: true })
    }
  }

  async function legacySubmit() {
    if (mode === 'register') {
      await aiApi.register({ ownerName, email, password })
    } else {
      await aiApi.login({ email, password })
    }
    await refresh()
    nav(next)
  }

  async function neonSubmit() {
    if (!neonClient) throw new Error('Sign in is not available right now.')
    const client: any = neonClient
    const auth = client // Better Auth client is exposed directly

    if (mode === 'register') {
      const result = await auth.signUp?.email?.({ email, password, name: ownerName || email.split('@')[0] })
      if (result?.error) throw new Error(result.error.message || 'Could not create account.')
      // Some configs require verification; try to establish session anyway.
      const token = await getNeonAccessToken(client)
      if (token) {
        await establishBridgedSession(token)
        await refresh()
        nav(next)
        return
      }
      setNotice('Account created. If email verification is required, enter the verification code sent to your email.')
      setMode('verify')
      return
    }

    if (mode === 'login') {
      const result = await auth.signIn?.email?.({ email, password })
      if (result?.error) throw new Error(result.error.message || 'Sign in failed.')
      const token = await getNeonAccessToken(client)
      if (!token) throw new Error('Signed in, but no session token was returned. Please try again.')
      await establishBridgedSession(token)
      await refresh()
      nav(next)
      return
    }

    if (mode === 'forgot') {
      const redirectTo = `${window.location.origin}/auth?mode=reset`
      const result = await auth.requestPasswordReset?.({ email, redirectTo })
      if (result?.error) throw new Error(result.error.message || 'Could not request password reset.')
      setNotice('If the account exists, a password reset email/code was sent. Check your inbox.')
      setMode('reset')
      return
    }

    if (mode === 'reset') {
      // Better Auth email OTP / reset flows vary by config; support common shapes.
      const token = params.get('token') || otp
      const result = await auth.resetPassword?.({ newPassword: password, token })
      if (result?.error) throw new Error(result.error.message || 'Could not reset password.')
      setNotice('Password reset successful. You can now sign in.')
      setMode('login')
      setPassword('')
      setConfirmPassword('')
      setOtp('')
      return
    }

    if (mode === 'verify') {
      const result = await auth.emailOtp?.verifyEmail?.({ email, otp }) || await auth.verifyEmail?.({ query: { token: otp, email } })
      if (result?.error) throw new Error(result.error.message || 'Could not verify email.')
      setNotice('Email verified. Please sign in.')
      setMode('login')
      return
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setNotice('')
    if ((mode === 'register' || mode === 'reset') && password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    setLoading(true)
    try {
      if (neonEnabled && (mode === 'register' || mode === 'login' || mode === 'forgot' || mode === 'reset' || mode === 'verify')) {
        await neonSubmit()
      } else {
        if (mode === 'forgot' || mode === 'reset' || mode === 'verify') {
          throw new Error('Self-service password reset/email verification requires account service configuration.')
        }
        await legacySubmit()
      }
    } catch (err: any) {
      setError(err?.message || 'Authentication failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  async function socialSignIn(provider: SocialProvider) {
    let client: any = neonClient
    if (!client) {
      await resolveNeonAuthUrl()
      client = getNeonAuthClient()
      if (client) setNeonReady(true)
    }
    if (!client) {
      setError('Social sign-in is not available right now.')
      return
    }
    setError('')
    setNotice('')
    setSocialLoading(provider)
    try {
      const callbackURL = `${window.location.origin}/auth?next=${encodeURIComponent(next)}`
      const result = await client.signIn?.social?.({
        provider,
        callbackURL,
        errorCallbackURL: `${window.location.origin}/auth?mode=login&next=${encodeURIComponent(next)}`,
        newUserCallbackURL: callbackURL,
      })
      if (result?.error) throw new Error(result.error.message || `Could not continue with ${provider}.`)
      // If a redirect did not happen (popup flow), try bridging the session now.
      const token = await getNeonAccessToken(client)
      if (token) {
        await establishBridgedSession(token)
        await refresh()
        nav(next, { replace: true })
      }
    } catch (err: any) {
      setError(err?.message || 'Social sign-in failed. Please try again.')
      setSocialLoading(null)
    }
  }

  const title = mode === 'login' ? 'Sign in to TechStuff'
    : mode === 'register' ? 'Create your TechStuff account'
    : mode === 'forgot' ? 'Reset your password'
    : mode === 'reset' ? 'Set a new password'
    : 'Verify your email'

  // Social options are always offered on sign in / sign up. The client resolves
  // the auth service at runtime so deployed builds still show them.
  const showSocial = mode === 'login' || mode === 'register'

  return (
    <PageShell
      eyebrow="Account"
      title={title}
      intro="One account for TechStuff services, products, requests and AI tools."
      breadcrumbs={[{ label: mode === 'register' ? 'Create account' : 'Account' }]}
    >
      <div className="max-w-xl panel p-6 md:p-8">
        <div className="flex gap-2 flex-wrap">
          <button type="button" aria-pressed={mode==='login'} className={`min-h-[44px] px-4 border font-mono text-[10px] tracking-[0.14em] ${mode==='login'?'border-[var(--cryo)] text-[var(--cryo)]':'border-[var(--ice-line)] text-[var(--muted)]'}`} onClick={() => switchMode('login')}>SIGN IN</button>
          <button type="button" aria-pressed={mode==='register'} className={`min-h-[44px] px-4 border font-mono text-[10px] tracking-[0.14em] ${mode==='register'?'border-[var(--cryo)] text-[var(--cryo)]':'border-[var(--ice-line)] text-[var(--muted)]'}`} onClick={() => switchMode('register')}>CREATE ACCOUNT</button>
        </div>

        {showSocial && (
          <div className="mt-6">
            <p className="font-mono text-[10px] tracking-[0.14em] text-[var(--muted)]">CONTINUE WITH</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {SOCIAL_PROVIDERS.map((provider) => (
                <button
                  key={provider.id}
                  type="button"
                  onClick={() => void socialSignIn(provider.id)}
                  disabled={loading || socialLoading !== null}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 border border-[var(--ice-line)] px-3 font-mono text-[10px] tracking-[0.12em] text-[var(--frost)] transition-colors hover:border-[var(--cryo)] hover:text-[var(--cryo)] disabled:opacity-60"
                >
                  {providerIcon(provider.id)}
                  <span>{socialLoading === provider.id ? 'CONNECTING...' : provider.label.toUpperCase()}</span>
                </button>
              ))}
            </div>
            <div className="mt-5 flex items-center gap-3">
              <span className="h-px flex-1 bg-[var(--ice-line)]" aria-hidden="true" />
              <span className="font-mono text-[9px] tracking-[0.14em] text-[var(--muted)]">OR USE EMAIL</span>
              <span className="h-px flex-1 bg-[var(--ice-line)]" aria-hidden="true" />
            </div>
          </div>
        )}

        <form onSubmit={submit} className="mt-6 space-y-4">
          {mode === 'register' && (
            <label className="block"><span className="font-mono text-[10px] tracking-[0.14em] text-[var(--muted)]">YOUR NAME</span><input value={ownerName} onChange={e=>setOwnerName(e.target.value)} className="mt-2 w-full border border-[var(--ice-line)] bg-transparent px-4 py-3 text-sm text-[var(--frost)]" placeholder="Your full name" autoComplete="name" required /></label>
          )}

          {(mode === 'login' || mode === 'register' || mode === 'forgot' || mode === 'verify') && (
            <label className="block"><span className="font-mono text-[10px] tracking-[0.14em] text-[var(--muted)]">EMAIL</span><input type="email" value={email} onChange={e=>setEmail(e.target.value)} className="mt-2 w-full border border-[var(--ice-line)] bg-transparent px-4 py-3 text-sm text-[var(--frost)]" placeholder="you@example.com" autoComplete="email" required /></label>
          )}

          {(mode === 'login' || mode === 'register' || mode === 'reset') && (
            <label className="block">
              <span className="font-mono text-[10px] tracking-[0.14em] text-[var(--muted)]">{mode === 'reset' ? 'NEW PASSWORD' : 'PASSWORD'}</span>
              <div className="mt-2 flex border border-[var(--ice-line)]">
                <input type={showPassword ? 'text' : 'password'} value={password} onChange={e=>setPassword(e.target.value)} className="w-full bg-transparent px-4 py-3 text-sm text-[var(--frost)] outline-none" minLength={8} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required />
                <button type="button" onClick={() => setShowPassword(v => !v)} className="flex min-w-[44px] items-center justify-center px-3 text-[var(--muted)] transition-colors hover:text-[var(--frost)]" aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} title={showPassword ? 'Hide password' : 'Show password'}>
                  <PasswordToggleIcon visible={showPassword} />
                </button>
              </div>
            </label>
          )}

          {(mode === 'register' || mode === 'reset') && (
            <label className="block"><span className="font-mono text-[10px] tracking-[0.14em] text-[var(--muted)]">CONFIRM PASSWORD</span><input type={showPassword ? 'text' : 'password'} value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} className="mt-2 w-full border border-[var(--ice-line)] bg-transparent px-4 py-3 text-sm text-[var(--frost)]" minLength={8} autoComplete="new-password" required /></label>
          )}

          {(mode === 'reset' || mode === 'verify') && !params.get('token') && (
            <label className="block"><span className="font-mono text-[10px] tracking-[0.14em] text-[var(--muted)]">{mode === 'verify' ? 'VERIFICATION CODE' : 'RESET CODE (IF NO LINK TOKEN)'}</span><input value={otp} onChange={e=>setOtp(e.target.value)} className="mt-2 w-full border border-[var(--ice-line)] bg-transparent px-4 py-3 text-sm text-[var(--frost)]" placeholder="Enter code" /></label>
          )}

          {mode === 'register' && <p className="text-xs text-[var(--muted)]">Use at least 8 characters. {neonEnabled ? 'You may be asked to verify your email, or continue with a social account for a faster sign-up.' : 'Your account is created on the TechStuff platform.'}</p>}
          {error && <p className="text-sm text-[var(--danger)]" role="alert">{error}</p>}
          {notice && <p className="text-sm text-[var(--cryo)]" role="status">{notice}</p>}

          <button type="submit" className="btn-primary" disabled={loading || socialLoading !== null}>
            {loading ? '[ PLEASE WAIT... ]' : mode === 'login' ? '[ SIGN IN ]' : mode === 'register' ? '[ CREATE ACCOUNT ]' : mode === 'forgot' ? '[ SEND RESET LINK ]' : mode === 'reset' ? '[ RESET PASSWORD ]' : '[ VERIFY EMAIL ]'}
          </button>

          {mode === 'login' && (
            <p className="text-xs text-[var(--muted)]">
              Forgot password?{' '}
              {neonEnabled ? (
                <button type="button" className="inline-flex min-h-[44px] items-center text-[var(--cryo)] hover:text-[var(--frost)]" onClick={() => { setMode('forgot'); setError(''); setNotice('') }}>Reset it</button>
              ) : (
                <a className="text-[var(--cryo)] hover:text-[var(--frost)]" href="mailto:info@techstuff.tech?subject=Account%20password%20reset%20request">Contact support</a>
              )}
              {' '}for account recovery.
            </p>
          )}
        </form>

        <p className="mt-5 text-xs text-[var(--muted)]">
          {mode === 'login' ? (
            <>No account yet? <button type="button" className="inline-flex min-h-[44px] items-center text-[var(--cryo)] hover:text-[var(--frost)]" onClick={() => switchMode('register')}>Create one</button>.</>
          ) : (
            <>Already have an account? <button type="button" className="inline-flex min-h-[44px] items-center text-[var(--cryo)] hover:text-[var(--frost)]" onClick={() => switchMode('login')}>Sign in</button>.</>
          )}
        </p>
      </div>
    </PageShell>
  )
}

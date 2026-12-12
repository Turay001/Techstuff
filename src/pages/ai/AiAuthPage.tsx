import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { PageShell } from '../../components/layout/PageShell'
import { aiApi } from '../../lib/aiApi'
import { useCustomerAuth } from '../../components/auth/CustomerAuth'
import { getNeonAuthClient, isNeonAuthConfigured } from '../../lib/neonAuth'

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

async function getNeonAccessToken(client: any): Promise<string | null> {
  try {
    if (typeof client?.getJWTToken === 'function') return await client.getJWTToken()
    if (typeof client?.adapter?.getJWTToken === 'function') return await client.adapter.getJWTToken()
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

export default function AiAuthPage() {
  const [params] = useSearchParams()
  const next = params.get('next') || '/dashboard/ai'
  const nav = useNavigate()
  const { refresh } = useCustomerAuth()
  const initialMode = (params.get('mode') as Mode) || 'login'
  const [mode, setMode] = useState<Mode>(['login', 'register', 'forgot', 'reset', 'verify'].includes(initialMode) ? initialMode : 'login')
  const [name, setName] = useState('')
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

  const neonEnabled = isNeonAuthConfigured()
  const neonClient = getNeonAuthClient()

  useEffect(() => {
    const m = params.get('mode') as Mode
    if (m && ['login', 'register', 'forgot', 'reset', 'verify'].includes(m)) setMode(m)
  }, [params])

  // When returning from a social OAuth redirect, Neon Auth will have a browser session.
  // Bridge it to the local TechStuff workspace session automatically.
  useEffect(() => {
    if (!neonEnabled || !neonClient) return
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
  }, [neonEnabled])

  async function legacySubmit() {
    if (mode === 'register') await aiApi.register({ name, ownerName, email, password })
    else await aiApi.login({ email, password })
    await refresh()
    nav(next)
  }

  async function neonSubmit() {
    if (!neonClient) throw new Error('Neon Auth is not configured.')
    const client: any = neonClient
    const auth = client // Better Auth client is exposed directly

    if (mode === 'register') {
      const result = await auth.signUp?.email?.({ email, password, name: ownerName || name || email.split('@')[0] })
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
          throw new Error('Self-service password reset/email verification requires Neon Auth runtime configuration.')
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
    if (!neonClient) {
      setError('Social sign-in is not available right now.')
      return
    }
    setError('')
    setNotice('')
    setSocialLoading(provider)
    try {
      const callbackURL = `${window.location.origin}/auth?next=${encodeURIComponent(next)}`
      const result = await (neonClient as any).signIn?.social?.({
        provider,
        callbackURL,
        errorCallbackURL: `${window.location.origin}/auth?mode=login&next=${encodeURIComponent(next)}`,
        newUserCallbackURL: callbackURL,
      })
      if (result?.error) throw new Error(result.error.message || `Could not continue with ${provider}.`)
      // If a redirect did not happen (popup flow), try bridging the session now.
      const token = await getNeonAccessToken(neonClient)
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

  const title = mode === 'login' ? 'Sign in to AI Agent'
    : mode === 'register' ? 'Create your AI Agent account'
    : mode === 'forgot' ? 'Reset your password'
    : mode === 'reset' ? 'Set a new password'
    : 'Verify your email'

  const showSocial = neonEnabled && (mode === 'login' || mode === 'register')

  return (
    <PageShell
      eyebrow="TechStuff Products"
      title={title}
      intro="Use one TechStuff account to access AI Agent and connected platform services. Your account and workspace ownership are preserved."
      breadcrumbs={[{ label: 'Products', to: '/products' }, { label: 'AI Agent', to: '/ai' }, { label: mode === 'register' ? 'Create account' : mode === 'login' ? 'Sign in' : 'Account' }]}
    >
      <div className="max-w-xl panel p-6 md:p-8">
        <div className="flex gap-2 flex-wrap">
          <button type="button" className={`min-h-[44px] px-4 border font-mono text-[10px] tracking-[0.14em] ${mode==='login'?'border-[var(--cryo)] text-[var(--cryo)]':'border-[var(--ice-line)] text-[var(--muted)]'}`} onClick={() => { setMode('login'); setError(''); setNotice('') }}>SIGN IN</button>
          <button type="button" className={`min-h-[44px] px-4 border font-mono text-[10px] tracking-[0.14em] ${mode==='register'?'border-[var(--cryo)] text-[var(--cryo)]':'border-[var(--ice-line)] text-[var(--muted)]'}`} onClick={() => { setMode('register'); setError(''); setNotice('') }}>CREATE ACCOUNT</button>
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
            <>
              <label className="block"><span className="font-mono text-[10px] tracking-[0.14em] text-[var(--muted)]">WORKSPACE NAME</span><input value={name} onChange={e=>setName(e.target.value)} className="mt-2 w-full border border-[var(--ice-line)] bg-transparent px-4 py-3 text-sm text-[var(--frost)]" placeholder="e.g. My Business" required /></label>
              <label className="block"><span className="font-mono text-[10px] tracking-[0.14em] text-[var(--muted)]">YOUR NAME</span><input value={ownerName} onChange={e=>setOwnerName(e.target.value)} className="mt-2 w-full border border-[var(--ice-line)] bg-transparent px-4 py-3 text-sm text-[var(--frost)]" placeholder="Your full name" required /></label>
            </>
          )}

          {(mode === 'login' || mode === 'register' || mode === 'forgot' || mode === 'verify') && (
            <label className="block"><span className="font-mono text-[10px] tracking-[0.14em] text-[var(--muted)]">EMAIL</span><input type="email" value={email} onChange={e=>setEmail(e.target.value)} className="mt-2 w-full border border-[var(--ice-line)] bg-transparent px-4 py-3 text-sm text-[var(--frost)]" placeholder="you@example.com" autoComplete="email" required /></label>
          )}

          {(mode === 'login' || mode === 'register' || mode === 'reset') && (
            <label className="block">
              <span className="font-mono text-[10px] tracking-[0.14em] text-[var(--muted)]">{mode === 'reset' ? 'NEW PASSWORD' : 'PASSWORD'}</span>
              <div className="mt-2 flex border border-[var(--ice-line)]">
                <input type={showPassword ? 'text' : 'password'} value={password} onChange={e=>setPassword(e.target.value)} className="w-full bg-transparent px-4 py-3 text-sm text-[var(--frost)] outline-none" minLength={8} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required />
                <button type="button" onClick={() => setShowPassword(v => !v)} className="px-3 font-mono text-[10px] tracking-[0.1em] text-[var(--muted)] hover:text-[var(--frost)]" aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? 'HIDE' : 'SHOW'}</button>
              </div>
            </label>
          )}

          {(mode === 'register' || mode === 'reset') && (
            <label className="block"><span className="font-mono text-[10px] tracking-[0.14em] text-[var(--muted)]">CONFIRM PASSWORD</span><input type={showPassword ? 'text' : 'password'} value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} className="mt-2 w-full border border-[var(--ice-line)] bg-transparent px-4 py-3 text-sm text-[var(--frost)]" minLength={8} autoComplete="new-password" required /></label>
          )}

          {(mode === 'reset' || mode === 'verify') && !params.get('token') && (
            <label className="block"><span className="font-mono text-[10px] tracking-[0.14em] text-[var(--muted)]">{mode === 'verify' ? 'VERIFICATION CODE' : 'RESET CODE (IF NO LINK TOKEN)'}</span><input value={otp} onChange={e=>setOtp(e.target.value)} className="mt-2 w-full border border-[var(--ice-line)] bg-transparent px-4 py-3 text-sm text-[var(--frost)]" placeholder="Enter code" /></label>
          )}

          {mode === 'register' && <p className="text-xs text-[var(--muted)]">Use at least 8 characters. {neonEnabled ? 'You may be asked to verify your email, or you can continue with a social account for faster sign-up.' : 'Account is created in the existing TechStuff platform.'}</p>}
          {error && <p className="text-sm text-[var(--danger)]" role="alert">{error}</p>}
          {notice && <p className="text-sm text-[var(--cryo)]" role="status">{notice}</p>}

          <button type="submit" className="btn-primary" disabled={loading || socialLoading !== null}>
            {loading ? '[ PLEASE WAIT... ]' : mode === 'login' ? '[ SIGN IN ]' : mode === 'register' ? '[ CREATE ACCOUNT ]' : mode === 'forgot' ? '[ SEND RESET LINK ]' : mode === 'reset' ? '[ RESET PASSWORD ]' : '[ VERIFY EMAIL ]'}
          </button>

          {mode === 'login' && (
            <p className="text-xs text-[var(--muted)]">
              Forgot password?{' '}
              {neonEnabled ? (
                <button type="button" className="text-[var(--cryo)] hover:text-[var(--frost)]" onClick={() => { setMode('forgot'); setError(''); setNotice('') }}>Reset it</button>
              ) : (
                <a className="text-[var(--cryo)] hover:text-[var(--frost)]" href="mailto:info@techstuff.tech?subject=Account%20password%20reset%20request">Contact support</a>
              )}
              {' '}for account recovery.
            </p>
          )}
        </form>

        <p className="mt-5 text-xs text-[var(--muted)]">
          {mode === 'login' ? (
            <>No account yet? <button type="button" className="text-[var(--cryo)] hover:text-[var(--frost)]" onClick={() => { setMode('register'); setError(''); setNotice('') }}>Create one</button>.</>
          ) : (
            <>Already have an account? <button type="button" className="text-[var(--cryo)] hover:text-[var(--frost)]" onClick={() => { setMode('login'); setError(''); setNotice('') }}>Sign in</button>.</>
          )}
        </p>
        {neonEnabled && <p className="mt-3 text-[10px] font-mono tracking-[0.08em] text-[var(--muted)]">Auth: Neon Auth runtime configured. Social providers appear when enabled in your Neon Auth project.</p>}
      </div>
    </PageShell>
  )
}

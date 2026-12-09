import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { fieldClass } from '../components/forms/fieldStyles'
import { useAdminAuth } from '../components/admin/AdminAuth'
import { company } from '../content/company'
import { ApiError } from '../lib/adminApi'
import { usePageMeta } from '../lib/seo'

type LocationState = { from?: string } | null

export default function AdminLoginPage() {
  const { admin, loading, signIn } = useAdminAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  usePageMeta({
    title: 'Request desk sign in | TechStuff',
    description: 'Secure sign in for the TechStuff product request desk.',
    path: '/admin/login',
    noindex: true,
  })

  const state = location.state as LocationState
  const destination = state?.from?.startsWith('/admin') ? state.from : '/admin/requests'

  if (!loading && admin) return <Navigate to={destination} replace />

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    if (!email.trim() || !password) {
      setError('Enter your email and password.')
      return
    }
    setSubmitting(true)
    try {
      await signIn(email.trim(), password)
      navigate(destination, { replace: true })
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? caught.message
          : 'Sign in failed. Check your connection and try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[var(--void)] text-[var(--frost)]">
      <a className="skip-link" href="#admin-login">
        Skip to sign in
      </a>
      <header className="border-b border-[var(--ice-line)] px-4 py-3 md:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
          <Link
            to="/"
            className="flex min-h-[44px] items-center gap-3 font-mono text-[11px] tracking-[0.18em] text-[var(--frost)]"
          >
            <span
              className="inline-block h-2 w-2 border border-[var(--cryo)] bg-[rgba(124,232,255,0.35)]"
              aria-hidden="true"
            />
            {company.wordmark}®
          </Link>
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--muted)] transition-colors hover:text-[var(--frost)]"
          >
            View site
          </Link>
        </div>
      </header>

      <main id="admin-login" className="page-bg flex flex-1 items-center justify-center px-4 py-12 md:px-8">
        <div className="w-full max-w-md">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--cryo)]">
            Product request desk
          </p>
          <h1 className="mt-4 font-display text-3xl font-bold tracking-[-0.03em] text-[var(--frost)] md:text-4xl">
            Staff sign in
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
            Sign in to review product requests, manage sourcing and record quotations. This area is
            private and is not linked from the public site.
          </p>

          <div className="panel mt-8 p-6 md:p-7">
            {loading ? (
              <p role="status" className="text-sm text-[var(--muted)]">
                Checking your session…
              </p>
            ) : (
              <form onSubmit={submit} noValidate className="space-y-5">
                {error && (
                  <div
                    role="alert"
                    className="border border-[var(--danger-border)] bg-[rgba(255,180,180,0.08)] px-4 py-3 text-sm leading-relaxed text-[var(--danger)]"
                  >
                    {error}
                  </div>
                )}
                <div>
                  <label
                    htmlFor="adminEmail"
                    className="font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--muted)]"
                  >
                    Email address
                  </label>
                  <input
                    id="adminEmail"
                    type="email"
                    autoComplete="username"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className={`mt-2 ${fieldClass(false)}`}
                  />
                </div>
                <div>
                  <label
                    htmlFor="adminPassword"
                    className="font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--muted)]"
                  >
                    Password
                  </label>
                  <input
                    id="adminPassword"
                    type="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className={`mt-2 ${fieldClass(false)}`}
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  aria-busy={submitting}
                  className="btn-primary w-full"
                >
                  {submitting ? '[ SIGNING IN… ]' : '[ SIGN IN ]'}
                </button>
              </form>
            )}
          </div>

          <p className="mt-6 border-l border-[rgba(124,232,255,0.3)] pl-4 text-xs leading-relaxed text-[var(--muted)]">
            Access is limited to authorised TechStuff staff. Contact the site administrator if you
            need an account or have forgotten your password.
          </p>
        </div>
      </main>
    </div>
  )
}

import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { PageShell } from '../../components/layout/PageShell'
import { aiApi } from '../../lib/aiApi'

export default function AiAuthPage() {
  const [params] = useSearchParams()
  const next = params.get('next') || '/dashboard/ai'
  const nav = useNavigate()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [name, setName] = useState('')
  const [ownerName, setOwnerName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setLoading(true); setError('')
    try {
      if (mode === 'register') await aiApi.register({ name, ownerName, email, password })
      else await aiApi.login({ email, password })
      nav(next)
    } catch (err: any) { setError(err.message || 'Authentication failed.') }
    finally { setLoading(false) }
  }

  return (
    <PageShell
      eyebrow="TechStuff AI"
      title={mode === 'login' ? 'Sign in to your AI workspace' : 'Create your AI workspace'}
      intro="Manage agent builds, generated agents, and deployment settings from your workspace."
      breadcrumbs={[{ label: 'AI', to: '/ai' }, { label: 'Sign in' }]}
    >
      <div className="max-w-xl panel p-6 md:p-8">
        <div className="flex gap-2">
          <button className={`min-h-[44px] px-4 border font-mono text-[10px] tracking-[0.14em] ${mode==='login'?'border-[var(--cryo)] text-[var(--cryo)]':'border-[var(--ice-line)] text-[var(--muted)]'}`} onClick={() => setMode('login')}>SIGN IN</button>
          <button className={`min-h-[44px] px-4 border font-mono text-[10px] tracking-[0.14em] ${mode==='register'?'border-[var(--cryo)] text-[var(--cryo)]':'border-[var(--ice-line)] text-[var(--muted)]'}`} onClick={() => setMode('register')}>CREATE WORKSPACE</button>
        </div>
        <form onSubmit={submit} className="mt-6 space-y-4">
          {mode === 'register' && (
            <>
              <label className="block"><span className="font-mono text-[10px] tracking-[0.14em] text-[var(--muted)]">WORKSPACE NAME</span><input value={name} onChange={e=>setName(e.target.value)} className="mt-2 w-full border border-[var(--ice-line)] bg-transparent px-4 py-3 text-sm text-[var(--frost)]" required /></label>
              <label className="block"><span className="font-mono text-[10px] tracking-[0.14em] text-[var(--muted)]">YOUR NAME</span><input value={ownerName} onChange={e=>setOwnerName(e.target.value)} className="mt-2 w-full border border-[var(--ice-line)] bg-transparent px-4 py-3 text-sm text-[var(--frost)]" required /></label>
            </>
          )}
          <label className="block"><span className="font-mono text-[10px] tracking-[0.14em] text-[var(--muted)]">EMAIL</span><input type="email" value={email} onChange={e=>setEmail(e.target.value)} className="mt-2 w-full border border-[var(--ice-line)] bg-transparent px-4 py-3 text-sm text-[var(--frost)]" required /></label>
          <label className="block"><span className="font-mono text-[10px] tracking-[0.14em] text-[var(--muted)]">PASSWORD</span><input type="password" value={password} onChange={e=>setPassword(e.target.value)} className="mt-2 w-full border border-[var(--ice-line)] bg-transparent px-4 py-3 text-sm text-[var(--frost)]" minLength={8} required /></label>
          {error && <p className="text-sm text-[var(--danger)]">{error}</p>}
          <button type="submit" className="btn-primary" disabled={loading}>{loading ? '[ PLEASE WAIT... ]' : mode === 'login' ? '[ SIGN IN ]' : '[ CREATE WORKSPACE ]'}</button>
        </form>
      </div>
    </PageShell>
  )
}

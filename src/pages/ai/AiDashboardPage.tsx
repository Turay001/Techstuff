import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { PageShell } from '../../components/layout/PageShell'
import { aiApi, type AiAgent, type AiBuild, type AiWorkspace } from '../../lib/aiApi'

export default function AiDashboardPage() {
  const [workspace, setWorkspace] = useState<AiWorkspace | null>(null)
  const [builds, setBuilds] = useState<AiBuild[]>([])
  const [agents, setAgents] = useState<AiAgent[]>([])
  const [error, setError] = useState('')
  useEffect(() => {
    (async () => {
      try {
        const me = await aiApi.me(); setWorkspace(me?.workspace ?? null)
        const [b, a] = await Promise.all([aiApi.builds(), aiApi.agents()])
        setBuilds(Array.isArray(b?.items) ? b.items : [])
        setAgents(Array.isArray(a?.items) ? a.items : [])
      } catch (e: any) { setError(e?.message || 'Could not load dashboard.') }
    })()
  }, [])

  if (error) return <PageShell eyebrow="AI Agent" title="AI Agent Dashboard" intro="Sign in to view your workspace."><div className="panel p-6 max-w-xl"><p className="text-sm text-[var(--muted)]">{error}</p><Link to="/auth?next=/dashboard/ai" className="btn-primary mt-5">[ SIGN IN ]</Link></div></PageShell>

  const safeAgents = Array.isArray(agents) ? agents : []
  const safeBuilds = Array.isArray(builds) ? builds : []
  const active = safeAgents.filter(a => a.status === 'published').length
  const building = safeBuilds.filter(b => ['queued','submitted','processing'].includes(b.status)).length
  const failed = safeBuilds.filter(b => b.status === 'failed').length

  return (
    <PageShell
      eyebrow="AI Agent"
      title="Dashboard"
      intro={workspace ? `Workspace: ${workspace.name}. Manage your agent builds and generated agents.` : 'Loading workspace...'}
      actions={<><Link to="/ai/create" className="btn-primary">[ CREATE AGENT ]</Link><Link to="/ai/marketplace" className="btn-secondary">[ MARKETPLACE ]</Link></>}
      breadcrumbs={[{ label: 'Products', to: '/products' }, { label: 'AI Agent', to: '/ai' }, { label: 'Dashboard' }]}
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[{label:'Agents', value: safeAgents.length}, {label:'Active agents', value: active}, {label:'Builds in progress', value: building}, {label:'Failed builds', value: failed}].map(s => (
          <div key={s.label} className="panel p-5"><p className="font-mono text-[10px] tracking-[0.16em] text-[var(--muted)]">{s.label.toUpperCase()}</p><p className="mt-3 font-display text-3xl font-bold text-[var(--frost)]">{s.value}</p></div>
        ))}
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <div className="panel p-6">
          <div className="flex items-center justify-between gap-4"><h2 className="font-display text-xl font-bold text-[var(--frost)]">Recent builds</h2><Link to="/dashboard/ai/builds" className="font-mono text-[10px] tracking-[0.14em] text-[var(--cryo)]">[ VIEW ALL ]</Link></div>
          <div className="mt-4 space-y-3">
            {safeBuilds.slice(0,5).map(b => (
              <Link key={b.id} to={`/dashboard/ai/builds/${b.id}`} className="block border border-[var(--ice-line)] p-4 hover:border-[rgba(124,232,255,0.25)]">
                <div className="flex items-center justify-between gap-3"><span className="text-sm text-[var(--frost)]">{b.request?.name || 'Agent build'}</span><span className="font-mono text-[10px] tracking-[0.12em] text-[var(--muted)]">{b.status}</span></div>
                <p className="mt-1 text-xs text-[var(--muted)]">{b.currentStageLabel}</p>
              </Link>
            ))}
            {safeBuilds.length === 0 && <p className="text-sm text-[var(--muted)]">No builds yet.</p>}
          </div>
        </div>
        <div className="panel p-6">
          <div className="flex items-center justify-between gap-4"><h2 className="font-display text-xl font-bold text-[var(--frost)]">Your agents</h2><Link to="/dashboard/ai/agents" className="font-mono text-[10px] tracking-[0.14em] text-[var(--cryo)]">[ VIEW ALL ]</Link></div>
          <div className="mt-4 space-y-3">
            {safeAgents.slice(0,5).map(a => (
              <div key={a.id} className="border border-[var(--ice-line)] p-4">
                <div className="flex items-center justify-between gap-3"><span className="text-sm text-[var(--frost)]">{a.name}</span><span className="font-mono text-[10px] tracking-[0.12em] text-[var(--muted)]">{a.status}</span></div>
                <p className="mt-1 text-xs text-[var(--muted)]">{a.description}</p>
              </div>
            ))}
            {safeAgents.length === 0 && <p className="text-sm text-[var(--muted)]">No generated agents yet. Create one to get started.</p>}
          </div>
        </div>
      </div>
    </PageShell>
  )
}

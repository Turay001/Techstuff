import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { PageShell } from '../../components/layout/PageShell'
import { aiApi, type AiBuild } from '../../lib/aiApi'

export default function AiBuildsPage() {
  const [items, setItems] = useState<AiBuild[]>([])
  const [error, setError] = useState('')
  useEffect(() => {
    aiApi.builds()
      .then(d => setItems(Array.isArray(d?.items) ? d.items : []))
      .catch(e => setError(e?.message || 'Could not load builds.'))
  }, [])
  if (error) return <PageShell eyebrow="AI Agent" title="Agent Builds" intro="Sign in to view builds."><div className="panel p-6 max-w-xl"><p className="text-sm text-[var(--muted)]">{error}</p><Link to="/auth?next=/dashboard/ai/builds" className="btn-primary mt-5">[ SIGN IN ]</Link></div></PageShell>
  return (
    <PageShell eyebrow="AI Agent" title="Agent Builds" intro="Track agent generation requests and their current status." breadcrumbs={[{label:'AI',to:'/ai'},{label:'Dashboard',to:'/dashboard/ai'},{label:'Builds'}]} actions={<Link to="/ai/create" className="btn-primary">[ NEW BUILD ]</Link>}>
      <div className="space-y-3">
        {items.map(b => (
          <Link key={b.id} to={`/dashboard/ai/builds/${b.id}`} className="block panel p-5 hover:border-[rgba(124,232,255,0.25)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-display text-xl font-bold text-[var(--frost)]">{b.request?.name || 'Agent build'}</p>
                <p className="mt-1 text-sm text-[var(--muted)]">{b.progressMessage || b.currentStageLabel}</p>
              </div>
              <div className="text-right">
                <p className="font-mono text-[10px] tracking-[0.14em] text-[var(--cryo)]">{b.status.toUpperCase()}</p>
                <p className="mt-1 text-xs text-[var(--muted)]">{new Date(b.createdAt).toLocaleString()}</p>
              </div>
            </div>
          </Link>
        ))}
        {items.length === 0 && <div className="panel p-6 text-sm text-[var(--muted)]">No builds yet. <Link to="/ai/create" className="text-[var(--cryo)]">Create your first agent</Link>.</div>}
      </div>
    </PageShell>
  )
}

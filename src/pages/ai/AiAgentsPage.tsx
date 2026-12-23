import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { PageShell } from '../../components/layout/PageShell'
import { aiApi, CATEGORY_LABELS, type AiAgent } from '../../lib/aiApi'

export default function AiAgentsPage() {
  const [items, setItems] = useState<AiAgent[]>([])
  const [error, setError] = useState('')
  const load = () => aiApi.agents()
    .then(d => setItems(Array.isArray(d?.items) ? d.items : []))
    .catch(e => setError(e?.message || 'Could not load agents.'))
  useEffect(() => { load() }, [])
  if (error) return <PageShell eyebrow="AI Agent" title="Your Agents" intro="Sign in to view your agents."><div className="panel p-6 max-w-xl"><p className="text-sm text-[var(--muted)]">{error}</p><Link to="/auth?next=/dashboard/ai/agents" className="btn-primary mt-5">[ SIGN IN ]</Link></div></PageShell>
  return (
    <PageShell eyebrow="AI Agent" title="Your Agents" intro="Generated and saved agents in your workspace." breadcrumbs={[{label:'AI',to:'/ai'},{label:'Dashboard',to:'/dashboard/ai'},{label:'Agents'}]} actions={<Link to="/ai/create" className="btn-primary">[ CREATE AGENT ]</Link>}>
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {items.map(a => (
          <article key={a.id} className="panel p-6 flex flex-col">
            <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--cryo)]">{CATEGORY_LABELS[a.category] || a.category}</p>
            <h2 className="mt-3 font-display text-xl font-bold text-[var(--frost)]">{a.name}</h2>
            <p className="mt-2 text-sm text-[var(--muted)]">{a.description}</p>
            <p className="mt-4 font-mono text-[10px] tracking-[0.12em] text-[var(--muted)]">STATUS: {a.status.toUpperCase()}</p>
            <div className="mt-auto pt-5 flex gap-3 flex-wrap">
              {a.status !== 'published' && <button className="font-mono text-[10px] tracking-[0.14em] text-[var(--cryo)]" onClick={async ()=>{ await aiApi.publishAgent(a.id); load() }}>[ PUBLISH ]</button>}
              {a.status === 'published' && <button className="font-mono text-[10px] tracking-[0.14em] text-[var(--muted)]" onClick={async ()=>{ await aiApi.pauseAgent(a.id); load() }}>[ PAUSE ]</button>}
            </div>
          </article>
        ))}
        {items.length === 0 && <div className="panel p-6 text-sm text-[var(--muted)]">No agents yet.</div>}
      </div>
    </PageShell>
  )
}

import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { PageShell } from '../../components/layout/PageShell'
import { aiApi, CATEGORY_LABELS, type AiAgent } from '../../lib/aiApi'

export default function AiAgentDetailPage() {
  const { slug = '' } = useParams()
  const [agent, setAgent] = useState<AiAgent | null>(null)
  const [error, setError] = useState('')
  useEffect(() => { aiApi.marketplaceAgent(slug).then((d) => setAgent(d.agent)).catch((e) => setError(e.message)) }, [slug])

  if (error) return <PageShell eyebrow="AI Agent" title="Agent not found" intro={error}><Link to="/ai/marketplace" className="btn-secondary">[ BACK TO MARKETPLACE ]</Link></PageShell>
  if (!agent) return <PageShell eyebrow="AI Agent" title="Loading agent..." intro="Please wait."><p className="text-sm text-[var(--muted)]">Loading...</p></PageShell>

  return (
    <PageShell
      eyebrow={CATEGORY_LABELS[agent.category] || agent.category}
      title={agent.name}
      metaTitle={`${agent.name} | TechStuff AI Agent Marketplace`}
      intro={agent.description}
      actions={<><Link to="/ai/create" className="btn-primary">[ BUILD SIMILAR AGENT ]</Link><Link to="/contact" className="btn-secondary">[ TALK TO TECHSTUFF ]</Link></>}
      breadcrumbs={[{ label: 'Products', to: '/products' }, { label: 'AI Agent', to: '/ai' }, { label: 'Marketplace', to: '/ai/marketplace' }, { label: agent.name }]}
    >
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="panel p-6 lg:col-span-2">
          <h2 className="font-display text-xl font-bold text-[var(--frost)]">Capabilities</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {(agent.capabilities || []).map((c) => <span key={c} className="border border-[var(--ice-line)] px-3 py-2 font-mono text-[10px] tracking-[0.1em] text-[var(--muted)]">{c.replace(/_/g,' ')}</span>)}
          </div>
          <h2 className="mt-8 font-display text-xl font-bold text-[var(--frost)]">Supported integrations</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {(agent.integrations || []).length ? agent.integrations.map((c) => <span key={c} className="border border-[var(--ice-line)] px-3 py-2 font-mono text-[10px] tracking-[0.1em] text-[var(--muted)]">{c.replace(/_/g,' ')}</span>) : <p className="text-sm text-[var(--muted)]">Integration details confirmed during setup.</p>}
          </div>
          <h2 className="mt-8 font-display text-xl font-bold text-[var(--frost)]">Safety & setup</h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">This agent template is reviewed before publication. Final capabilities, knowledge sources, and deployment channels are confirmed during setup. No unvalidated agent is automatically exposed publicly.</p>
        </div>
        <aside className="panel p-6 h-fit">
          <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--muted)]">PRICING</p>
          <p className="mt-2 text-lg text-[var(--frost)]">{agent.pricing?.label || 'Contact TechStuff'}</p>
          <p className="mt-6 font-mono text-[10px] tracking-[0.16em] text-[var(--muted)]">STATUS</p>
          <p className="mt-2 text-sm text-[var(--frost)]">{agent.status}</p>
          <p className="mt-6 font-mono text-[10px] tracking-[0.16em] text-[var(--muted)]">CATEGORY</p>
          <p className="mt-2 text-sm text-[var(--frost)]">{CATEGORY_LABELS[agent.category] || agent.category}</p>
          <div className="mt-8">
            <Link to="/ai/create" className="btn-primary w-full">[ CREATE CUSTOM AGENT ]</Link>
          </div>
        </aside>
      </div>
    </PageShell>
  )
}

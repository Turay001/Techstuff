import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { PageShell } from '../../components/layout/PageShell'
import { aiApi, CATEGORY_LABELS, CATEGORY_OPTIONS, type AiAgent } from '../../lib/aiApi'

export default function AiMarketplacePage() {
  const [items, setItems] = useState<AiAgent[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [params, setParams] = useSearchParams()
  const category = params.get('category') || ''

  useEffect(() => {
    aiApi.marketplace()
      .then((d) => setItems(Array.isArray(d?.items) ? d.items : []))
      .catch((e) => setError(e?.message || 'Could not load the marketplace.'))
      .finally(() => setLoading(false))
  }, [])

  const filtered = useMemo(() => {
    const list = Array.isArray(items) ? items : []
    return category ? list.filter((i) => i.category === category) : list
  }, [items, category])

  return (
    <PageShell
      eyebrow="TechStuff Products"
      title="AI Agent Marketplace"
      metaTitle="AI Agent Marketplace | TechStuff AI Agent"
      intro="Browse ready-made agent templates. Select one to view capabilities, integrations, and setup details. Marketplace listings are managed by TechStuff and backed by real platform records."
      breadcrumbs={[{ label: 'Products', to: '/products' }, { label: 'AI Agent', to: '/ai' }, { label: 'Marketplace' }]}
      actions={<Link to="/ai/create" className="btn-primary">[ CREATE CUSTOM AGENT ]</Link>}
    >
      <div className="flex flex-wrap gap-2">
        <button className={`min-h-[44px] px-4 border font-mono text-[10px] tracking-[0.14em] ${!category ? 'border-[var(--cryo)] text-[var(--cryo)]' : 'border-[var(--ice-line)] text-[var(--muted)]'}`} onClick={() => setParams({})}>ALL</button>
        {Object.entries(CATEGORY_OPTIONS).map(([id, label]) => (
          <button key={id} className={`min-h-[44px] px-4 border font-mono text-[10px] tracking-[0.14em] ${category === id ? 'border-[var(--cryo)] text-[var(--cryo)]' : 'border-[var(--ice-line)] text-[var(--muted)]'}`} onClick={() => setParams({ category: id })}>{label.toUpperCase()}</button>
        ))}
      </div>

      {loading && <p className="mt-8 text-sm text-[var(--muted)]">Loading marketplace...</p>}
      {error && <p className="mt-8 text-sm text-[var(--danger)]">{error}</p>}

      <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((agent) => (
          <article key={agent.id} className="panel flex flex-col p-6">
            <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--cryo)]">{CATEGORY_LABELS[agent.category] || agent.category}</p>
            <h2 className="mt-4 font-display text-2xl font-bold tracking-[-0.02em] text-[var(--frost)]">{agent.name}</h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">{agent.description}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {(agent.capabilities || []).slice(0, 4).map((c) => <span key={c} className="border border-[var(--ice-line)] px-2 py-1 font-mono text-[9px] tracking-[0.1em] text-[var(--muted)]">{c.replace(/_/g,' ')}</span>)}
            </div>
            <p className="mt-4 text-xs text-[var(--muted)]">Pricing: {agent.pricing?.label || 'Contact TechStuff'}</p>
            <div className="mt-auto flex gap-4 pt-6">
              <Link to={`/ai/marketplace/${agent.slug}`} className="font-mono text-[10px] tracking-[0.14em] text-[var(--cryo)] hover:text-[var(--frost)]">[ VIEW DETAILS ]</Link>
            </div>
          </article>
        ))}
      </div>
      {!loading && filtered.length === 0 && <p className="mt-8 text-sm text-[var(--muted)]">No agents found for this category.</p>}
    </PageShell>
  )
}

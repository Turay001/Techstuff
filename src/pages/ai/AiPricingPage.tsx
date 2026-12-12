import { Link } from 'react-router-dom'
import { PageShell } from '../../components/layout/PageShell'

const plans = [
  { name: 'Starter', price: 'Custom', note: 'For individuals and small teams starting with one agent.', items: ['1 active agent', 'Agent builder access', 'Build tracking', 'Email/WhatsApp handoff support'] },
  { name: 'Business', price: 'Custom', note: 'For teams using AI Agent in operations or customer support.', items: ['Multiple agents', 'Marketplace templates', 'Priority setup support', 'Integration planning'] },
  { name: 'Custom', price: 'Quote', note: 'For organisations needing custom workflows, integrations, or private deployments.', items: ['Custom agent factory workflows', 'Knowledge/integration setup', 'Governance & review', 'Dedicated support'] },
]

export default function AiPricingPage() {
  return (
    <PageShell eyebrow="AI Agent" title="Pricing" metaTitle="TechStuff AI Pricing" intro="Pricing is confirmed based on your use case, channels, and support needs. No fake package claims — contact TechStuff for a real quote." breadcrumbs={[{ label: 'Products', to: '/products' }, { label: 'AI Agent', to: '/ai' }, { label: 'Pricing' }]}>
      <div className="grid gap-5 md:grid-cols-3">
        {plans.map((p) => (
          <article key={p.name} className="panel p-6 flex flex-col">
            <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--cryo)]">{p.name.toUpperCase()}</p>
            <p className="mt-4 font-display text-3xl font-bold text-[var(--frost)]">{p.price}</p>
            <p className="mt-3 text-sm text-[var(--muted)]">{p.note}</p>
            <ul className="mt-5 space-y-2 text-sm text-[var(--muted)]">{p.items.map((i) => <li key={i} className="border-t border-[var(--ice-line)] pt-2">{i}</li>)}</ul>
            <Link to="/contact" className="btn-secondary mt-6">[ CONTACT SALES ]</Link>
          </article>
        ))}
      </div>
    </PageShell>
  )
}

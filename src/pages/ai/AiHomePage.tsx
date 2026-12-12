import { Link } from 'react-router-dom'
import { PageShell } from '../../components/layout/PageShell'
import { Reveal } from '../../components/ui/Reveal'
import { CATEGORY_LABELS } from '../../lib/aiApi'

const categories = Object.entries(CATEGORY_LABELS)

export default function AiHomePage() {
  return (
    <PageShell
      eyebrow="TechStuff Products"
      title="Build and deploy AI Agent that work for your business."
      metaTitle="AI Agent | TechStuff"
      intro="Browse ready-made AI Agent or describe what you need in plain language. TechStuff AI Agent turns your requirements into a configured agent specification through a secure agent-building workflow."
      breadcrumbs={[{ label: 'Products', to: '/products' }, { label: 'AI Agent' }]}
      actions={
        <>
          <Link to="/ai/create" className="btn-primary">[ CREATE AN AGENT ]</Link>
          <Link to="/ai/marketplace" className="btn-secondary">[ BROWSE MARKETPLACE ]</Link>
        </>
      }
    >
      <Reveal>
        <div className="grid gap-5 md:grid-cols-3">
          {[
            { title: 'Describe', text: 'Tell TechStuff AI what the agent should do, who it serves, and what tools or knowledge it needs.' },
            { title: 'Build', text: 'Your request is sent to the TechStuff Agent Factory workflow, which generates and validates the agent specification.' },
            { title: 'Deploy', text: 'Review the result, test it, save it as a draft, and publish it when you are ready.' },
          ].map((item, i) => (
            <article key={item.title} className="panel p-6">
              <p className="font-mono text-[10px] tracking-[0.18em] text-[var(--cryo)]">0{i + 1}</p>
              <h2 className="mt-4 font-display text-2xl font-bold tracking-[-0.02em] text-[var(--frost)]">{item.title}</h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">{item.text}</p>
            </article>
          ))}
        </div>
      </Reveal>

      <Reveal className="mt-12">
        <div className="flex items-end justify-between gap-4 flex-wrap">
          <div>
            <p className="font-mono text-[10px] tracking-[0.22em] text-[var(--cryo)]">MARKETPLACE CATEGORIES</p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.03em] text-[var(--frost)]">Ready-made agents for real work.</h2>
          </div>
          <Link to="/ai/marketplace" className="font-mono text-[11px] tracking-[0.14em] text-[var(--cryo)] hover:text-[var(--frost)]">[ VIEW ALL ]</Link>
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map(([id, label]) => (
            <Link key={id} to={`/ai/marketplace?category=${encodeURIComponent(id)}`} className="panel p-5 transition-colors hover:border-[rgba(124,232,255,0.3)]">
              <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--muted)]">CATEGORY</p>
              <h3 className="mt-2 font-display text-lg font-bold text-[var(--frost)]">{label}</h3>
            </Link>
          ))}
        </div>
      </Reveal>

      <Reveal className="mt-12">
        <div className="panel p-8 md:p-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <p className="font-mono text-[10px] tracking-[0.22em] text-[var(--cryo)]">CUSTOM AGENT BUILDER</p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.03em] text-[var(--frost)]">Need something specific?</h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">Describe your use case and TechStuff AI will generate an agent specification, safety rules, and test plan through the configured n8n Agent Factory.</p>
          </div>
          <Link to="/ai/create" className="btn-primary shrink-0">[ START BUILDING ]</Link>
        </div>
      </Reveal>
    </PageShell>
  )
}

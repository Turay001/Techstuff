import { Link } from 'react-router-dom'
import { divisions } from '../data/divisions'
import { PageShell } from '../components/layout/PageShell'

export default function DivisionsPage() {
  return (
    <PageShell eyebrow="DIVISIONS" title="WHAT WE DO" intro="Six areas of work, one organization. Explore each division for services, audience, and how to engage.">
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {divisions.map((d) => (
          <article key={d.slug} className="border border-[var(--ice-line)] p-6">
            <h2 className="font-display text-2xl text-[var(--frost)]">{d.name}</h2>
            <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">{d.summary}</p>
            <p className="mt-4 font-mono text-[11px] tracking-[0.08em] text-[var(--muted)]">{d.who}</p>
            <Link to={`/divisions/${d.slug}`} className="mt-6 inline-block font-mono text-[11px] tracking-[0.14em] text-[var(--cryo)] hover:text-[var(--frost)]">[ VIEW DIVISION ]</Link>
          </article>
        ))}
      </div>
    </PageShell>
  )
}

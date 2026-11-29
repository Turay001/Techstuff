import { Link } from 'react-router-dom'
import { divisions } from '../data/divisions'
import { PageShell } from '../components/layout/PageShell'

export default function DivisionsPage() {
  return (
    <PageShell eyebrow="DIVISIONS" title="WHAT WE DO" intro="Six areas of work, one organization. Explore each division for services, audience, and how to engage.">
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {divisions.map((d) => (
          <article key={d.slug} className="panel group flex flex-col p-6 md:p-7">
            <p className="font-mono text-[10px] tracking-[0.18em] text-[var(--muted)]">DIVISION</p>
            <h2 className="mt-3 font-display text-2xl font-bold tracking-[-0.02em] text-[var(--frost)]">{d.name}</h2>
            <p className="mt-4 flex-1 text-sm leading-relaxed text-[var(--muted)]">{d.summary}</p>
            <p className="mt-5 border-t border-[var(--ice-line)] pt-4 font-mono text-[11px] leading-relaxed tracking-[0.04em] text-[var(--muted)]">{d.who}</p>
            <Link to={`/divisions/${d.slug}`} className="mt-6 inline-flex font-mono text-[11px] tracking-[0.14em] text-[var(--cryo)] transition-colors hover:text-[var(--frost)]">
              [ VIEW DIVISION ]
            </Link>
          </article>
        ))}
      </div>
    </PageShell>
  )
}

import { Link, useParams } from 'react-router-dom'
import { divisions } from '../data/divisions'
import { PageShell } from '../components/layout/PageShell'

export default function DivisionDetailPage() {
  const { slug } = useParams()
  const division = divisions.find((d) => d.slug === slug)
  if (!division) {
    return (
      <PageShell eyebrow="DIVISION" title="NOT FOUND" intro="This division page could not be found.">
        <Link to="/divisions" className="btn-secondary">[ BACK TO DIVISIONS ]</Link>
      </PageShell>
    )
  }
  return (
    <PageShell eyebrow="DIVISION" title={division.name.toUpperCase()} intro={division.summary}>
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="font-mono text-[11px] tracking-[0.16em] text-[var(--frost)]">SERVICES</p>
          <ul className="mt-5 space-y-0">
            {division.services.map((s) => (
              <li key={s} className="border-t border-[var(--ice-line)] py-4 text-sm leading-relaxed text-[var(--muted)]">{s}</li>
            ))}
          </ul>
        </div>
        <aside className="panel h-fit p-6 md:p-7 lg:col-span-5">
          <p className="font-mono text-[11px] tracking-[0.16em] text-[var(--frost)]">WHO IT'S FOR</p>
          <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">{division.who}</p>
          <div className="mt-8 border-t border-[var(--ice-line)] pt-8">
            <p className="font-mono text-[11px] tracking-[0.16em] text-[var(--frost)]">ENGAGE</p>
            <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">Contact TechStuff to discuss your needs, scope, and next steps.</p>
            <Link to="/contact" className="btn-primary mt-6">[ CONTACT US ]</Link>
          </div>
        </aside>
      </div>
    </PageShell>
  )
}

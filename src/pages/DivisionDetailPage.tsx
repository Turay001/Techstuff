import { Link, useParams } from 'react-router-dom'
import { divisions } from '../data/divisions'
import { PageShell } from '../components/layout/PageShell'

export default function DivisionDetailPage() {
  const { slug } = useParams()
  const division = divisions.find((d) => d.slug === slug)
  if (!division) {
    return (
      <PageShell eyebrow="DIVISION" title="NOT FOUND" intro="This division page could not be found.">
        <Link to="/divisions" className="font-mono text-[11px] tracking-[0.14em] text-[var(--cryo)]">[ BACK TO DIVISIONS ]</Link>
      </PageShell>
    )
  }
  return (
    <PageShell eyebrow="DIVISION" title={division.name.toUpperCase()} intro={division.summary}>
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h2 className="font-display text-2xl text-[var(--frost)]">Services</h2>
          <ul className="mt-5 space-y-3">
            {division.services.map((s) => <li key={s} className="border-t border-[var(--ice-line)] pt-3 text-sm text-[var(--muted)]">{s}</li>)}
          </ul>
        </div>
        <aside className="lg:col-span-5 border border-[var(--ice-line)] p-6">
          <p className="font-mono text-[11px] tracking-[0.16em] text-[var(--frost)]">WHO IT'S FOR</p>
          <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">{division.who}</p>
          <p className="mt-8 font-mono text-[11px] tracking-[0.16em] text-[var(--frost)]">ENGAGE</p>
          <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">Contact TechStuff to discuss your needs, scope, and next steps.</p>
          <Link to="/contact" className="mt-6 inline-block font-mono text-[11px] tracking-[0.14em] text-[var(--cryo)] hover:text-[var(--frost)]">[ CONTACT US ]</Link>
        </aside>
      </div>
    </PageShell>
  )
}

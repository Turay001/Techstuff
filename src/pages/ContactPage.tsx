import { content } from '../data/content'
import { PageShell } from '../components/layout/PageShell'

export default function ContactPage() {
  return (
    <PageShell eyebrow="CONTACT" title="REACH TECHSTUFF" intro="Have a project, a system to fix, or something to learn? Get in touch.">
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="panel p-6 md:p-8 lg:col-span-7">
          <p className="font-mono text-[11px] tracking-[0.14em] text-[var(--frost)]">EMAIL</p>
          <a href={`mailto:${content.contact.email}?subject=${encodeURIComponent(content.contact.mailSubject)}`} className="mt-4 inline-block font-display text-2xl font-bold tracking-[-0.02em] text-[var(--cryo)] transition-colors hover:text-[var(--frost)] md:text-3xl">
            {content.contact.email}
          </a>
          <p className="mt-6 max-w-xl text-sm leading-relaxed text-[var(--muted)]">Email is the verified/default contact channel in this build. Phone, address, and hours are omitted until owner-verified.</p>
          <div className="mt-8 border-t border-[var(--ice-line)] pt-6">
            <p className="font-mono text-[10px] tracking-[0.14em] text-[var(--muted)]">LOCATION</p>
            <p className="mt-2 text-sm text-[var(--muted)]">Freetown, Sierra Leone <span className="text-[var(--muted)]">(address details pending verification)</span></p>
          </div>
        </div>
        <aside className="panel p-6 md:p-8 lg:col-span-5">
          <p className="font-mono text-[11px] tracking-[0.14em] text-[var(--frost)]">WHAT TO INCLUDE</p>
          <ul className="mt-5 space-y-0">
            {['What you need built, fixed, or learned.', 'Your timeline or urgency.', 'Any relevant context, systems, or files.'].map((i) => (
              <li key={i} className="border-t border-[var(--ice-line)] py-4 text-sm leading-relaxed text-[var(--muted)]">{i}</li>
            ))}
          </ul>
        </aside>
      </div>
    </PageShell>
  )
}

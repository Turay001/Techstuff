import { content } from '../data/content'
import { PageShell } from '../components/layout/PageShell'

export default function ContactPage() {
  return (
    <PageShell eyebrow="CONTACT" title="REACH TECHSTUFF" intro="Have a project, a system to fix, or something to learn? Get in touch.">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7 border border-[var(--ice-line)] p-6">
          <p className="font-mono text-[11px] tracking-[0.14em] text-[var(--frost)]">EMAIL</p>
          <a href={`mailto:${content.contact.email}?subject=${encodeURIComponent(content.contact.mailSubject)}`} className="mt-4 inline-block text-lg text-[var(--cryo)] hover:text-[var(--frost)]">{content.contact.email}</a>
          <p className="mt-6 text-sm text-[var(--muted)]">Email is the verified/default contact channel in this build. Phone, address, and hours are omitted until owner-verified.</p>
        </div>
        <aside className="lg:col-span-5 border border-[var(--ice-line)] p-6 text-sm text-[var(--muted)]">
          <p className="font-mono text-[11px] tracking-[0.14em] text-[var(--frost)]">WHAT TO INCLUDE</p>
          <ul className="mt-4 space-y-3">
            {['What you need built, fixed, or learned.', 'Your timeline or urgency.', 'Any relevant context, systems, or files.'].map((i) => <li key={i} className="border-t border-[var(--ice-line)] pt-3">{i}</li>)}
          </ul>
        </aside>
      </div>
    </PageShell>
  )
}

import { content } from '../data/content'
import { PageShell } from '../components/layout/PageShell'

export default function AboutPage() {
  return (
    <PageShell eyebrow="ABOUT" title="WHO WE ARE" intro={content.brand.oneLiner}>
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-8 text-base leading-relaxed text-[var(--muted)]">
          <section>
            <h2 className="font-display text-2xl text-[var(--frost)]">Mission</h2>
            <p className="mt-3">We build practical technology that helps people and organizations work smarter, connect reliably, and grow with confidence.</p>
          </section>
          <section>
            <h2 className="font-display text-2xl text-[var(--frost)]">Vision</h2>
            <p className="mt-3">To be a trusted technology organization delivering smart tools and real impact across the communities we serve.</p>
          </section>
          <section>
            <h2 className="font-display text-2xl text-[var(--frost)]">Values</h2>
            <ul className="mt-4 space-y-3">
              {['Clarity in how we build and communicate.', 'Reliability in the systems and support we deliver.', 'Practical innovation focused on real needs.', 'Skill-building through training and knowledge sharing.'].map((v) => (
                <li key={v} className="border-t border-[var(--ice-line)] pt-3">{v}</li>
              ))}
            </ul>
          </section>
        </div>
        <aside className="lg:col-span-5 border border-[var(--ice-line)] p-6">
          <p className="font-mono text-[11px] tracking-[0.16em] text-[var(--frost)]">ORGANIZATION FACTS</p>
          <dl className="mt-5 space-y-4 text-sm text-[var(--muted)]">
            <div><dt className="font-mono text-[10px] tracking-[0.14em] text-[var(--cryo)]">FOUNDED</dt><dd className="mt-1">{content.about.founded} (owner verification pending)</dd></div>
            <div><dt className="font-mono text-[10px] tracking-[0.14em] text-[var(--cryo)]">LOCATION</dt><dd className="mt-1">{content.about.location} (owner verification pending)</dd></div>
            <div><dt className="font-mono text-[10px] tracking-[0.14em] text-[var(--cryo)]">FOCUS</dt><dd className="mt-1">{content.about.focus}</dd></div>
          </dl>
        </aside>
      </div>
    </PageShell>
  )
}

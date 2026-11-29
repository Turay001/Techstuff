import { content } from '../data/content'
import { PageShell } from '../components/layout/PageShell'

export default function AboutPage() {
  return (
    <PageShell eyebrow="ABOUT" title="WHO WE ARE" intro={content.brand.oneLiner}>
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="space-y-10 text-base leading-relaxed text-[var(--muted)] lg:col-span-7">
          <section>
            <p className="font-mono text-[11px] tracking-[0.16em] text-[var(--cryo)]">MISSION</p>
            <h2 className="mt-3 font-display text-2xl font-bold text-[var(--frost)] md:text-3xl">Practical technology, real outcomes.</h2>
            <p className="mt-4">We build practical technology that helps people and organizations work smarter, connect reliably, and grow with confidence.</p>
          </section>
          <section className="border-t border-[var(--ice-line)] pt-10">
            <p className="font-mono text-[11px] tracking-[0.16em] text-[var(--cryo)]">VISION</p>
            <h2 className="mt-3 font-display text-2xl font-bold text-[var(--frost)] md:text-3xl">Trusted impact across communities.</h2>
            <p className="mt-4">To be a trusted technology organization delivering smart tools and real impact across the communities we serve.</p>
          </section>
          <section className="border-t border-[var(--ice-line)] pt-10">
            <p className="font-mono text-[11px] tracking-[0.16em] text-[var(--cryo)]">VALUES</p>
            <ul className="mt-5 space-y-0">
              {['Clarity in how we build and communicate.', 'Reliability in the systems and support we deliver.', 'Practical innovation focused on real needs.', 'Skill-building through training and knowledge sharing.'].map((v) => (
                <li key={v} className="border-t border-[var(--ice-line)] py-4 text-sm md:text-base">{v}</li>
              ))}
            </ul>
          </section>
        </div>
        <aside className="panel h-fit p-6 md:p-7 lg:col-span-5">
          <p className="font-mono text-[11px] tracking-[0.16em] text-[var(--frost)]">ORGANIZATION FACTS</p>
          <dl className="mt-6 space-y-5 text-sm text-[var(--muted)]">
            <div className="border-t border-[var(--ice-line)] pt-4">
              <dt className="font-mono text-[10px] tracking-[0.14em] text-[var(--cryo)]">FOUNDED</dt>
              <dd className="mt-2">{content.about.founded} <span className="text-[var(--muted)]">(owner verification pending)</span></dd>
            </div>
            <div className="border-t border-[var(--ice-line)] pt-4">
              <dt className="font-mono text-[10px] tracking-[0.14em] text-[var(--cryo)]">LOCATION</dt>
              <dd className="mt-2">{content.about.location} <span className="text-[var(--muted)]">(owner verification pending)</span></dd>
            </div>
            <div className="border-t border-[var(--ice-line)] pt-4">
              <dt className="font-mono text-[10px] tracking-[0.14em] text-[var(--cryo)]">FOCUS</dt>
              <dd className="mt-2">{content.about.focus}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </PageShell>
  )
}

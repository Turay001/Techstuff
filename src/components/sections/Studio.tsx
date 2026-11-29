import { content } from '../../data/content'

export function Studio() {
  return (
    <section id="studio" aria-label="Studio information" className="relative bg-[var(--void)] px-6 py-24 md:px-12 lg:px-20">
      <div className="mx-auto max-w-7xl">
        <p className="mb-5 font-mono text-[11px] tracking-[0.22em] text-[var(--cryo)]">05 // STUDIO</p>
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="font-display text-[clamp(2.2rem,5vw,4.5rem)] font-bold leading-[0.95] tracking-[-0.04em] text-[var(--frost)]">
              {content.studio.heading}
            </h2>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-[var(--muted)]">{content.studio.intro}</p>
            <div className="mt-10 space-y-4 border-t border-[var(--ice-line)] pt-6 text-sm text-[var(--muted)]">
              <p><span className="font-mono text-[11px] tracking-[0.14em] text-[var(--frost)]">ABOUT</span></p>
              <p>{content.about.founded} · {content.about.location}</p>
              <p>{content.about.focus}</p>
            </div>
          </div>
          <div className="lg:col-span-7">
            <p className="font-mono text-[11px] tracking-[0.18em] text-[var(--frost)]">SERVICE LINES</p>
            <div className="mt-6 space-y-0">
              {content.studio.serviceLines.map((s) => (
                <article key={s.title} className="border-t border-[var(--ice-line)] py-5">
                  <h3 className="font-display text-xl font-semibold text-[var(--frost)]">{s.title}</h3>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">{s.description}</p>
                  <p className="mt-2 font-mono text-[11px] tracking-[0.08em] text-[var(--muted)]">{s.forWho}</p>
                </article>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-16 grid gap-10 border-t border-[var(--ice-line)] pt-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="font-mono text-[11px] tracking-[0.18em] text-[var(--frost)]">HOW TO ENGAGE</p>
            <ol className="mt-5 space-y-4">
              {content.studio.engage.map((step, i) => (
                <li key={step} className="flex gap-4 text-sm text-[var(--muted)]">
                  <span className="font-mono text-[11px] tracking-[0.14em] text-[var(--cryo)]">0{i + 1}</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="lg:col-span-7">
            <p className="font-mono text-[11px] tracking-[0.18em] text-[var(--frost)]">CONTACT</p>
            <p className="mt-5 text-sm text-[var(--muted)]">
              <a className="hover:text-[var(--frost)]" href={`mailto:${content.contact.email}`}>{content.contact.email}</a>
            </p>
            {content.social.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-4 font-mono text-[11px] tracking-[0.12em] text-[var(--muted)]">
                {content.social.map((s) => <a key={s.url} href={s.url} target="_blank" rel="noreferrer noopener" className="hover:text-[var(--frost)]">{s.label}</a>)}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

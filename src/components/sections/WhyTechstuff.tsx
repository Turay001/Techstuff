import { Reveal } from '../ui/Reveal'

function WhyIcon({ kind }: { kind: 'local' | 'practical' | 'range' | 'partner' }) {
  const c = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  switch (kind) {
    case 'local':
      return <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" {...c}><path d="M3 7.5 12 3l9 4.5-9 4.5-9-4.5Z" /><path d="M7 9.8V14c0 1.7 2.2 3 5 3s5-1.3 5-3V9.8" /></svg>
    case 'practical':
      return <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" {...c}><circle cx="12" cy="12" r="8" /><path d="M12 8v5l3 2" /></svg>
    case 'range':
      return <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" {...c}><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></svg>
    case 'partner':
      return <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" {...c}><path d="M16 11a3 3 0 1 0-2.2-5" /><path d="M8 11a3 3 0 1 1 2.2-5" /><path d="M3 20c0-2.8 2.2-5 5-5" /><path d="M21 20c0-2.8-2.2-5-5-5" /><path d="M8 20c0-2.2 1.8-4 4-4s4 1.8 4 4" /></svg>
  }
}

const items = [
  {
    kind: 'local' as const,
    title: 'Rooted in Sierra Leone',
    desc: 'Founded in 2022 at UNIMTECH in Freetown, we build technology grounded in local realities.',
  },
  {
    kind: 'practical' as const,
    title: 'Practical by design',
    desc: 'We focus on tools that solve real problems — clear, useful, and ready for everyday work.',
  },
  {
    kind: 'range' as const,
    title: 'One team, three strengths',
    desc: 'Services, products, and Academy under one roof — so you can build, learn, and grow with us.',
  },
  {
    kind: 'partner' as const,
    title: 'Built with you',
    desc: 'We listen, scope clearly, and work alongside you from the first conversation to ongoing support.',
  },
]

export function WhyTechstuff() {
  return (
    <section className="section-dark px-5 py-20 sm:px-6 sm:py-24 md:px-12 md:py-28" aria-labelledby="why-heading">
      <div className="mx-auto max-w-7xl">
        <Reveal>
          <div className="max-w-3xl">
            <p className="section-kicker">Why TechStuff</p>
            <h2 id="why-heading" className="section-title mt-5">
              A technology partner you can
              <span className="accent-serif"> actually work with.</span>
            </h2>
            <p className="section-body mt-5">
              We combine technical skill with practical understanding — so the solutions we build make sense for the people who use them.
            </p>
          </div>
        </Reveal>

        <div className="trust-grid mt-12">
          {items.map((item, i) => (
            <Reveal key={item.title} delay={i * 70}>
              <div className="trust-item h-full">
                <div className="trust-item-icon" aria-hidden="true">
                  <WhyIcon kind={item.kind} />
                </div>
                <h3 className="trust-item-title">{item.title}</h3>
                <p className="trust-item-desc">{item.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

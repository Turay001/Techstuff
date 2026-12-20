import { Link } from 'react-router-dom'
import { Reveal } from '../ui/Reveal'

function FeatureIcon({ kind }: { kind: 'scope' | 'build' | 'local' | 'support' }) {
  const c = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  switch (kind) {
    case 'scope':
      return <svg viewBox="0 0 24 24" aria-hidden="true" {...c}><circle cx="11" cy="11" r="6" /><path d="m20 20-3.5-3.5" /><path d="M8 11h6M11 8v6" /></svg>
    case 'build':
      return <svg viewBox="0 0 24 24" aria-hidden="true" {...c}><path d="M4 7h16M4 12h10M4 17h7" /><path d="m17 13 2 2 3-4" /></svg>
    case 'local':
      return <svg viewBox="0 0 24 24" aria-hidden="true" {...c}><path d="M12 21s-6-5.4-6-10a6 6 0 1 1 12 0c0 4.6-6 10-6 10Z" /><circle cx="12" cy="11" r="2.3" /></svg>
    case 'support':
      return <svg viewBox="0 0 24 24" aria-hidden="true" {...c}><path d="M12 3 19 6v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3Z" /><path d="m9 12 2 2 4-5" /></svg>
  }
}

const features = [
  {
    kind: 'scope' as const,
    title: 'Built around the real problem',
    desc: 'We start by understanding your workflow, constraints, and goals before we recommend a solution.',
  },
  {
    kind: 'build' as const,
    title: 'Practical, maintainable systems',
    desc: 'Clear scope, useful features, and foundations your team can actually keep using.',
  },
  {
    kind: 'local' as const,
    title: 'Made for local realities',
    desc: 'Based in Freetown, we design technology that fits how people and businesses work in Sierra Leone.',
  },
  {
    kind: 'support' as const,
    title: 'Support beyond the handoff',
    desc: 'From setup and fixes to improvements, we stay useful after the first delivery.',
  },
]

export function FeatureSplit() {
  return (
    <section className="section-light px-5 py-20 sm:px-6 sm:py-24 md:px-12 md:py-28" aria-labelledby="feature-split-heading">
      <div className="mx-auto max-w-7xl">
        <div className="feature-split">
          <Reveal className="feature-split-media">
            <div className="feature-mock-frame">
              <div className="window-chrome" aria-hidden="true">
                <span className="window-dot gold" />
                <span className="window-dot" />
                <span className="window-dot" />
                <span className="ml-3 font-mono text-[9px] tracking-[0.12em] text-[#8A8292]">techstuff.project</span>
              </div>
              <div className="window-body">
                {/* Original illustrative mockup */}
                <div className="grid gap-4 md:grid-cols-[1.1fr_0.9fr]" aria-hidden="true">
                  <div className="rounded-[14px] border border-[rgba(30,21,36,0.1)] bg-[#FBF8FC] p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="font-mono text-[9px] tracking-[0.14em] text-[#8A6A3D]">PROJECT OVERVIEW</p>
                        <p className="mt-2 font-display text-[1.1rem] font-bold tracking-[-0.02em] text-[#1E1524]">Business website</p>
                      </div>
                      <span className="rounded-full bg-[rgba(197,166,106,0.14)] px-3 py-1 font-mono text-[9px] tracking-[0.1em] text-[#7A5E2E]">IN PROGRESS</span>
                    </div>
                    <div className="mt-5 space-y-3">
                      {[
                        { label: 'Discovery & scope', w: '100%', done: true },
                        { label: 'Design & content', w: '72%', done: true },
                        { label: 'Build & testing', w: '38%', done: false },
                        { label: 'Launch & support', w: '10%', done: false },
                      ].map((row) => (
                        <div key={row.label}>
                          <div className="mb-1.5 flex items-center justify-between gap-3">
                            <span className="text-[11px] text-[#5E5566]">{row.label}</span>
                            <span className={`h-2 w-2 rounded-full ${row.done ? 'bg-[#C5A66A]' : 'bg-[#DDD5E0]'}`} />
                          </div>
                          <div className="h-2 rounded-full bg-[#EAE4EE]">
                            <div className="h-2 rounded-full bg-[#C5A66A]" style={{ width: row.w }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col gap-4">
                    <div className="rounded-[14px] border border-[rgba(30,21,36,0.1)] bg-[#1A1122] p-4 text-[#F5F1EC]">
                      <p className="font-mono text-[9px] tracking-[0.14em] text-[#D8C08A]">WHAT YOU GET</p>
                      <ul className="mt-3 space-y-2 text-[12px] leading-relaxed text-[#D7CEDB]">
                        <li className="flex gap-2"><span className="mt-[6px] h-1.5 w-1.5 rounded-full bg-[#C5A66A]" />Clear scope & timeline</li>
                        <li className="flex gap-2"><span className="mt-[6px] h-1.5 w-1.5 rounded-full bg-[#C5A66A]" />Mobile-ready design</li>
                        <li className="flex gap-2"><span className="mt-[6px] h-1.5 w-1.5 rounded-full bg-[#C5A66A]" />Handoff & support</li>
                      </ul>
                    </div>
                    <div className="rounded-[14px] border border-[rgba(30,21,36,0.1)] bg-[#FBF8FC] p-4">
                      <p className="font-mono text-[9px] tracking-[0.14em] text-[#8A6A3D]">CHANNELS</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {['Web', 'WhatsApp', 'AI', 'Support'].map((t) => (
                          <span key={t} className="rounded-full border border-[rgba(30,21,36,0.1)] bg-white px-3 py-1 text-[10px] text-[#5E5566]">{t}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="floating-caption">
                <span className="cap-dot" aria-hidden="true" />
                <span>From idea to working solution</span>
              </div>
            </div>
          </Reveal>

          <Reveal className="feature-split-copy" delay={100}>
            <p className="section-kicker">Why it works</p>
            <h2 id="feature-split-heading" className="section-title mt-5" style={{ color: '#1A1420' }}>
              Technology that fits
              <span className="block accent-serif">the way you work.</span>
            </h2>
            <p className="section-body mt-5" style={{ color: '#5E5566' }}>
              We don’t just build things and disappear. We shape practical tools around your real needs, then help you keep them running.
            </p>

            <ul className="feature-list">
              {features.map((f) => (
                <li key={f.title} className="feature-list-item">
                  <span className="icon-chip" aria-hidden="true"><FeatureIcon kind={f.kind} /></span>
                  <div>
                    <p className="feature-list-title">{f.title}</p>
                    <p className="feature-list-desc">{f.desc}</p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-9">
              <Link to="/about" className="btn-pill-secondary on-light">
                <span>Learn about TechStuff</span>
                <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M5 12h14M13 7l5 5-5 5"/></svg>
              </Link>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

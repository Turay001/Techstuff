import { Link } from 'react-router-dom'
import { academy } from '../../content/academy'
import { products } from '../../content/products'
import { Reveal } from '../ui/Reveal'

function ProductVisual({ slug }: { slug: string }) {
  if (slug === 'celebr') {
    return (
      <svg viewBox="0 0 320 200" width="100%" height="100%" aria-hidden="true" role="img">
        <defs>
          <linearGradient id="cel-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#6A5A50" />
            <stop offset="100%" stopColor="#2A1F2E" />
          </linearGradient>
        </defs>
        <rect width="320" height="200" fill="url(#cel-g)" />
        <circle cx="250" cy="50" r="70" fill="rgba(197,166,106,0.12)" />
        <circle cx="70" cy="160" r="55" fill="rgba(245,241,236,0.05)" />
        <rect x="34" y="38" width="252" height="132" rx="12" fill="rgba(16,8,23,0.45)" stroke="rgba(245,241,236,0.14)" />
        <rect x="34" y="38" width="252" height="28" rx="12" fill="rgba(245,241,236,0.05)" />
        <circle cx="52" cy="52" r="4" fill="rgba(197,166,106,0.7)" />
        <circle cx="64" cy="52" r="4" fill="rgba(245,241,236,0.2)" />
        <circle cx="76" cy="52" r="4" fill="rgba(245,241,236,0.2)" />
        <text x="150" y="56" fontFamily="Georgia,serif" fontSize="11" fill="rgba(245,241,236,0.72)" textAnchor="middle">Celebr marketplace</text>
        <rect x="52" y="84" width="58" height="58" rx="10" fill="rgba(197,166,106,0.16)" stroke="rgba(197,166,106,0.28)" />
        <path d="M81 101 L84 107 L90 107 L85 111 L87 117 L81 113 L75 117 L77 111 L72 107 L78 107 Z" fill="none" stroke="rgba(216,192,138,0.9)" strokeWidth="1.2" />
        <rect x="122" y="84" width="146" height="10" rx="5" fill="rgba(245,241,236,0.12)" />
        <rect x="122" y="102" width="100" height="8" rx="4" fill="rgba(245,241,236,0.08)" />
        <rect x="122" y="120" width="72" height="22" rx="11" fill="rgba(197,166,106,0.22)" stroke="rgba(197,166,106,0.35)" />
        <text x="158" y="135" fontFamily="monospace" fontSize="7" fill="#E8D9B8" textAnchor="middle" letterSpacing="1">EXPLORE</text>
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 320 200" width="100%" height="100%" aria-hidden="true" role="img">
      <defs>
        <linearGradient id="sms-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3E4654" />
          <stop offset="100%" stopColor="#1A1520" />
        </linearGradient>
      </defs>
      <rect width="320" height="200" fill="url(#sms-g)" />
      <circle cx="260" cy="150" r="70" fill="rgba(197,166,106,0.1)" />
      <rect x="34" y="34" width="252" height="136" rx="12" fill="rgba(16,8,23,0.45)" stroke="rgba(245,241,236,0.14)" />
      <rect x="34" y="34" width="252" height="28" rx="12" fill="rgba(245,241,236,0.05)" />
      <circle cx="52" cy="48" r="4" fill="rgba(197,166,106,0.7)" />
      <circle cx="64" cy="48" r="4" fill="rgba(245,241,236,0.2)" />
      <circle cx="76" cy="48" r="4" fill="rgba(245,241,236,0.2)" />
      <text x="160" y="52" fontFamily="Georgia,serif" fontSize="10" fill="rgba(245,241,236,0.72)" textAnchor="middle">School Management System</text>
      <rect x="52" y="78" width="72" height="74" rx="8" fill="rgba(245,241,236,0.04)" stroke="rgba(245,241,236,0.1)" />
      <rect x="60" y="88" width="40" height="5" rx="2.5" fill="rgba(197,166,106,0.4)" />
      <rect x="60" y="100" width="52" height="4" rx="2" fill="rgba(245,241,236,0.1)" />
      <rect x="60" y="110" width="48" height="4" rx="2" fill="rgba(245,241,236,0.1)" />
      <rect x="60" y="120" width="44" height="4" rx="2" fill="rgba(245,241,236,0.1)" />
      <rect x="136" y="78" width="132" height="34" rx="8" fill="rgba(197,166,106,0.1)" stroke="rgba(197,166,106,0.2)" />
      <text x="148" y="99" fontFamily="monospace" fontSize="7" fill="#D8C08A" letterSpacing="1">STUDENTS · CLASSES · RECORDS</text>
      <rect x="136" y="120" width="62" height="32" rx="8" fill="rgba(245,241,236,0.04)" stroke="rgba(245,241,236,0.1)" />
      <rect x="206" y="120" width="62" height="32" rx="8" fill="rgba(245,241,236,0.04)" stroke="rgba(245,241,236,0.1)" />
      <text x="167" y="140" fontFamily="monospace" fontSize="7" fill="rgba(245,241,236,0.55)" textAnchor="middle">ATTENDANCE</text>
      <text x="237" y="140" fontFamily="monospace" fontSize="7" fill="rgba(245,241,236,0.55)" textAnchor="middle">REPORTS</text>
    </svg>
  )
}

export function FeaturedWork() {
  const featuredCourse = academy.courses[0]

  return (
    <section className="section-dark px-5 py-20 sm:px-6 sm:py-24 md:px-12 md:py-28" aria-labelledby="work-heading">
      <div className="mx-auto max-w-7xl">
        <Reveal>
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="section-kicker">Products & Academy</p>
              <h2 id="work-heading" className="section-title mt-5">
                Built to be useful.
                <span className="block accent-serif">Made to grow.</span>
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="section-body">
                We’re building practical digital products and hands-on training for real-world needs in Sierra Leone and beyond.
              </p>
            </div>
          </div>
        </Reveal>

        <div className="mt-12 grid gap-5 lg:grid-cols-12">
          <div className="grid gap-5 md:grid-cols-2 lg:col-span-7">
            {products.map((product, i) => (
              <Reveal key={product.slug} delay={i * 80}>
                <Link to={`/products/${product.slug}`} className="service-grid-card h-full" aria-label={`View product: ${product.name}`}>
                  <div className="service-grid-media" style={{ aspectRatio: '16 / 10' }}>
                    <ProductVisual slug={product.slug} />
                  </div>
                  <div className="service-grid-body">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-mono text-[9px] tracking-[0.16em] text-[#B8AEBF] uppercase">{product.category}</p>
                      <span className="rounded-full border border-[rgba(197,166,106,0.25)] px-2.5 py-1 font-mono text-[8px] tracking-[0.12em] text-[#D8C08A] uppercase">{product.statusLabel}</span>
                    </div>
                    <h3 className="service-grid-title mt-1">{product.name}</h3>
                    <p className="service-grid-desc">{product.shortDescription}</p>
                    <span className="service-grid-arrow">
                      <span>{product.ctaText}</span>
                      <span className="arr" aria-hidden="true">→</span>
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>

          <Reveal delay={120} className="lg:col-span-5">
            <div className="flex h-full flex-col rounded-[16px] border border-[rgba(245,241,236,0.1)] bg-[#18111F] p-6 md:p-8">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-[10px] tracking-[0.18em] text-[var(--cryo)]">TECHSTUFF ACADEMY</p>
                  <p className="mt-2 text-sm text-[#CFC6D4]">Practical learning for real skills.</p>
                </div>
                <span className="rounded-full border border-[rgba(197,166,106,0.25)] px-2.5 py-1 font-mono text-[8px] tracking-[0.12em] text-[#D8C08A] uppercase">
                  {featuredCourse?.registrationOpen ? 'Registration open' : 'Programmes'}
                </span>
              </div>

              <h3 className="mt-6 font-display text-[clamp(1.8rem,3vw,2.6rem)] font-bold leading-[1.04] tracking-[-0.03em] text-[var(--frost)]">
                Learn by doing.
                <span className="block font-serif italic font-normal text-[var(--cryo)]">Grow by building.</span>
              </h3>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-[#CFC6D4]">
                Hands-on training designed for real-world use — from digital confidence to real technical skills.
              </p>

              {featuredCourse && (
                <Link to={`/academy/${featuredCourse.slug}`} className="mt-7 block rounded-[14px] border border-[rgba(197,166,106,0.18)] bg-[rgba(197,166,106,0.05)] p-5 transition-colors hover:border-[rgba(197,166,106,0.35)] hover:bg-[rgba(197,166,106,0.08)]">
                  <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#B8AEBF]">Featured programme</p>
                  <p className="mt-3 font-serif text-[1.7rem] leading-[1.15] text-[var(--frost)]">{featuredCourse.name}</p>
                  <p className="mt-2 text-sm leading-relaxed text-[#CFC6D4]">{featuredCourse.metaDescription}</p>
                  <p className="mt-4 font-mono text-[9px] tracking-[0.14em] text-[#B8AEBF]">
                    {featuredCourse.format} <span className="mx-2 text-[rgba(197,166,106,0.5)]">·</span> {featuredCourse.duration} <span className="mx-2 text-[rgba(197,166,106,0.5)]">·</span> {featuredCourse.level}
                  </p>
                </Link>
              )}

              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/academy" className="btn-pill-primary">
                  <span>Explore the Academy</span>
                  <span className="btn-arrow-chip" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="m12 6 6 6-6 6" /></svg>
                  </span>
                </Link>
              </div>
            </div>
          </Reveal>
        </div>

        <Reveal delay={160}>
          <div className="mt-6 rounded-[16px] border border-[rgba(245,241,236,0.1)] bg-[rgba(255,255,255,0.02)] p-6 md:flex md:items-center md:justify-between md:gap-6 md:p-7">
            <div>
              <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--cryo)]">NEED SOMETHING SPECIFIC?</p>
              <p className="mt-2 text-sm leading-relaxed text-[#CFC6D4]">Every project is different. Tell us what you need and we’ll shape the right scope together.</p>
            </div>
            <Link to="/contact" className="btn-pill-secondary mt-5 md:mt-0 shrink-0">
              <span>Request a quote</span>
              <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M5 12h14M13 7l5 5-5 5"/></svg>
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

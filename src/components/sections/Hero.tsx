import { Link } from 'react-router-dom'
import { home } from '../../content/home'
import { services } from '../../content/services'

type ServiceIconKind = 'code' | 'ai' | 'support' | 'network' | 'creative'

function ServiceLineIcon({ kind }: { kind: ServiceIconKind }) {
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  switch (kind) {
    case 'code':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" {...common}>
          <polyline points="8 7 3 12 8 17" />
          <polyline points="16 7 21 12 16 17" />
          <line x1="13" y1="6" x2="11" y2="18" />
        </svg>
      )
    case 'ai':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" {...common}>
          <path d="M12 3v3M12 18v3M4.5 12H3M21 12h-1.5M6.2 6.2 5 5M19 19l-1.2-1.2M17.8 6.2 19 5M5 19l1.2-1.2" />
          <circle cx="12" cy="12" r="3.5" />
          <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
        </svg>
      )
    case 'support':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" {...common}>
          <path d="M14.5 6.5 17 4l3 3-2.5 2.5" />
          <path d="m13.5 7.5 3 3-7.5 7.5H6v-3z" />
          <path d="M5 20h14" />
        </svg>
      )
    case 'network':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" {...common}>
          <circle cx="7" cy="7" r="2.2" />
          <circle cx="17" cy="7" r="2.2" />
          <circle cx="12" cy="17" r="2.2" />
          <path d="M8.8 8.5 10.5 15M15.2 8.5 13.5 15M9.2 7h5.6" />
        </svg>
      )
    case 'creative':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" {...common}>
          <path d="M12 3 13.8 8.2 19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" />
          <path d="M18.5 14.5 19.2 16.3 21 17l-1.8.7-.7 1.8-.7-1.8L16 17l1.8-.7z" />
        </svg>
      )
  }
}

const fanItems: { slug: string; icon: ServiceIconKind; tint: string; label: string; desc: string; rotate: number; z: number }[] = [
  {
    slug: 'software-web-development',
    icon: 'code',
    tint: 'linear-gradient(180deg, #5A475F 0%, #3E3045 100%)',
    label: 'Software & Web',
    desc: 'Websites, apps, and systems built around real work.',
    rotate: -6,
    z: 1,
  },
  {
    slug: 'ai-automation',
    icon: 'ai',
    tint: 'linear-gradient(180deg, #6A5A50 0%, #4A3E38 100%)',
    label: 'AI & Automation',
    desc: 'Practical AI and workflows that save time.',
    rotate: -3,
    z: 2,
  },
  {
    slug: 'it-support-computer-services',
    icon: 'support',
    tint: 'linear-gradient(180deg, #3A2942 0%, #271B2E 100%)',
    label: 'IT Support',
    desc: 'Reliable repairs, setup, and hands-on help.',
    rotate: 0,
    z: 5,
  },
  {
    slug: 'networking-infrastructure',
    icon: 'network',
    tint: 'linear-gradient(180deg, #3E4654 0%, #2C333D 100%)',
    label: 'Networking',
    desc: 'Stable connectivity for offices and teams.',
    rotate: 3,
    z: 3,
  },
  {
    slug: 'creative-digital-services',
    icon: 'creative',
    tint: 'linear-gradient(180deg, #4C4A3C 0%, #36352B 100%)',
    label: 'Creative & Digital',
    desc: 'Clear branding and digital communication.',
    rotate: 6,
    z: 1,
  },
]

function ArrowChip() {
  return (
    <span className="btn-arrow-chip" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 12h14" />
        <path d="m12 6 6 6-6 6" />
      </svg>
    </span>
  )
}

export function Hero() {
  return (
    <section className="hero-v2" aria-label="TechStuff introduction">
      <div className="hero-glow" aria-hidden="true" />
      <div className="hero-gridline" aria-hidden="true" />

      <div className="relative mx-auto max-w-7xl px-5 pb-10 pt-12 sm:px-6 sm:pb-14 sm:pt-16 md:px-12 md:pt-20 lg:px-20">
        <div className="mx-auto max-w-4xl text-center">
          <p className="hero-enter hero-enter-d1">
            <span className="pill-badge">
              <span className="pill-badge-dot" aria-hidden="true" />
              Software <span aria-hidden="true">·</span> AI <span aria-hidden="true">·</span> IT Support
            </span>
          </p>

          <h1 className="hero-enter hero-enter-d2 hero-headline mt-7">
            <span className="block">Smart tools.</span>
            <span className="block accent-serif">Real impact.</span>
          </h1>

          <p className="hero-enter hero-enter-d3 mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[#D7CEDB] sm:text-lg">
            {home.hero.description}
          </p>

          <div className="hero-enter hero-enter-d4 mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row sm:flex-wrap">
            <Link to="/contact" className="btn-pill-primary w-full sm:w-auto">
              <span>Start a project</span>
              <ArrowChip />
            </Link>
            <Link to="/services" className="btn-pill-secondary w-full sm:w-auto">
              <span>Explore our services</span>
              <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </Link>
          </div>

          <p className="mt-5 font-mono text-[10px] tracking-[0.16em] text-[#B8AEBF]">
            Freetown, Sierra Leone <span className="mx-2 text-[rgba(197,166,106,0.6)]" aria-hidden="true">•</span> Built for real work
          </p>
        </div>

        <div className="mt-10 md:mt-14" aria-label="TechStuff service areas">
          <div className="fan-row">
            {fanItems.map((item) => {
              const service = services.find((s) => s.slug === item.slug)
              return (
                <Link
                  key={item.slug}
                  to={`/services/${item.slug}`}
                  className="fan-card"
                  style={{ transform: `rotate(${item.rotate}deg) translateY(${Math.abs(item.rotate) * 1.5}px)`, zIndex: item.z }}
                  aria-label={`View service: ${service?.name ?? item.label}`}
                >
                  <div className="fan-card-art" style={{ background: item.tint }}>
                    <span className="fan-card-index" aria-hidden="true">/{service?.index ?? '00'}</span>
                    <span className="fan-card-badge">
                      <ServiceLineIcon kind={item.icon} />
                    </span>
                  </div>
                  <div className="fan-card-body">
                    <h2 className="fan-card-title">{item.label}</h2>
                    <p className="fan-card-desc">{item.desc}</p>
                    <span className="fan-card-cta">
                      <span>View service</span>
                      <svg aria-hidden="true" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M5 12h14M13 7l5 5-5 5"/></svg>
                    </span>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}

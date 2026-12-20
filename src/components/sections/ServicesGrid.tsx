import { Link } from 'react-router-dom'
import { services } from '../../content/services'
import { Reveal } from '../ui/Reveal'

function ContourPattern({ tint }: { tint: string }) {
  return (
    <svg className="media-bg" viewBox="0 0 400 300" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <defs>
        <style>{`.cl{fill:none;stroke:${tint};stroke-width:1}`}</style>
      </defs>
      <rect width="400" height="300" fill="transparent" />
      <path className="cl" d="M-20 240C40 210 80 250 140 220C200 190 240 210 300 180C340 160 380 170 430 150" />
      <path className="cl" d="M-20 200C40 170 90 210 150 180C210 150 250 170 310 140C350 120 390 130 430 110" />
      <path className="cl" d="M-20 160C50 130 90 170 160 140C220 110 260 130 320 100C360 80 390 95 430 70" />
      <path className="cl" d="M-20 120C50 95 100 130 170 100C230 75 270 95 330 65C360 48 395 60 430 38" />
      <path className="cl" d="M-20 80C60 55 110 90 180 60C240 35 280 58 340 30C370 14 400 28 430 10" />
      <path className="cl" d="M-20 280C30 260 80 285 140 260C210 230 250 250 310 225C360 205 390 215 430 195" />
    </svg>
  )
}

function MockVisual({ slug }: { slug: string }) {
  const common = { stroke: 'rgba(245,241,236,0.55)', strokeWidth: 1.4, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  const gold = { ...common, stroke: 'rgba(197,166,106,0.85)' }
  if (slug === 'software-web-development') {
    return (
      <svg viewBox="0 0 240 150" width="100%" height="100%" aria-hidden="true">
        <rect x="18" y="18" width="204" height="114" rx="8" {...common} />
        <line x1="18" y1="42" x2="222" y2="42" {...common} />
        <circle cx="32" cy="30" r="3" fill="rgba(197,166,106,0.7)" stroke="none" />
        <circle cx="42" cy="30" r="3" fill="rgba(245,241,236,0.2)" stroke="none" />
        <circle cx="52" cy="30" r="3" fill="rgba(245,241,236,0.2)" stroke="none" />
        <polyline points="52,72 40,86 52,100" {...gold} />
        <polyline points="82,72 94,86 82,100" {...gold} />
        <line x1="70" y1="70" x2="62" y2="102" {...common} />
        <line x1="115" y1="66" x2="190" y2="66" {...common} />
        <line x1="115" y1="82" x2="175" y2="82" {...common} />
        <line x1="115" y1="98" x2="160" y2="98" {...common} />
      </svg>
    )
  }
  if (slug === 'ai-automation') {
    return (
      <svg viewBox="0 0 240 150" width="100%" height="100%" aria-hidden="true">
        <circle cx="60" cy="75" r="18" {...gold} />
        <circle cx="120" cy="45" r="14" {...common} />
        <circle cx="120" cy="105" r="14" {...common} />
        <circle cx="182" cy="75" r="18" {...common} />
        <path d="M78 68 L106 52M78 82 L106 98M134 52 L164 68M134 98 L164 82" {...common} />
        <circle cx="60" cy="75" r="4" fill="rgba(197,166,106,0.8)" stroke="none" />
        <path d="M176 69 L182 75 L190 65" {...gold} />
      </svg>
    )
  }
  if (slug === 'it-support-computer-services') {
    return (
      <svg viewBox="0 0 240 150" width="100%" height="100%" aria-hidden="true">
        <rect x="55" y="30" width="130" height="78" rx="6" {...common} />
        <line x1="95" y1="108" x2="145" y2="108" {...common} />
        <line x1="120" y1="108" x2="120" y2="122" {...common} />
        <line x1="100" y1="122" x2="140" y2="122" {...common} />
        <path d="M112 58 L128 58 L131 68 L125 68 L125 80 L115 80 L115 68 L109 68 Z" {...gold} />
        <circle cx="120" cy="63" r="2.5" fill="rgba(197,166,106,0.8)" stroke="none" />
      </svg>
    )
  }
  if (slug === 'networking-infrastructure') {
    return (
      <svg viewBox="0 0 240 150" width="100%" height="100%" aria-hidden="true">
        <circle cx="120" cy="75" r="16" {...gold} />
        <circle cx="50" cy="45" r="10" {...common} />
        <circle cx="50" cy="110" r="10" {...common} />
        <circle cx="190" cy="45" r="10" {...common} />
        <circle cx="190" cy="110" r="10" {...common} />
        <path d="M60 50 L104 67M60 104 L104 83M180 50 L136 67M180 104 L136 83" {...common} />
        <circle cx="120" cy="75" r="4" fill="rgba(197,166,106,0.8)" stroke="none" />
        <circle cx="50" cy="45" r="2.5" fill="rgba(245,241,236,0.5)" stroke="none" />
        <circle cx="190" cy="45" r="2.5" fill="rgba(245,241,236,0.5)" stroke="none" />
        <circle cx="50" cy="110" r="2.5" fill="rgba(245,241,236,0.5)" stroke="none" />
        <circle cx="190" cy="110" r="2.5" fill="rgba(245,241,236,0.5)" stroke="none" />
      </svg>
    )
  }
  if (slug === 'creative-digital-services') {
    return (
      <svg viewBox="0 0 240 150" width="100%" height="100%" aria-hidden="true">
        <circle cx="95" cy="70" r="34" {...common} />
        <circle cx="135" cy="70" r="34" {...common} />
        <circle cx="115" cy="100" r="34" {...common} />
        <path d="M115 52 L115 82M100 67 L130 67" {...gold} />
      </svg>
    )
  }
  // consulting
  return (
    <svg viewBox="0 0 240 150" width="100%" height="100%" aria-hidden="true">
      <rect x="60" y="28" width="120" height="94" rx="8" {...common} />
      <path d="M82 58 L92 58M100 58 L158 58" {...gold} />
      <path d="M82 78 L92 78M100 78 L150 78" {...common} />
      <path d="M82 98 L92 98M100 98 L140 98" {...common} />
      <path d="M85 55 L89 59 L95 52" {...gold} />
    </svg>
  )
}

const tints = ['#3A2942', '#5A475F', '#3E4654', '#4C4A3C', '#6A5A50', '#3A2942']

export function ServicesGrid() {
  return (
    <section className="section-dark px-5 py-20 sm:px-6 sm:py-24 md:px-12 md:py-28" aria-labelledby="services-heading">
      <div className="mx-auto max-w-7xl">
        <Reveal>
          <div className="max-w-3xl">
            <p className="section-kicker">What we do</p>
            <h2 id="services-heading" className="section-title mt-5">
              Services built for <span className="accent-serif">real needs.</span>
            </h2>
            <p className="section-body mt-5">
              From software and AI to IT support and networking, we help people and organisations build, fix, and grow with technology that actually fits.
            </p>
          </div>
        </Reveal>

        <div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {services.map((service, i) => (
            <Reveal key={service.slug} delay={i * 70}>
              <Link to={`/services/${service.slug}`} className="service-grid-card h-full" aria-label={`View service: ${service.name}`}>
                <div className="service-grid-media" style={{ background: `linear-gradient(180deg, ${tints[i % tints.length]} 0%, #1A1122 100%)` }}>
                  <ContourPattern tint="rgba(245,241,236,0.22)" />
                  <div className="media-mock">
                    <div className="mock-topbar">
                      <span className="mock-dot gold" />
                      <span className="mock-dot" />
                      <span className="mock-dot" />
                    </div>
                    <div className="mock-body" style={{ height: 'calc(100% - 28px)' }}>
                      <MockVisual slug={service.slug} />
                    </div>
                  </div>
                </div>
                <div className="service-grid-body">
                  <p className="font-mono text-[9px] tracking-[0.16em] text-[#B8AEBF]">/{service.index}</p>
                  <h3 className="service-grid-title">{service.shortName === 'AI & Automation' ? 'AI & Automation' : service.name}</h3>
                  <p className="service-grid-desc">{service.summary}</p>
                  <span className="service-grid-arrow">
                    <span>Explore service</span>
                    <span className="arr" aria-hidden="true">→</span>
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}

          <Reveal delay={services.length * 70}>
            <Link to="/request-service" className="service-grid-card h-full" aria-label="Request a service">
              <div className="service-grid-media" style={{ background: 'linear-gradient(180deg, #2A2030 0%, #140D1C 100%)' }}>
                <ContourPattern tint="rgba(197,166,106,0.22)" />
                <div className="absolute inset-0 flex items-center justify-center p-8">
                  <div className="text-center">
                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-[rgba(197,166,106,0.35)] bg-[rgba(197,166,106,0.08)] text-[var(--cryo)]">
                      <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
                    </div>
                    <p className="font-serif text-[1.8rem] text-[#F5F1EC]">Not sure what you need?</p>
                  </div>
                </div>
              </div>
              <div className="service-grid-body">
                <p className="font-mono text-[9px] tracking-[0.16em] text-[#B8AEBF]">/START</p>
                <h3 className="service-grid-title">Let’s scope it together</h3>
                <p className="service-grid-desc">Tell us what you’re trying to solve. We’ll help you find the right next step.</p>
                <span className="service-grid-arrow">
                  <span>Request a service</span>
                  <span className="arr" aria-hidden="true">→</span>
                </span>
              </div>
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

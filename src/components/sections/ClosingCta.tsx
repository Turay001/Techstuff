import { Link } from 'react-router-dom'
import { company } from '../../content/company'
import { Reveal } from '../ui/Reveal'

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

export function ClosingCta() {
  const whatsapp = `https://wa.me/${company.phone.whatsapp}`

  return (
    <section className="cta-band" aria-labelledby="closing-cta-heading">
      <div className="cta-band-glow" aria-hidden="true" />
      <Reveal className="cta-band-inner">
        <p>
          <span className="pill-badge">
            <span className="pill-badge-dot" aria-hidden="true" />
            Ready when you are
          </span>
        </p>

        <h2 id="closing-cta-heading" className="cta-band-title">
          Let’s build
          <span className="block accent-serif">something real.</span>
        </h2>

        <p className="cta-band-sub">
          Tell us what you need — a website, an app, IT support, or a practical way to learn. We’ll help you take the next step.
        </p>

        <div className="cta-band-actions">
          <Link to="/contact" className="btn-pill-primary">
            <span>Start a project</span>
            <ArrowChip />
          </Link>
          <a href={whatsapp} target="_blank" rel="noreferrer noopener" className="btn-pill-secondary">
            <span>Chat on WhatsApp</span>
          </a>
        </div>

        <div className="cta-band-links" aria-label="Quick links">
          <a href={`mailto:${company.emailHref}`}>{company.email}</a>
          <span aria-hidden="true" style={{ color: 'rgba(197,166,106,0.4)' }}>•</span>
          <span>{company.location.display}</span>
          <span aria-hidden="true" style={{ color: 'rgba(197,166,106,0.4)' }}>•</span>
          <Link to="/services">Services</Link>
          <Link to="/portfolio">Portfolio</Link>
        </div>
      </Reveal>

      <div className="cta-wordmark" aria-hidden="true">TECHSTUFF</div>
    </section>
  )
}

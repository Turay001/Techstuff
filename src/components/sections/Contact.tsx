import { useState } from 'react'
import { Link } from 'react-router-dom'
import { content } from '../../data/content'

export function Contact() {
  const [copied, setCopied] = useState(false)
  const mailto = `mailto:${content.contact.email}?subject=${encodeURIComponent(content.contact.mailSubject)}`

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(content.contact.email)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = content.contact.email
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1600)
  }

  return (
    <section
      id="contact"
      aria-label="Contact"
      className="section relative flex min-h-[90svh] items-center px-6 py-24 md:px-12 lg:px-20"
      style={{ minHeight: '90svh' }}
    >
      <div className="absolute inset-x-0 bottom-0 h-[60%] bg-gradient-to-t from-[rgba(8,10,12,0.92)] via-[rgba(8,10,12,0.42)] to-transparent md:inset-y-0 md:left-0 md:h-full md:w-[58%] md:bg-gradient-to-r md:from-[rgba(8,10,12,0.82)] md:via-[rgba(8,10,12,0.35)]" />
      <div className="relative z-10 grid w-full max-w-7xl lg:grid-cols-12">
        <div className="lg:col-span-6">
          <p className="mb-5 font-mono text-[11px] tracking-[0.22em] text-[var(--cryo)]">04 // CONTACT</p>
          <h2 className="font-display text-[clamp(2.5rem,7vw,6rem)] font-bold leading-[0.95] tracking-[-0.04em] text-[var(--frost)]">
            {content.contact.heading}
          </h2>
          <p className="mt-8 max-w-xl text-base leading-relaxed text-[var(--muted)] md:text-lg">Have a project, a system to fix, or something to learn? Get in touch.</p>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <a href={mailto} data-interactive="enter" className="btn-primary">
              [ {content.contact.cta} ]
            </a>
            <button type="button" data-interactive="enter" onClick={copy} className="btn-secondary">
              {copied ? '[ COPIED ]' : '[ COPY EMAIL ]'}
            </button>
            <span className="sr-only" aria-live="polite">{copied ? 'Email copied to clipboard' : ''}</span>
          </div>
          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 font-mono text-[11px] tracking-[0.14em] text-[var(--muted)]">
            <a href={mailto} className="transition-colors hover:text-[var(--frost)]">{content.contact.email}</a>
            <Link to="/contact" className="transition-colors hover:text-[var(--frost)]">[ CONTACT PAGE ]</Link>
            {content.social.map((s) => (
              <a key={s.url} href={s.url} target="_blank" rel="noreferrer noopener" className="transition-colors hover:text-[var(--frost)]">{s.label}</a>
            ))}
          </div>
          <div className="mt-12">
            <button type="button" data-interactive="enter" className="font-mono text-[11px] tracking-[0.14em] text-[var(--muted)] transition-colors hover:text-[var(--frost)]" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
              [ BACK TO TOP ]
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

import { useState } from 'react'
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
      <div className="absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-[rgba(8,10,12,0.88)] via-[rgba(8,10,12,0.4)] to-transparent md:inset-y-0 md:left-0 md:h-full md:w-[55%] md:bg-gradient-to-r" />
      <div className="relative z-10 grid w-full max-w-7xl lg:grid-cols-12">
        <div className="lg:col-span-6">
          <p className="mb-5 font-mono text-[11px] tracking-[0.22em] text-[var(--cryo)]">04 // CONTACT</p>
          <h2 className="font-display text-[clamp(2.5rem,7vw,6rem)] font-bold leading-[0.95] tracking-[-0.04em] text-[var(--frost)]">
            {content.contact.heading}
          </h2>
          <p className="mt-8 max-w-xl text-base leading-relaxed text-[var(--muted)] md:text-lg">Have a project, a system to fix, or something to learn? Get in touch.</p>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <a href={mailto} data-interactive="enter" className="border border-[var(--cryo)] px-6 py-4 font-mono text-[12px] tracking-[0.16em] text-[var(--cryo)] transition hover:bg-[rgba(124,232,255,0.08)]">
              [ {content.contact.cta} ]
            </a>
            <button type="button" data-interactive="enter" onClick={copy} className="border border-[var(--ice-line)] px-6 py-4 font-mono text-[12px] tracking-[0.16em] text-[var(--frost)] transition hover:border-[var(--frost)]">
              {copied ? '[ COPIED ]' : '[ COPY EMAIL ]'}
            </button>
            <span className="sr-only" aria-live="polite">{copied ? 'Email copied to clipboard' : ''}</span>
          </div>
          <div className="mt-10 flex flex-wrap gap-6 font-mono text-[11px] tracking-[0.14em] text-[var(--muted)]">
            <span>{content.contact.email}</span>
            {content.social.map((s) => (
              <a key={s.url} href={s.url} target="_blank" rel="noreferrer noopener" className="hover:text-[var(--frost)]">{s.label}</a>
            ))}
          </div>
          <div className="mt-12">
            <button type="button" data-interactive="enter" className="font-mono text-[11px] tracking-[0.14em] text-[var(--muted)] hover:text-[var(--frost)]" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
              [ BACK TO TOP ]
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

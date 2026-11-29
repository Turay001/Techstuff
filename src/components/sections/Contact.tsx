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
      className="section flex min-h-[90svh] items-center px-6 py-24 md:px-12 lg:px-20"
      style={{ minHeight: '90svh' }}
    >
      <div className="mx-auto w-full max-w-6xl">
        <p className="mb-5 font-mono text-[11px] tracking-[0.22em] text-[var(--cryo)]">04 // CONTACT</p>
        <h2 className="font-display text-[clamp(2.5rem,7vw,6.5rem)] font-bold leading-[0.95] tracking-[-0.04em] text-[var(--frost)]">
          {content.contact.heading}
        </h2>
        <p className="mt-8 max-w-2xl text-lg leading-relaxed text-[var(--muted)]">{content.contact.copy}</p>
        <div className="mt-10 flex flex-wrap items-center gap-4">
          <a
            href={mailto}
            data-interactive="enter"
            className="border border-[var(--cryo)] px-6 py-4 font-mono text-[12px] tracking-[0.16em] text-[var(--cryo)] transition hover:bg-[rgba(124,232,255,0.08)]"
          >
            [ {content.contact.cta} ]
          </a>
          <button
            type="button"
            data-interactive="enter"
            onClick={copy}
            className="border border-[var(--ice-line)] px-6 py-4 font-mono text-[12px] tracking-[0.16em] text-[var(--frost)] transition hover:border-[var(--frost)]"
          >
            {copied ? '[ COPIED ]' : '[ COPY EMAIL ]'}
          </button>
          <span className="sr-only" aria-live="polite">{copied ? 'Email copied to clipboard' : ''}</span>
        </div>
        <div className="mt-12 flex flex-wrap gap-6 font-mono text-[11px] tracking-[0.14em] text-[var(--muted)]">
          <span>{content.contact.email}</span>
          {content.social.map((s) => (
            <a key={s.url} href={s.url} target="_blank" rel="noreferrer noopener" className="hover:text-[var(--frost)]">
              {s.label}
            </a>
          ))}
        </div>
        <div className="mt-16">
          <button
            type="button"
            data-interactive="enter"
            className="font-mono text-[11px] tracking-[0.14em] text-[var(--muted)] hover:text-[var(--frost)]"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            [ BACK TO TOP ]
          </button>
        </div>
      </div>
    </section>
  )
}

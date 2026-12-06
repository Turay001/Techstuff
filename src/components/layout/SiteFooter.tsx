import { Link } from 'react-router-dom'
import { company } from '../../content/company'
import { legalNav, organizationLinks } from '../../content/navigation'

const year = new Date().getFullYear()

export function SiteFooter() {
  const whatsapp = `https://wa.me/${company.phone.whatsapp}`

  return (
    <footer className="border-t border-[var(--ice-line)] bg-[rgba(8,10,12,0.72)] px-6 py-14 md:px-12">
      <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-3 font-mono text-[11px] tracking-[0.2em] text-[var(--frost)]">
            <span className="inline-block h-2 w-2 border border-[var(--cryo)] bg-[rgba(124,232,255,0.35)]" aria-hidden="true" />
            {company.wordmark}®
          </div>
          <p className="mt-4 font-mono text-[10px] tracking-[0.16em] text-[var(--cryo)]">{company.tagline}</p>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-[var(--muted)]">
            {company.shortDescription}
          </p>
          <p className="mt-4 text-xs leading-relaxed text-[var(--muted)]">
            Founded {company.foundingYear} · {company.location.display}
          </p>
        </div>

        <div>
          <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--frost)]">COMPANY</p>
          <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm text-[var(--muted)]">
            {organizationLinks.map((item) => (
              <Link key={item.to} to={item.to} className="transition-colors hover:text-[var(--frost)]">{item.label}</Link>
            ))}
          </div>
        </div>

        <div>
          <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--frost)]">INFORMATION</p>
          <div className="mt-4 flex flex-col gap-2.5 text-sm text-[var(--muted)]">
            {legalNav.map((item) => (
              <Link key={item.to} to={item.to} className="transition-colors hover:text-[var(--frost)]">{item.label}</Link>
            ))}
          </div>
        </div>

        <div>
          <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--frost)]">CONTACT</p>
          <div className="mt-4 flex flex-col gap-2.5 text-sm text-[var(--muted)]">
            <a href={whatsapp} target="_blank" rel="noreferrer noopener" className="transition-colors hover:text-[var(--frost)]">
              WhatsApp {company.phone.display}
            </a>
            {company.email ? (
              <a href={`mailto:${company.email}`} className="transition-colors hover:text-[var(--frost)]">{company.email}</a>
            ) : (
              <span>Official email: to be confirmed</span>
            )}
            <span>{company.location.display}</span>
            {company.website ? (
              <a href={company.website} className="transition-colors hover:text-[var(--frost)]">{company.website.replace(/^https?:\/\//, '')}</a>
            ) : (
              <span>Website domain: to be confirmed</span>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto mt-10 flex max-w-7xl flex-col gap-2 border-t border-[var(--ice-line)] pt-6 font-mono text-[10px] tracking-[0.12em] text-[var(--muted)] md:flex-row md:items-center md:justify-between">
        <span>© {company.name} {year}</span>
        <span>SMART TOOLS. REAL IMPACT.</span>
      </div>
    </footer>
  )
}

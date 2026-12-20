import { Link } from 'react-router-dom'
import { company } from '../../content/company'
import { legalNav, organizationLinks } from '../../content/navigation'

const year = new Date().getFullYear()

export function SiteFooter() {
  const whatsapp = `https://wa.me/${company.phone.whatsapp}`

  return (
    <footer className="footer-v2 px-6 py-14 md:px-12 md:py-16">
      <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-3">
            <span className="brand-mark" aria-hidden="true" />
            <span className="font-display text-[13px] font-bold tracking-[0.14em] text-[var(--frost)]">{company.wordmark}</span>
          </div>
          <p className="mt-4 font-mono text-[10px] tracking-[0.16em] text-[var(--cryo)]">{company.tagline}</p>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#CFC6D4]">
            {company.shortDescription}
          </p>
          <p className="mt-4 text-xs leading-relaxed text-[#B8AEBF]">
            Founded {company.foundingYear} · {company.location.display}
          </p>
        </div>

        <div>
          <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--frost)]">COMPANY</p>
          <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm text-[#CFC6D4]">
            {organizationLinks.map((item) => (
              <Link key={item.to} to={item.to} className="transition-colors hover:text-[var(--cryo)]">{item.label}</Link>
            ))}
          </div>
        </div>

        <div>
          <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--frost)]">INFORMATION</p>
          <div className="mt-4 flex flex-col gap-2.5 text-sm text-[#CFC6D4]">
            {legalNav.map((item) => (
              <Link key={item.to} to={item.to} className="transition-colors hover:text-[var(--cryo)]">{item.label}</Link>
            ))}
          </div>
        </div>

        <div>
          <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--frost)]">CONTACT</p>
          <div className="mt-4 flex flex-col gap-2.5 text-sm text-[#CFC6D4]">
            <a href={whatsapp} target="_blank" rel="noreferrer noopener" className="transition-colors hover:text-[var(--cryo)]">
              WhatsApp {company.phone.display}
            </a>
            {company.email && (
              <a href={`mailto:${company.emailHref}`} className="transition-colors hover:text-[var(--cryo)]">{company.email}</a>
            )}
            <span>{company.location.display}</span>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-10 flex max-w-7xl flex-col gap-2 border-t border-[rgba(245,241,236,0.08)] pt-6 font-mono text-[10px] tracking-[0.12em] text-[#B8AEBF] md:flex-row md:items-center md:justify-between">
        <span>© {company.name} {year}</span>
        <span className="text-[var(--cryo)]">SMART TOOLS. REAL IMPACT.</span>
      </div>

      <div className="mx-auto max-w-7xl">
        <div className="footer-wordmark" aria-hidden="true">TECHSTUFF</div>
      </div>
    </footer>
  )
}

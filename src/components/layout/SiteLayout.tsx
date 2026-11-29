import { Link, NavLink, Outlet } from 'react-router-dom'
import { content } from '../../data/content'

const nav = [
  { to: '/about', label: 'About' },
  { to: '/divisions', label: 'Divisions' },
  { to: '/projects', label: 'Projects' },
  { to: '/academy', label: 'Academy' },
  { to: '/shop', label: 'Shop' },
  { to: '/contact', label: 'Contact' },
]

const year = new Date().getFullYear()

export function SiteLayout() {
  return (
    <div className="min-h-screen bg-[var(--void)] text-[var(--frost)]">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="sticky top-0 z-40 border-b border-[var(--ice-line)] bg-[rgba(8,10,12,0.82)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-4 md:px-12">
          <Link to="/" className="group flex items-center gap-3 font-mono text-[11px] tracking-[0.2em] text-[var(--frost)]">
            <span className="inline-block h-2 w-2 border border-[var(--cryo)] bg-[rgba(124,232,255,0.35)]" aria-hidden="true" />
            TECHSTUFF®
          </Link>
          <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
            {nav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `relative font-mono text-[11px] tracking-[0.14em] transition-colors ${isActive ? 'text-[var(--cryo)]' : 'text-[var(--muted)] hover:text-[var(--frost)]'}`
                }
              >
                {({ isActive }) => (
                  <>
                    {item.label}
                    <span className={`absolute -bottom-2 left-0 h-px bg-[var(--cryo)] transition-all duration-200 ${isActive ? 'w-full opacity-100' : 'w-0 opacity-0'}`} />
                  </>
                )}
              </NavLink>
            ))}
          </nav>
          <Link to="/" className="font-mono text-[11px] tracking-[0.14em] text-[var(--muted)] transition-colors hover:text-[var(--frost)]">[ HOME ]</Link>
        </div>
        <nav aria-label="Primary mobile" className="flex gap-5 overflow-x-auto px-6 pb-3 md:hidden">
          {nav.map((item) => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => `whitespace-nowrap pb-1 font-mono text-[11px] tracking-[0.14em] transition-colors ${isActive ? 'text-[var(--cryo)] border-b border-[var(--cryo)]' : 'text-[var(--muted)] border-b border-transparent'}`}>
              {item.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main id="main-content" className="page-bg"><Outlet /></main>
      <footer className="border-t border-[var(--ice-line)] px-6 py-14 md:px-12">
        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-4">
          <div>
            <div className="flex items-center gap-3 font-mono text-[11px] tracking-[0.2em] text-[var(--frost)]">
              <span className="inline-block h-2 w-2 border border-[var(--cryo)] bg-[rgba(124,232,255,0.35)]" aria-hidden="true" />
              TECHSTUFF®
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">{content.brand.tagline}</p>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-[var(--muted)]">Official website of TECHSTUFF. Smart tools, real impact.</p>
          </div>
          <div>
            <p className="font-mono text-[11px] tracking-[0.16em] text-[var(--frost)]">SITEMAP</p>
            <div className="mt-4 flex flex-col gap-2.5 text-sm text-[var(--muted)]">
              {nav.map((i) => <Link key={i.to} to={i.to} className="transition-colors hover:text-[var(--frost)]">{i.label}</Link>)}
              <Link to="/faq" className="transition-colors hover:text-[var(--frost)]">FAQ</Link>
            </div>
          </div>
          <div>
            <p className="font-mono text-[11px] tracking-[0.16em] text-[var(--frost)]">LEGAL</p>
            <div className="mt-4 flex flex-col gap-2.5 text-sm text-[var(--muted)]">
              <Link to="/privacy" className="transition-colors hover:text-[var(--frost)]">Privacy</Link>
              <Link to="/terms" className="transition-colors hover:text-[var(--frost)]">Terms</Link>
              <Link to="/accessibility" className="transition-colors hover:text-[var(--frost)]">Accessibility</Link>
            </div>
          </div>
          <div>
            <p className="font-mono text-[11px] tracking-[0.16em] text-[var(--frost)]">CONTACT</p>
            <div className="mt-4 flex flex-col gap-2.5 text-sm text-[var(--muted)]">
              <a href={`mailto:${content.contact.email}`} className="transition-colors hover:text-[var(--frost)]">{content.contact.email}</a>
              <p className="text-[var(--muted)]">Freetown, Sierra Leone</p>
            </div>
          </div>
        </div>
        <div className="mx-auto mt-10 flex max-w-7xl flex-col gap-2 border-t border-[var(--ice-line)] pt-6 font-mono text-[10px] tracking-[0.12em] text-[var(--muted)] md:flex-row md:items-center md:justify-between">
          <span>© TECHSTUFF {year}</span>
          <span>OFFICIAL ORGANIZATION WEBSITE</span>
        </div>
      </footer>
    </div>
  )
}

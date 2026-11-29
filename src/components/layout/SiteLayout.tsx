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

export function SiteLayout() {
  return (
    <div className="min-h-screen bg-[var(--void)] text-[var(--frost)]">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="sticky top-0 z-40 border-b border-[var(--ice-line)] bg-[rgba(8,10,12,0.88)] backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-4 md:px-12">
          <Link to="/" className="font-mono text-[11px] tracking-[0.2em] text-[var(--frost)]">TECHSTUFF®</Link>
          <nav aria-label="Primary" className="hidden flex-wrap gap-5 md:flex">
            {nav.map((item) => (
              <NavLink key={item.to} to={item.to} className={({ isActive }) => `font-mono text-[11px] tracking-[0.14em] ${isActive ? 'text-[var(--cryo)]' : 'text-[var(--muted)] hover:text-[var(--frost)]'}`}>
                {item.label}
              </NavLink>
            ))}
          </nav>
          <Link to="/" className="font-mono text-[11px] tracking-[0.14em] text-[var(--muted)] hover:text-[var(--frost)]">[ HOME ]</Link>
        </div>
        <nav aria-label="Primary mobile" className="flex gap-4 overflow-x-auto px-6 pb-3 md:hidden">
          {nav.map((item) => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => `whitespace-nowrap font-mono text-[11px] tracking-[0.14em] ${isActive ? 'text-[var(--cryo)]' : 'text-[var(--muted)]'}`}>
              {item.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main id="main-content"><Outlet /></main>
      <footer className="border-t border-[var(--ice-line)] px-6 py-12 md:px-12">
        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-4">
          <div>
            <div className="font-mono text-[11px] tracking-[0.2em] text-[var(--frost)]">TECHSTUFF®</div>
            <p className="mt-4 text-sm text-[var(--muted)]">{content.brand.tagline}</p>
            <p className="mt-4 text-sm text-[var(--muted)]">Official website of TECHSTUFF.</p>
          </div>
          <div>
            <p className="font-mono text-[11px] tracking-[0.16em] text-[var(--frost)]">SITEMAP</p>
            <div className="mt-4 flex flex-col gap-2 text-sm text-[var(--muted)]">
              {nav.map((i) => <Link key={i.to} to={i.to} className="hover:text-[var(--frost)]">{i.label}</Link>)}
              <Link to="/faq" className="hover:text-[var(--frost)]">FAQ</Link>
            </div>
          </div>
          <div>
            <p className="font-mono text-[11px] tracking-[0.16em] text-[var(--frost)]">LEGAL</p>
            <div className="mt-4 flex flex-col gap-2 text-sm text-[var(--muted)]">
              <Link to="/privacy" className="hover:text-[var(--frost)]">Privacy</Link>
              <Link to="/terms" className="hover:text-[var(--frost)]">Terms</Link>
              <Link to="/accessibility" className="hover:text-[var(--frost)]">Accessibility</Link>
            </div>
          </div>
          <div>
            <p className="font-mono text-[11px] tracking-[0.16em] text-[var(--frost)]">CONTACT</p>
            <div className="mt-4 flex flex-col gap-2 text-sm text-[var(--muted)]">
              <a href={`mailto:${content.contact.email}`} className="hover:text-[var(--frost)]">{content.contact.email}</a>
            </div>
          </div>
        </div>
        <div className="mx-auto mt-10 max-w-7xl border-t border-[var(--ice-line)] pt-6 font-mono text-[10px] tracking-[0.12em] text-[var(--muted)]">
          © TECHSTUFF {new Date().getFullYear()}
        </div>
      </footer>
    </div>
  )
}

import { Link, NavLink, Outlet } from 'react-router-dom'
import { company } from '../../content/company'
import { mainNav } from '../../content/navigation'
import { ThemeToggle } from '../ui/ThemeToggle'
import { SiteFooter } from './SiteFooter'

export function SiteLayout() {
  return (
    <div className="min-h-screen bg-[var(--void)] text-[var(--frost)]">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="sticky top-0 z-40 border-b border-[var(--ice-line)] bg-[rgba(8,10,12,0.9)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-4 md:px-12">
          <Link to="/" className="group flex items-center gap-3 font-mono text-[11px] tracking-[0.2em] text-[var(--frost)]">
            <span className="inline-block h-2 w-2 border border-[var(--cryo)] bg-[rgba(124,232,255,0.35)]" aria-hidden="true" />
            {company.wordmark}®
          </Link>
          <nav aria-label="Primary" className="hidden items-center gap-5 lg:flex">
            {mainNav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `relative font-mono text-[10px] tracking-[0.14em] transition-colors ${isActive ? 'text-[var(--cryo)]' : 'text-[var(--muted)] hover:text-[var(--frost)]'}`
                }
              >
                {({ isActive }) => (
                  <>
                    {item.label.toUpperCase()}
                    <span className={`absolute -bottom-2 left-0 h-px bg-[var(--cryo)] transition-all duration-200 ${isActive ? 'w-full opacity-100' : 'w-0 opacity-0'}`} />
                  </>
                )}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-4">
            <ThemeToggle className="text-[var(--muted)]" />
            <Link to="/contact" className="hidden border border-[var(--ice-line)] px-3 py-2 font-mono text-[10px] tracking-[0.14em] text-[var(--frost)] transition-colors hover:border-[var(--cryo)] hover:text-[var(--cryo)] sm:inline-flex">
              START A PROJECT
            </Link>
            <Link to="/" className="font-mono text-[10px] tracking-[0.14em] text-[var(--muted)] transition-colors hover:text-[var(--frost)] lg:hidden">[ HOME ]</Link>
          </div>
        </div>
        <nav aria-label="Primary mobile" className="flex gap-5 overflow-x-auto px-6 pb-3 lg:hidden">
          {mainNav.map((item) => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => `whitespace-nowrap pb-1 font-mono text-[10px] tracking-[0.14em] transition-colors ${isActive ? 'text-[var(--cryo)] border-b border-[var(--cryo)]' : 'text-[var(--muted)] border-b border-transparent'}`}>
              {item.label.toUpperCase()}
            </NavLink>
          ))}
        </nav>
      </header>
      <main id="main-content" className="page-bg"><Outlet /></main>
      <SiteFooter />
    </div>
  )
}

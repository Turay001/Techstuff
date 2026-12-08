import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { company } from '../../content/company'
import { mainNav } from '../../content/navigation'
import { ThemeToggle } from '../ui/ThemeToggle'

/**
 * Shared sticky site header used by every page.
 */
export function SiteHeader() {
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        buttonRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header
      className="sticky site-header top-0 z-50 border-b border-[var(--ice-line)] backdrop-blur-xl"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 md:px-8">
        <Link
          to="/"
          className="flex min-h-[44px] items-center gap-3 font-mono text-[11px] tracking-[0.2em] text-[var(--frost)]"
        >
          <span
            className="inline-block h-2 w-2 border border-[var(--cryo)] bg-[rgba(124,232,255,0.35)]"
            aria-hidden="true"
          />
          {company.wordmark}®
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-5 lg:flex">
          {mainNav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `relative inline-flex min-h-[44px] items-center font-mono text-[10px] tracking-[0.14em] transition-colors ${
                  isActive ? 'text-[var(--cryo)]' : 'text-[var(--muted)] hover:text-[var(--frost)]'
                }`
              }
            >
              {item.label.toUpperCase()}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            to="/about"
            className="hidden min-h-[44px] items-center px-2 font-mono text-[10px] tracking-[0.14em] text-[var(--muted)] transition-colors hover:text-[var(--frost)] xl:inline-flex"
          >
            [ STANDARD SITE ]
          </Link>

          <ThemeToggle className="min-h-[44px] min-w-[44px] justify-center px-2 text-[var(--muted)]" />

          <Link
            to="/contact"
            className="hidden min-h-[44px] items-center border border-[var(--ice-line)] px-4 font-mono text-[10px] tracking-[0.14em] text-[var(--frost)] transition-colors hover:border-[var(--cryo)] hover:text-[var(--cryo)] sm:inline-flex"
          >
            START A PROJECT
          </Link>

          <button
            ref={buttonRef}
            type="button"
            aria-expanded={open}
            aria-controls="primary-mobile-menu"
            onClick={() => setOpen((value) => !value)}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-[var(--ice-line)] px-3 font-mono text-[10px] tracking-[0.14em] text-[var(--frost)] lg:hidden"
          >
            {open ? 'CLOSE' : 'MENU'}
          </button>
        </div>
      </div>

      <div
        id="primary-mobile-menu"
        hidden={!open}
        className="max-h-[calc(100svh-4rem)] overflow-y-auto border-t border-[var(--ice-line)] px-4 pb-5 pt-2 lg:hidden"
      >
        <nav aria-label="Primary mobile">
          <ul className="grid grid-cols-2 gap-1">
            {mainNav.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  className={({ isActive }) =>
                    `flex min-h-[44px] items-center border-b border-[var(--ice-line)] px-1 font-mono text-[11px] tracking-[0.14em] ${
                      isActive ? 'text-[var(--cryo)]' : 'text-[var(--muted)]'
                    }`
                  }
                >
                  {item.label.toUpperCase()}
                </NavLink>
              </li>
            ))}
          </ul>
          <Link to="/contact" className="btn-primary mt-4 w-full">
            [ START A PROJECT ]
          </Link>
          <Link
            to="/about"
            className="mt-3 inline-flex min-h-[44px] items-center font-mono text-[10px] tracking-[0.14em] text-[var(--muted)]"
          >
            [ STANDARD SITE ]
          </Link>
        </nav>
      </div>
    </header>
  )
}

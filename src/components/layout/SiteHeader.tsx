import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { company } from '../../content/company'
import { mainNav } from '../../content/navigation'
import { ThemeToggle } from '../ui/ThemeToggle'
import { useCustomerAuth } from '../auth/CustomerAuth'

/**
 * Shared sticky site header used by every page.
 */
export function SiteHeader() {
  const [open, setOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(null)
  const location = useLocation()
  const navigate = useNavigate()
  const buttonRef = useRef<HTMLButtonElement>(null)
  const accountRef = useRef<HTMLDivElement>(null)

  const { workspace, loading, signOut } = useCustomerAuth()

  useEffect(() => {
    setOpen(false)
    setAccountOpen(false)
    setMobileExpanded(null)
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

  useEffect(() => {
    if (!accountOpen) return
    const onDoc = (e: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) setAccountOpen(false)
    }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setAccountOpen(false) }
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', onDoc); document.removeEventListener('keydown', onKey) }
  }, [accountOpen])

  async function handleSignOut() {
    await signOut()
    setAccountOpen(false)
    setOpen(false)
    navigate('/')
  }

  const authLinks = workspace
    ? null
    : (
      <>
        <Link to="/auth?mode=login" className="inline-flex min-h-[44px] items-center px-2 font-mono text-[10px] tracking-[0.12em] text-[var(--muted)] transition-colors hover:text-[var(--frost)] sm:text-[11px] sm:tracking-[0.14em]">SIGN IN</Link>
        <Link to="/auth?mode=register" className="inline-flex min-h-[44px] items-center border border-[var(--cryo)] bg-[rgba(124,232,255,0.08)] px-2.5 font-mono text-[10px] tracking-[0.12em] text-[var(--cryo)] transition-colors hover:bg-[rgba(124,232,255,0.14)] sm:px-4 sm:text-[11px] sm:tracking-[0.14em]">GET STARTED</Link>
      </>
    )

  return (
    <header
      className="sticky site-header top-0 z-[999] border-b border-[var(--ice-line)] backdrop-blur-xl"
      style={{ zIndex: 999 }}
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
          {company.wordmark}
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {mainNav.map((item) => {
            const hasChildren = Boolean(item.children && item.children.length > 0)
            return (
              <div key={item.to} className="group relative">
                <NavLink
                  to={item.to}
                  className={({ isActive }) =>
                    `relative inline-flex min-h-[44px] items-center gap-1 px-2 font-mono text-[11px] tracking-[0.14em] transition-colors after:absolute after:bottom-2 after:left-2 after:right-2 after:h-px after:origin-left after:scale-x-0 after:bg-[var(--cryo)] after:transition-transform after:duration-200 ${
                      isActive ? 'text-[var(--cryo)] after:scale-x-100' : 'text-[var(--muted)] hover:text-[var(--frost)] hover:after:scale-x-100 group-hover:text-[var(--frost)] group-hover:after:scale-x-100'
                    }`
                  }
                >
                  <span>{item.label.toUpperCase()}</span>
                  {hasChildren && <span aria-hidden="true" className="text-[9px] text-[var(--muted)] transition-transform group-hover:translate-y-px group-focus-within:translate-y-px">▾</span>}
                </NavLink>

                {hasChildren && (
                  <div className="invisible absolute left-0 top-full z-50 min-w-[260px] pt-2 opacity-0 transition-all duration-150 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                    <div className="border border-[var(--ice-line)] bg-[var(--void)] p-2 shadow-xl">
                      <p className="px-3 pb-2 pt-2 font-mono text-[9px] tracking-[0.16em] text-[var(--muted)]">{item.label.toUpperCase()}</p>
                      <ul className="flex flex-col">
                        {item.children!.map((child) => (
                          <li key={`${item.to}-${child.to}-${child.label}`}>
                            <NavLink
                              to={child.to}
                              end={child.to === item.to}
                              className={({ isActive }) =>
                                `block px-3 py-2.5 font-mono text-[10px] tracking-[0.1em] transition-colors ${
                                  isActive ? 'text-[var(--cryo)] bg-[rgba(124,232,255,0.06)]' : 'text-[var(--muted)] hover:text-[var(--frost)] hover:bg-[rgba(255,255,255,0.03)]'
                                }`
                              }
                            >
                              {child.label}
                            </NavLink>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle className="min-h-[44px] min-w-[44px] justify-center px-2 text-[var(--muted)]" />

          {!loading && authLinks}

          {!loading && workspace && (
            <div className="relative hidden lg:block" ref={accountRef}>
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={accountOpen}
                onClick={() => setAccountOpen((v) => !v)}
                className="inline-flex min-h-[44px] items-center gap-2 border border-[var(--ice-line)] px-3 font-mono text-[10px] tracking-[0.12em] text-[var(--frost)] hover:border-[var(--cryo)]"
              >
                <span className="inline-flex h-6 w-6 items-center justify-center border border-[var(--cryo)] bg-[rgba(124,232,255,0.12)] text-[9px] text-[var(--cryo)]" aria-hidden="true">
                  {(workspace.ownerName || workspace.ownerEmail || 'U').slice(0, 1).toUpperCase()}
                </span>
                <span className="max-w-[120px] truncate">{workspace.ownerName || 'Account'}</span>
              </button>
              {accountOpen && (
                <div role="menu" aria-label="Account" className="absolute right-0 top-[calc(100%+8px)] z-50 min-w-[220px] border border-[var(--ice-line)] bg-[var(--bg)]/95 p-2 shadow-xl backdrop-blur">
                  <p className="px-3 py-2 font-mono text-[9px] tracking-[0.12em] text-[var(--muted)] break-all">{workspace.ownerEmail}</p>
                  <Link role="menuitem" to="/account" className="block px-3 py-2 font-mono text-[10px] tracking-[0.12em] text-[var(--frost)] hover:text-[var(--cryo)]">MY ACCOUNT</Link>
                  <Link role="menuitem" to="/dashboard/ai" className="block px-3 py-2 font-mono text-[10px] tracking-[0.12em] text-[var(--frost)] hover:text-[var(--cryo)]">AI DASHBOARD</Link>
                  <Link role="menuitem" to="/dashboard/ai/agents" className="block px-3 py-2 font-mono text-[10px] tracking-[0.12em] text-[var(--frost)] hover:text-[var(--cryo)]">MY AGENTS</Link>
                  <button role="menuitem" type="button" onClick={handleSignOut} className="block w-full px-3 py-2 text-left font-mono text-[10px] tracking-[0.12em] text-[var(--muted)] hover:text-[var(--danger)]">SIGN OUT</button>
                </div>
              )}
            </div>
          )}

          <Link
            to="/contact"
            className="hidden min-h-[44px] items-center border border-[var(--ice-line)] px-4 font-mono text-[11px] tracking-[0.14em] text-[var(--frost)] transition-colors hover:border-[var(--cryo)] hover:text-[var(--cryo)] xl:inline-flex"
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
          <ul className="flex flex-col">
            {mainNav.map((item) => {
              const hasChildren = Boolean(item.children && item.children.length > 0)
              const expanded = mobileExpanded === item.to
              return (
                <li key={item.to} className="border-b border-[var(--ice-line)]">
                  <div className="flex items-center gap-2">
                    <NavLink
                      to={item.to}
                      className={({ isActive }) =>
                        `flex min-h-[44px] flex-1 items-center font-mono text-[11px] tracking-[0.14em] ${
                          isActive ? 'text-[var(--cryo)]' : 'text-[var(--muted)]'
                        }`
                      }
                    >
                      {item.label.toUpperCase()}
                    </NavLink>
                    {hasChildren && (
                      <button
                        type="button"
                        aria-expanded={expanded}
                        aria-label={`${expanded ? 'Collapse' : 'Expand'} ${item.label} menu`}
                        onClick={() => setMobileExpanded(expanded ? null : item.to)}
                        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center font-mono text-[12px] text-[var(--muted)]"
                      >
                        {expanded ? '−' : '+'}
                      </button>
                    )}
                  </div>
                  {hasChildren && expanded && (
                    <ul className="pb-3 pl-3">
                      {item.children!.map((child) => (
                        <li key={`${item.to}-${child.to}-${child.label}`}>
                          <NavLink
                            to={child.to}
                            end={child.to === item.to}
                            className={({ isActive }) =>
                              `flex min-h-[40px] items-center border-l border-[var(--ice-line)] pl-3 font-mono text-[10px] tracking-[0.1em] ${
                                isActive ? 'text-[var(--cryo)] border-l-[var(--cryo)]' : 'text-[var(--muted)]'
                              }`
                            }
                          >
                            {child.label}
                          </NavLink>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              )
            })}
          </ul>

          <div className="mt-4 grid gap-2">
            {!loading && !workspace && (
              <>
                <Link to="/auth?mode=register" className="btn-primary w-full">[ GET STARTED ]</Link>
                <Link to="/auth?mode=login" className="btn-secondary w-full">[ SIGN IN ]</Link>
              </>
            )}
            {!loading && workspace && (
              <>
                <div className="border border-[var(--ice-line)] px-3 py-3">
                  <p className="font-mono text-[9px] tracking-[0.12em] text-[var(--muted)]">SIGNED IN AS</p>
                  <p className="mt-1 text-sm text-[var(--frost)]">{workspace.ownerName || workspace.ownerEmail}</p>
                  <p className="mt-1 font-mono text-[9px] tracking-[0.08em] text-[var(--muted)] break-all">{workspace.ownerEmail}</p>
                </div>
                <Link to="/account" className="btn-primary w-full">[ MY ACCOUNT ]</Link>
                <Link to="/dashboard/ai" className="btn-secondary w-full">[ AI DASHBOARD ]</Link>
                <button type="button" onClick={handleSignOut} className="min-h-[44px] border border-[var(--ice-line)] px-4 font-mono text-[11px] tracking-[0.14em] text-[var(--muted)] hover:text-[var(--danger)]">[ SIGN OUT ]</button>
              </>
            )}
            <Link to="/contact" className="btn-secondary w-full">[ START A PROJECT ]</Link>
          </div>
        </nav>
      </div>
    </header>
  )
}

import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { company } from '../../content/company'
import { mainNav } from '../../content/navigation'
import { ThemeToggle } from '../ui/ThemeToggle'
import { useCustomerAuth } from '../auth/CustomerAuth'

/**
 * Shared sticky site header.
 */
export function SiteHeader() {
  const [open, setOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(null)
  const [scrolled, setScrolled] = useState(false)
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

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  async function handleSignOut() {
    await signOut()
    setAccountOpen(false)
    setOpen(false)
    navigate('/')
  }

  return (
    <header
      className={`sticky site-header top-0 z-[999] backdrop-blur-xl ${scrolled ? 'is-scrolled' : ''}`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 md:px-8">
        <Link
          to="/"
          className="flex min-h-[44px] items-center gap-3 font-mono text-[11px] tracking-[0.2em] text-[var(--frost)]"
          aria-label={`${company.name} home`}
        >
          <span className="brand-mark" aria-hidden="true" />
          <span className="font-display text-[13px] font-bold tracking-[0.14em]">{company.wordmark}</span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {mainNav.map((item) => {
            const hasChildren = Boolean(item.children && item.children.length > 0)
            return (
              <div key={item.to} className="group relative">
                <NavLink
                  to={item.to}
                  className={({ isActive }) =>
                    `relative inline-flex min-h-[44px] items-center gap-1 px-3 font-mono text-[10px] tracking-[0.14em] transition-colors after:absolute after:bottom-2 after:left-3 after:right-3 after:h-px after:origin-left after:scale-x-0 after:bg-[var(--cryo)] after:transition-transform after:duration-200 ${
                      isActive ? 'text-[var(--cryo)] after:scale-x-100' : 'text-[var(--muted)] hover:text-[var(--frost)] hover:after:scale-x-100 group-hover:text-[var(--frost)] group-hover:after:scale-x-100'
                    }`
                  }
                >
                  <span>{item.label.toUpperCase()}</span>
                  {hasChildren && <span aria-hidden="true" className="text-[9px] text-[var(--muted)] transition-transform group-hover:translate-y-px">▾</span>}
                </NavLink>

                {hasChildren && (
                  <div className="invisible absolute left-0 top-full z-50 min-w-[260px] pt-2 opacity-0 transition-all duration-150 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                    <div className="rounded-[14px] border border-[rgba(245,241,236,0.1)] bg-[#17101E]/96 p-2 shadow-xl backdrop-blur">
                      <p className="px-3 pb-2 pt-2 font-mono text-[9px] tracking-[0.16em] text-[var(--muted)]">{item.label.toUpperCase()}</p>
                      <ul className="flex flex-col">
                        {item.children!.map((child) => (
                          <li key={`${item.to}-${child.to}-${child.label}`}>
                            <NavLink
                              to={child.to}
                              end={child.to === item.to}
                              className={({ isActive }) =>
                                `block rounded-[8px] px-3 py-2.5 font-mono text-[10px] tracking-[0.1em] transition-colors ${
                                  isActive ? 'bg-[rgba(197,166,106,0.1)] text-[var(--cryo)]' : 'text-[var(--muted)] hover:bg-[rgba(255,255,255,0.04)] hover:text-[var(--frost)]'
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

          {!loading && !workspace && (
            <Link to="/auth?mode=login" className="hidden min-h-[44px] items-center px-2 font-mono text-[10px] tracking-[0.12em] text-[var(--muted)] transition-colors hover:text-[var(--frost)] lg:inline-flex">
              SIGN IN
            </Link>
          )}

          {!loading && workspace && (
            <div className="relative hidden lg:block" ref={accountRef}>
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={accountOpen}
                onClick={() => setAccountOpen((v) => !v)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[rgba(245,241,236,0.16)] px-3 font-mono text-[10px] tracking-[0.12em] text-[var(--frost)] hover:border-[rgba(197,166,106,0.5)]"
              >
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[rgba(197,166,106,0.16)] text-[9px] text-[var(--cryo)]" aria-hidden="true">
                  {(workspace.ownerName || workspace.ownerEmail || 'U').slice(0, 1).toUpperCase()}
                </span>
                <span className="max-w-[120px] truncate">{workspace.ownerName || 'Account'}</span>
              </button>
              {accountOpen && (
                <div role="menu" aria-label="Account" className="absolute right-0 top-[calc(100%+8px)] z-50 min-w-[220px] rounded-[14px] border border-[rgba(245,241,236,0.1)] bg-[#17101E]/96 p-2 shadow-xl backdrop-blur">
                  <p className="px-3 py-2 font-mono text-[9px] tracking-[0.12em] text-[var(--muted)] break-all">{workspace.ownerEmail}</p>
                  <Link role="menuitem" to="/account" className="block rounded-[8px] px-3 py-2 font-mono text-[10px] tracking-[0.12em] text-[var(--frost)] hover:bg-[rgba(255,255,255,0.04)] hover:text-[var(--cryo)]">MY ACCOUNT</Link>
                  <Link role="menuitem" to="/dashboard/ai" className="block rounded-[8px] px-3 py-2 font-mono text-[10px] tracking-[0.12em] text-[var(--frost)] hover:bg-[rgba(255,255,255,0.04)] hover:text-[var(--cryo)]">AI DASHBOARD</Link>
                  <button role="menuitem" type="button" onClick={handleSignOut} className="block w-full rounded-[8px] px-3 py-2 text-left font-mono text-[10px] tracking-[0.12em] text-[var(--muted)] hover:bg-[rgba(255,255,255,0.04)] hover:text-[var(--danger)]">SIGN OUT</button>
                </div>
              )}
            </div>
          )}

          <Link to="/contact" className="nav-pill-cta inline-flex px-4 sm:px-5">
            <span className="sm:hidden">Start</span>
            <span className="hidden sm:inline">Start a project</span>
          </Link>

          <button
            ref={buttonRef}
            type="button"
            aria-expanded={open}
            aria-controls="primary-mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((value) => !value)}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[rgba(245,241,236,0.16)] text-[var(--frost)] transition-colors hover:border-[rgba(197,166,106,0.5)] hover:text-[var(--cryo)] lg:hidden"
          >
            <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
              {open ? (
                <path d="M6 6l12 12M18 6 6 18" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      <div
        id="primary-mobile-menu"
        hidden={!open}
        className="max-h-[calc(100svh-4.5rem)] overflow-y-auto border-t border-[rgba(245,241,236,0.08)] bg-[#120B18] px-4 pb-6 pt-2 lg:hidden"
      >
        <nav aria-label="Primary mobile">
          <ul className="flex flex-col">
            {mainNav.map((item) => {
              const hasChildren = Boolean(item.children && item.children.length > 0)
              const expanded = mobileExpanded === item.to
              return (
                <li key={item.to} className="border-b border-[rgba(245,241,236,0.08)]">
                  <div className="flex items-center gap-2">
                    <NavLink
                      to={item.to}
                      className={({ isActive }) =>
                        `flex min-h-[48px] flex-1 items-center font-mono text-[11px] tracking-[0.14em] ${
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
                        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center font-mono text-[14px] text-[var(--muted)]"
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
                              `flex min-h-[44px] items-center border-l border-[rgba(245,241,236,0.1)] pl-4 font-mono text-[10px] tracking-[0.1em] ${
                                isActive ? 'border-l-[var(--cryo)] text-[var(--cryo)]' : 'text-[var(--muted)]'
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

          <div className="mt-5 grid gap-3">
            <Link to="/contact" className="nav-pill-cta w-full justify-center">Start a project</Link>
            {!loading && !workspace && (
              <>
                <Link to="/auth?mode=register" className="btn-pill-secondary w-full justify-center">Get started</Link>
                <Link to="/auth?mode=login" className="btn-pill-secondary w-full justify-center">Sign in</Link>
              </>
            )}
            {!loading && workspace && (
              <>
                <div className="rounded-[14px] border border-[rgba(245,241,236,0.1)] px-4 py-3">
                  <p className="font-mono text-[9px] tracking-[0.12em] text-[var(--muted)]">SIGNED IN AS</p>
                  <p className="mt-1 text-sm text-[var(--frost)]">{workspace.ownerName || workspace.ownerEmail}</p>
                  <p className="mt-1 font-mono text-[9px] tracking-[0.08em] text-[var(--muted)] break-all">{workspace.ownerEmail}</p>
                </div>
                <Link to="/account" className="btn-pill-secondary w-full justify-center">My account</Link>
                <button type="button" onClick={handleSignOut} className="min-h-[44px] rounded-full border border-[rgba(245,241,236,0.12)] px-4 font-mono text-[10px] tracking-[0.14em] text-[var(--muted)] hover:text-[var(--danger)]">Sign out</button>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  )
}

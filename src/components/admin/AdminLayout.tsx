import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { company } from '../../content/company'
import { useAdminAuth } from './AdminAuth'

export function AdminLayout() {
  const { admin, signOut } = useAdminAuth()
  const navigate = useNavigate()
  const [signingOut, setSigningOut] = useState(false)

  const handleSignOut = async () => {
    setSigningOut(true)
    await signOut()
    setSigningOut(false)
    navigate('/admin/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-[var(--void)] text-[var(--frost)]">
      <a className="skip-link" href="#admin-main">
        Skip to request desk
      </a>
      <header className="sticky top-0 z-40 border-b border-[var(--ice-line)] bg-[var(--header-bg)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 md:px-8">
          <div className="flex items-center gap-3">
            <Link
              to="/admin/requests"
              className="flex min-h-[44px] items-center gap-3 font-mono text-[11px] tracking-[0.18em] text-[var(--frost)]"
            >
              <span
                className="inline-block h-2 w-2 border border-[var(--cryo)] bg-[rgba(124,232,255,0.35)]"
                aria-hidden="true"
              />
              {company.wordmark}®
            </Link>
            <span className="hidden border-l border-[var(--ice-line)] pl-3 font-mono text-[9px] uppercase tracking-[0.18em] text-[var(--cryo)] sm:inline">
              Request desk
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <NavLink
              to="/admin/requests"
              className={({ isActive }) =>
                `inline-flex min-h-[44px] items-center font-mono text-[10px] uppercase tracking-[0.14em] transition-colors ${
                  isActive ? 'text-[var(--cryo)]' : 'text-[var(--muted)] hover:text-[var(--frost)]'
                }`
              }
            >
              Requests
            </NavLink>
            <NavLink
              to="/admin/enquiries"
              className={({ isActive }) =>
                `inline-flex min-h-[44px] items-center font-mono text-[10px] uppercase tracking-[0.14em] transition-colors ${
                  isActive ? 'text-[var(--cryo)]' : 'text-[var(--muted)] hover:text-[var(--frost)]'
                }`
              }
            >
              Enquiries
            </NavLink>
            <Link
              to="/"
              className="hidden min-h-[44px] items-center font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--muted)] transition-colors hover:text-[var(--frost)] sm:inline-flex"
            >
              View site
            </Link>
            <div className="hidden text-right md:block">
              <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-[var(--muted)]">
                {admin?.name}
              </p>
              <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-[var(--cryo)]">
                {admin?.role}
              </p>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              className="btn-secondary !min-h-[40px] !px-3 !py-2 text-[10px]"
            >
              {signingOut ? '[ SIGNING OUT… ]' : '[ SIGN OUT ]'}
            </button>
          </div>
        </div>
      </header>

      <main id="admin-main" className="page-bg">
        <Outlet />
      </main>
    </div>
  )
}

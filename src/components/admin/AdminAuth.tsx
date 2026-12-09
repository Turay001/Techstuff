import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import {
  ApiError,
  getCurrentAdmin,
  login as loginRequest,
  logout as logoutRequest,
  type AdminUser,
} from '../../lib/adminApi'

type AdminAuthValue = {
  admin: AdminUser | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<AdminUser>
  signOut: () => Promise<void>
  clearSession: () => void
}

const AdminAuthContext = createContext<AdminAuthValue | null>(null)

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<AdminUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    getCurrentAdmin()
      .then((current) => {
        if (active) setAdmin(current)
      })
      .catch((error) => {
        if (active && error instanceof ApiError && error.status !== 401) {
          setAdmin(null)
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const signIn = useCallback(async (email: string, password: string) => {
    const current = await loginRequest(email, password)
    setAdmin(current)
    return current
  }, [])

  const signOut = useCallback(async () => {
    try {
      await logoutRequest()
    } catch {
      // The local session is cleared even if the server call fails.
    }
    setAdmin(null)
  }, [])

  const clearSession = useCallback(() => setAdmin(null), [])

  const value = useMemo(
    () => ({ admin, loading, signIn, signOut, clearSession }),
    [admin, loading, signIn, signOut, clearSession],
  )

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext)
  if (!context) throw new Error('useAdminAuth must be used inside AdminAuthProvider.')
  return context
}

function AuthLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--void)] px-6 text-center">
      <div role="status" aria-live="polite">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--cryo)]">
          Request desk
        </p>
        <p className="mt-3 text-sm text-[var(--muted)]">Checking your session…</p>
      </div>
    </div>
  )
}

/** Protects the admin routes and preserves the intended destination. */
export function RequireAdmin() {
  const { admin, loading } = useAdminAuth()
  const location = useLocation()

  if (loading) return <AuthLoading />
  if (!admin) {
    return (
      <Navigate
        to="/admin/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    )
  }
  return <Outlet />
}

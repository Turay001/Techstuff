import { createContext, useContext, useEffect, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { aiApi, type AiWorkspace } from '../../lib/aiApi'

type CustomerAuthState = {
  workspace: AiWorkspace | null
  loading: boolean
  refresh: () => Promise<void>
  signOut: () => Promise<void>
}

const Ctx = createContext<CustomerAuthState | null>(null)

export function CustomerAuthProvider({ children }: { children: React.ReactNode }) {
  const [workspace, setWorkspace] = useState<AiWorkspace | null>(null)
  const [loading, setLoading] = useState(true)

  async function refresh() {
    try {
      const me = await aiApi.me()
      setWorkspace(me.workspace)
    } catch {
      setWorkspace(null)
    } finally {
      setLoading(false)
    }
  }

  async function signOut() {
    try { await aiApi.logout() } finally { setWorkspace(null) }
  }

  useEffect(() => { void refresh() }, [])

  return <Ctx.Provider value={{ workspace, loading, refresh, signOut }}>{children}</Ctx.Provider>
}

export function useCustomerAuth() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useCustomerAuth must be used within CustomerAuthProvider')
  return v
}

export function RequireCustomerAuth({ children }: { children: React.ReactNode }) {
  const { workspace, loading } = useCustomerAuth()
  const location = useLocation()
  if (loading) return <div className="mx-auto max-w-7xl px-4 py-16 md:px-8"><p className="font-mono text-[11px] tracking-[0.14em] text-[var(--muted)]">Checking your account...</p></div>
  if (!workspace) {
    const next = encodeURIComponent(location.pathname + location.search)
    return <Navigate to={`/auth?mode=login&next=${next}`} replace />
  }
  return <>{children}</>
}

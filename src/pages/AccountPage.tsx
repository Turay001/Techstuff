import { Link, useNavigate } from 'react-router-dom'
import { PageShell } from '../components/layout/PageShell'
import { useCustomerAuth } from '../components/auth/CustomerAuth'

const accountLinks = [
  { label: 'AI Agent dashboard', to: '/dashboard/ai', note: 'Builds, agents and activity' },
  { label: 'My agents', to: '/dashboard/ai/agents', note: 'Manage the agents you own' },
  { label: 'AI marketplace', to: '/ai/marketplace', note: 'Browse ready-made agents' },
  { label: 'Request a product', to: '/request-product', note: 'Tell us what to build' },
  { label: 'Request a service', to: '/request-service', note: 'Scope a project with us' },
  { label: 'Browse services', to: '/services', note: 'What TechStuff offers' },
]

export default function AccountPage() {
  const { workspace, signOut } = useCustomerAuth()
  const navigate = useNavigate()

  async function handleSignOut() {
    await signOut()
    navigate('/')
  }

  const displayName = workspace?.ownerName || workspace?.ownerEmail?.split('@')[0] || 'there'

  return (
    <PageShell
      eyebrow="Account"
      title={`Welcome, ${displayName}`}
      metaTitle="My Account | TechStuff"
      intro="Your TechStuff account connects your services, products, requests and AI tools."
      actions={
        <button type="button" onClick={handleSignOut} className="btn-secondary">
          [ SIGN OUT ]
        </button>
      }
    >
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section className="panel p-6 md:p-8">
          <h2 className="font-mono text-[11px] tracking-[0.16em] text-[var(--cryo)]">ACCOUNT OVERVIEW</h2>
          <dl className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="font-mono text-[9px] tracking-[0.14em] text-[var(--muted)]">NAME</dt>
              <dd className="mt-1 text-sm text-[var(--frost)]">{workspace?.ownerName || '—'}</dd>
            </div>
            <div>
              <dt className="font-mono text-[9px] tracking-[0.14em] text-[var(--muted)]">EMAIL</dt>
              <dd className="mt-1 break-all text-sm text-[var(--frost)]">{workspace?.ownerEmail || '—'}</dd>
            </div>
            <div>
              <dt className="font-mono text-[9px] tracking-[0.14em] text-[var(--muted)]">WORKSPACE</dt>
              <dd className="mt-1 text-sm text-[var(--frost)]">{workspace?.name || '—'}</dd>
            </div>
            <div>
              <dt className="font-mono text-[9px] tracking-[0.14em] text-[var(--muted)]">PLAN</dt>
              <dd className="mt-1 text-sm capitalize text-[var(--frost)]">{workspace?.plan || 'free'}</dd>
            </div>
          </dl>

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {accountLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="group flex min-h-[44px] flex-col justify-center border border-[var(--ice-line)] px-4 py-3 transition-colors hover:border-[var(--cryo)]"
              >
                <span className="font-mono text-[10px] tracking-[0.12em] text-[var(--frost)] group-hover:text-[var(--cryo)]">
                  {item.label.toUpperCase()}
                </span>
                <span className="mt-1 text-xs text-[var(--muted)]">{item.note}</span>
              </Link>
            ))}
          </div>
        </section>

        <aside className="panel p-6 md:p-8">
          <h2 className="font-mono text-[11px] tracking-[0.16em] text-[var(--cryo)]">QUICK ACTIONS</h2>
          <div className="mt-5 grid gap-2">
            <Link to="/dashboard/ai/create" className="btn-primary w-full">[ BUILD AN AGENT ]</Link>
            <Link to="/contact" className="btn-secondary w-full">[ CONTACT SUPPORT ]</Link>
            <button type="button" onClick={handleSignOut} className="min-h-[44px] border border-[var(--ice-line)] px-4 font-mono text-[11px] tracking-[0.14em] text-[var(--muted)] transition-colors hover:text-[var(--danger)]">
              [ SIGN OUT ]
            </button>
          </div>
        </aside>
      </div>
    </PageShell>
  )
}

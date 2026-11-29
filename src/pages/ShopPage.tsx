import { Link } from 'react-router-dom'
import { PageShell } from '../components/layout/PageShell'

export default function ShopPage() {
  return (
    <PageShell eyebrow="SHOP" title="TECHNOLOGY RETAIL" intro="Technology products and retail support. Product categories, pricing, and availability will be published when verified.">
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="panel p-6 md:p-8 lg:col-span-7">
          <p className="font-mono text-[11px] tracking-[0.14em] text-[var(--frost)]">CATALOG PENDING VERIFICATION</p>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">We do not publish invented product listings, prices, or stock claims. Contact TechStuff for current product availability and purchasing information.</p>
        </div>
        <aside className="panel h-fit p-6 md:p-8 lg:col-span-5">
          <p className="font-mono text-[11px] tracking-[0.14em] text-[var(--frost)]">HOW TO BUY</p>
          <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">Reach out for current availability, ordering, and pickup/delivery details.</p>
          <Link to="/contact" className="btn-primary mt-6">[ CONTACT US ]</Link>
        </aside>
      </div>
    </PageShell>
  )
}

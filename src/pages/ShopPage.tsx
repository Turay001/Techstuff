import { Link } from 'react-router-dom'
import { PageShell } from '../components/layout/PageShell'

export default function ShopPage() {
  return (
    <PageShell eyebrow="SHOP" title="TECHNOLOGY RETAIL" intro="Technology products and retail support. Product categories, pricing, and availability will be published when verified.">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7 border border-[var(--ice-line)] p-6 text-sm text-[var(--muted)]">
          <p className="font-mono text-[11px] tracking-[0.14em] text-[var(--frost)]">CATALOG PENDING VERIFICATION</p>
          <p className="mt-4 leading-relaxed">We do not publish invented product listings, prices, or stock claims. Contact TechStuff for current product availability and purchasing information.</p>
        </div>
        <aside className="lg:col-span-5 border border-[var(--ice-line)] p-6">
          <p className="font-mono text-[11px] tracking-[0.14em] text-[var(--frost)]">HOW TO BUY</p>
          <p className="mt-4 text-sm text-[var(--muted)]">Reach out for current availability, ordering, and pickup/delivery details.</p>
          <Link to="/contact" className="mt-6 inline-block font-mono text-[11px] tracking-[0.14em] text-[var(--cryo)]">[ CONTACT US ]</Link>
        </aside>
      </div>
    </PageShell>
  )
}

import { Link, useParams } from 'react-router-dom'
import { getProduct, products } from '../content/products'
import { PageShell } from '../components/layout/PageShell'
import { StatusBadge } from '../components/ui/StatusBadge'
import { PendingValue } from '../components/ui/PendingValue'
import { formatDate } from '../lib/format'

export default function ProductDetailPage() {
  const { slug } = useParams()
  const product = getProduct(slug)

  if (!product) {
    return (
      <PageShell
        eyebrow="Products"
        title="Product not found"
        intro="This product page does not exist or has moved."
        breadcrumbs={[{ label: 'Products', to: '/products' }, { label: 'Not found' }]}
        noindex
      >
        <Link to="/products" className="btn-secondary">[ BACK TO PRODUCTS ]</Link>
      </PageShell>
    )
  }

  const related = products.filter((item) => item.slug !== product.slug)

  return (
    <PageShell
      eyebrow={product.category}
      title={product.name}
      intro={product.shortDescription}
      metaDescription={product.shortDescription}
      breadcrumbs={[{ label: 'Products', to: '/products' }, { label: product.name }]}
      actions={
        product.websiteUrl ? (
          <a href={product.websiteUrl} target="_blank" rel="noreferrer noopener" className="btn-primary">
            [ {product.ctaText.toUpperCase()} ]
          </a>
        ) : (
          <Link to="/contact" className="btn-primary">[ {product.ctaText.toUpperCase()} ]</Link>
        )
      }
    >
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="space-y-10 lg:col-span-7">
          <section>
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge tone="pending">{product.statusLabel}</StatusBadge>
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">{product.category}</span>
            </div>
            <div className="mt-6 space-y-4 text-sm leading-relaxed text-[var(--muted)] md:text-base">
              {product.fullDescription.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </section>

          <section>
            <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--cryo)]">{product.featuresLabel.toUpperCase()}</p>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {product.features.map((feature) => (
                <li key={feature.title} className="border border-[var(--ice-line)] p-4">
                  <p className="text-sm font-semibold text-[var(--frost)]">{feature.title}</p>
                  {feature.description && <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted)]">{feature.description}</p>}
                </li>
              ))}
            </ul>
          </section>

          {product.categories && (
            <section>
              <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--cryo)]">MARKETPLACE CATEGORIES</p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {product.categories.map((category) => (
                  <li key={category} className="border border-[var(--ice-line)] px-3 py-1.5 text-xs text-[var(--muted)]">{category}</li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside className="h-fit space-y-5 lg:col-span-5">
          <div className="panel p-6 md:p-7">
            <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--frost)]">PRODUCT DETAILS</p>
            <dl className="mt-4">
              <div className="border-t border-[var(--ice-line)] py-3.5">
                <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">Status</dt>
                <dd className="mt-1.5 text-sm text-[var(--frost)]">{product.statusLabel}</dd>
              </div>
              <div className="border-t border-[var(--ice-line)] py-3.5">
                <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">Launch date</dt>
                <dd className="mt-1.5 text-sm text-[var(--frost)]">
                  <PendingValue value={formatDate(product.launchDate)}>To be confirmed</PendingValue>
                </dd>
              </div>
              <div className="border-t border-[var(--ice-line)] py-3.5">
                <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">Pricing</dt>
                <dd className="mt-1.5 text-sm text-[var(--frost)]">
                  <PendingValue value={product.pricing}>To be confirmed</PendingValue>
                </dd>
              </div>
              <div className="border-t border-[var(--ice-line)] py-3.5">
                <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">Website</dt>
                <dd className="mt-1.5 text-sm text-[var(--frost)]">
                  {product.websiteUrl ? (
                    <a href={product.websiteUrl} target="_blank" rel="noreferrer noopener" className="text-[var(--cryo)] hover:text-[var(--frost)]">
                      Visit product website
                    </a>
                  ) : (
                    <span className="text-[var(--muted)]">To be confirmed</span>
                  )}
                </dd>
              </div>
              {product.technologies.length > 0 && (
                <div className="border-t border-[var(--ice-line)] py-3.5">
                  <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">Technology</dt>
                  <dd className="mt-1.5 text-sm text-[var(--frost)]">{product.technologies.join(' · ')}</dd>
                </div>
              )}
            </dl>
            <Link to="/contact" className="btn-primary mt-6 w-full">[ ASK ABOUT THIS PRODUCT ]</Link>
          </div>
          <p className="border-l border-[rgba(124,232,255,0.3)] pl-4 text-xs leading-relaxed text-[var(--muted)]">
            Product status is shown exactly as configured. A product described here is not necessarily publicly available.
          </p>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="mt-20 border-t border-[var(--ice-line)] pt-10">
          <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--cryo)]">MORE PRODUCTS</p>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {related.map((item) => (
              <Link key={item.slug} to={`/products/${item.slug}`} className="panel block p-5 transition-colors hover:border-[rgba(124,232,255,0.3)]">
                <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">{item.category}</p>
                <p className="mt-2 font-display text-xl font-bold text-[var(--frost)]">{item.name}</p>
                <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">{item.shortDescription}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </PageShell>
  )
}

import { Link } from 'react-router-dom'
import { academy } from '../../content/academy'
import { home } from '../../content/home'
import { products } from '../../content/products'
import { formatDate } from '../../lib/format'
import { StatusBadge } from '../ui/StatusBadge'

export function HomeProducts() {
  const featuredCourse = academy.courses[0]
  const startDate = formatDate(featuredCourse?.startDate)
  const deadline = formatDate(featuredCourse?.registrationDeadline)

  return (
    <section
      id="offerings"
      aria-label="Products and Academy"
      className="section relative px-6 py-28 md:px-12 lg:px-20"
    >
      <div className="absolute inset-0 bg-gradient-to-b from-[rgba(8,10,12,0.74)] via-[rgba(8,10,12,0.52)] to-[rgba(8,10,12,0.74)]" />
      <div className="relative z-10 mx-auto max-w-7xl">
        <div className="max-w-3xl">
          <p className="mb-5 font-mono text-[10px] tracking-[0.22em] text-[var(--cryo)] md:text-[11px]">
            {home.products.eyebrow}
          </p>
          <h2 className="font-display text-[clamp(2.2rem,5vw,4.6rem)] font-bold leading-[0.95] tracking-[-0.045em] text-[var(--frost)]">
            {home.products.heading}
          </h2>
          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-[var(--muted)] md:text-base">
            {home.products.intro}
          </p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-12">
          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
            {products.map((product) => (
              <article key={product.slug} className="panel flex flex-col p-6 md:p-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--muted)]">{product.category}</p>
                  <StatusBadge tone="pending">{product.statusLabel}</StatusBadge>
                </div>
                <h3 className="mt-5 font-display text-2xl font-bold tracking-[-0.025em] text-[var(--frost)]">{product.name}</h3>
                <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">{product.shortDescription}</p>
                <Link
                  to={`/products/${product.slug}`}
                  data-interactive="enter"
                  className="mt-auto pt-6 font-mono text-[10px] tracking-[0.14em] text-[var(--cryo)] transition-colors hover:text-[var(--frost)]"
                >
                  [ {product.ctaText.toUpperCase()} ]
                </Link>
              </article>
            ))}
            <Link
              to="/products"
              data-interactive="enter"
              className="panel flex min-h-28 flex-col justify-between p-6 transition-colors hover:border-[rgba(124,232,255,0.28)] md:p-7 sm:col-span-2"
            >
              <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--muted)]">PRODUCT PIPELINE</p>
              <p className="mt-4 font-display text-xl font-bold text-[var(--frost)]">Building what comes next, together.</p>
              <span className="mt-4 font-mono text-[10px] tracking-[0.14em] text-[var(--cryo)]">[ EXPLORE PRODUCTS ]</span>
            </Link>
          </div>

          <aside className="panel flex flex-col p-6 md:p-8 lg:col-span-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-mono text-[10px] tracking-[0.18em] text-[var(--cryo)]">TECHSTUFF ACADEMY</p>
              {featuredCourse?.registrationOpen ? (
                <StatusBadge tone="positive">Registration open</StatusBadge>
              ) : (
                <StatusBadge tone="pending">Registration status to confirm</StatusBadge>
              )}
            </div>
            <h3 className="mt-5 font-display text-[clamp(1.7rem,3vw,2.5rem)] font-bold leading-[1.02] tracking-[-0.03em] text-[var(--frost)]">
              Learn skills. Build capabilities. Create opportunities together.
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">{academy.intro}</p>

            {featuredCourse && (
              <div className="mt-6 border-t border-[var(--ice-line)] pt-5">
                <Link to={`/academy/${featuredCourse.slug}`} className="font-display text-lg font-bold text-[var(--frost)] transition-colors hover:text-[var(--cryo)]">
                  {featuredCourse.name}
                </Link>
                <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--muted)]">Duration</dt>
                    <dd className="mt-1 text-sm text-[var(--frost)]">{featuredCourse.duration ?? 'To be confirmed'}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--muted)]">Fee</dt>
                    <dd className="mt-1 text-sm text-[var(--frost)]">{featuredCourse.fee ?? 'To be confirmed'}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--muted)]">Starts</dt>
                    <dd className="mt-1 text-sm text-[var(--frost)]">{startDate ?? 'To be confirmed'}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--muted)]">Deadline</dt>
                    <dd className="mt-1 text-sm text-[var(--frost)]">{deadline ?? 'To be confirmed'}</dd>
                  </div>
                </dl>
              </div>
            )}

            <Link to="/academy" data-interactive="enter" className="btn-primary mt-7 self-start">
              [ EXPLORE THE ACADEMY ]
            </Link>
          </aside>
        </div>
      </div>
    </section>
  )
}

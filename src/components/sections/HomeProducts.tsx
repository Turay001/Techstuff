import { Link } from 'react-router-dom'
import { academy } from '../../content/academy'
import { home } from '../../content/home'
import { products } from '../../content/products'
import { Reveal } from '../ui/Reveal'
import { StatusBadge } from '../ui/StatusBadge'

export function HomeProducts() {
  const featuredCourse = academy.courses[0]

  return (
    <section
      id="offerings"
      aria-label="Products and Academy"
      className="section relative px-5 py-20 sm:px-6 sm:py-24 md:px-12 md:py-28 lg:px-20"
    >
      <div className="section-scrim absolute inset-0" aria-hidden="true" />
      <div className="relative z-10 mx-auto max-w-7xl">
        <Reveal className="max-w-3xl">
          <p className="mb-5 font-mono text-[10px] tracking-[0.22em] text-[var(--cryo)] md:text-[11px]">
            {home.products.eyebrow}
          </p>
          <h2 className="font-display text-[clamp(2.2rem,5vw,4.6rem)] font-bold leading-[0.95] tracking-[-0.045em] text-[var(--frost)]">
            {home.products.heading}
          </h2>
          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-[var(--muted)] md:text-base">
            {home.products.intro}
          </p>
        </Reveal>

        <div className="mt-10 grid gap-5 md:mt-12 lg:grid-cols-12 lg:gap-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {products.map((product, index) => (
              <Reveal key={product.slug} delay={index * 70}>
                <Link
                  to={`/products/${product.slug}`}
                  data-interactive="enter"
                  aria-label={`View product: ${product.name}`}
                  className="panel group flex h-full flex-col p-6 md:p-7"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--muted)]">{product.category}</p>
                    <StatusBadge tone="pending">{product.statusLabel}</StatusBadge>
                  </div>

                  <h3 className="mt-6 font-display text-[1.75rem] font-bold leading-[1.08] tracking-[-0.025em] text-[var(--frost)]">
                    {product.name}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
                    {product.shortDescription}
                  </p>

                  <div className="mt-auto flex items-center gap-2 pt-7 font-mono text-[10px] tracking-[0.14em] text-[var(--cryo)] transition-colors group-hover:text-[var(--frost)]">
                    <span>[ {product.ctaText.toUpperCase()} ]</span>
                    <span aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-1">&rarr;</span>
                  </div>
                </Link>
              </Reveal>
            ))}

            <Reveal delay={160} className="sm:col-span-2">
              <Link
                to="/products"
                data-interactive="enter"
                className="panel group flex min-h-[112px] flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center md:p-7"
              >
                <div>
                  <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--muted)]">PRODUCT PIPELINE</p>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">See what TechStuff is building and what is coming next.</p>
                </div>
                <span className="shrink-0 font-mono text-[10px] tracking-[0.14em] text-[var(--cryo)] transition-colors group-hover:text-[var(--frost)]">
                  [ EXPLORE PRODUCTS ]
                </span>
              </Link>
            </Reveal>
          </div>

          <Reveal delay={120} className="lg:col-span-5">
            <aside className="panel flex h-full flex-col p-6 md:p-8">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-[10px] tracking-[0.18em] text-[var(--cryo)]">TECHSTUFF ACADEMY</p>
                  <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--muted)]">Practical learning</p>
                </div>
                {featuredCourse?.registrationOpen ? (
                  <StatusBadge tone="positive">Registration open</StatusBadge>
                ) : (
                  <StatusBadge tone="pending">Registration closed</StatusBadge>
                )}
              </div>

              <h3 className="mt-6 font-display text-[clamp(1.8rem,3vw,2.6rem)] font-bold leading-[1.04] tracking-[-0.03em] text-[var(--frost)]">
                Learn practical tech skills.
              </h3>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-[var(--muted)]">
                Hands-on training designed for real-world use, from digital confidence to real technical skills.
              </p>

              {featuredCourse && (
                <div className="mt-7 border border-[var(--ice-line)] bg-[rgba(124,232,255,0.03)] p-4 sm:p-5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--muted)]">Featured programme</p>
                  <Link
                    to={`/academy/${featuredCourse.slug}`}
                    className="mt-3 block font-display text-xl font-bold tracking-[-0.01em] text-[var(--frost)] transition-colors hover:text-[var(--cryo)]"
                  >
                    {featuredCourse.name}
                  </Link>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{featuredCourse.metaDescription}</p>
                </div>
              )}

              <div className="mt-8">
                <Link to="/academy" data-interactive="enter" className="btn-primary">
                  [ EXPLORE THE ACADEMY ]
                </Link>
              </div>
            </aside>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

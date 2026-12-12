import { Link } from 'react-router-dom'
import { futureProducts, products } from '../content/products'
import { PageShell } from '../components/layout/PageShell'
import { SectionHeading } from '../components/ui/SectionHeading'
import { StatusBadge } from '../components/ui/StatusBadge'

function ProductCard({ product }: { product: (typeof products)[number] }) {
  return (
    <article className="panel flex flex-col p-6 md:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--muted)]">{product.category}</p>
        <StatusBadge tone="pending">{product.statusLabel}</StatusBadge>
      </div>
      <h2 className="mt-5 font-display text-3xl font-bold leading-[1.04] tracking-[-0.03em] text-[var(--frost)]">
        {product.name}
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">{product.shortDescription}</p>
      {product.categories && (
        <ul className="mt-5 flex flex-wrap gap-2">
          {product.categories.map((category) => (
            <li key={category} className="border border-[var(--ice-line)] px-2.5 py-1 font-mono text-[10px] tracking-[0.06em] text-[var(--muted)]">
              {category}
            </li>
          ))}
        </ul>
      )}
      <Link
        to={`/products/${product.slug}`}
        className="mt-auto pt-7 font-mono text-[10px] tracking-[0.14em] text-[var(--cryo)] transition-colors hover:text-[var(--frost)]"
      >
        [ VIEW PRODUCT ]
      </Link>
    </article>
  )
}

export default function ProductsPage() {
  return (
    <PageShell
      eyebrow="Products"
      title="Ideas engineered into products."
      intro="We identify practical challenges and transform them into digital products designed to simplify processes, improve experiences and create value."
      actions={
        <>
          <Link to="/contact" className="btn-primary">[ DISCUSS A PRODUCT ]</Link>
          <Link to="/partnerships" className="btn-secondary">[ PARTNER WITH US ]</Link>
        </>
      }
    >
      <div className="grid gap-5 md:grid-cols-2">
        <article className="panel flex flex-col p-6 md:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--muted)]">AI PRODUCT</p>
            <StatusBadge tone="pending">LIVE / IN DEVELOPMENT</StatusBadge>
          </div>
          <h2 className="mt-5 font-display text-3xl font-bold leading-[1.04] tracking-[-0.03em] text-[var(--frost)]">
            AI Agent
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
            Build, manage, and deploy AI agents for your business. Browse ready-made agents or describe what you need and TechStuff will generate a custom agent workflow.
          </p>
          <ul className="mt-5 flex flex-wrap gap-2">
            {['Agent Marketplace', 'Custom Agent Builder', 'Business Automation'].map((category) => (
              <li key={category} className="border border-[var(--ice-line)] px-2.5 py-1 font-mono text-[10px] tracking-[0.06em] text-[var(--muted)]">
                {category}
              </li>
            ))}
          </ul>
          <Link
            to="/ai"
            className="mt-auto pt-7 font-mono text-[10px] tracking-[0.14em] text-[var(--cryo)] transition-colors hover:text-[var(--frost)]"
          >
            [ EXPLORE AI Agent ]
          </Link>
        </article>
        {products.map((product) => (
          <ProductCard key={product.slug} product={product} />
        ))}
      </div>

      <section
        className="panel mt-14 p-6 md:p-8 lg:flex lg:items-center lg:justify-between lg:gap-8"
        aria-labelledby="product-sourcing-heading"
      >
        <div className="max-w-2xl">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--cryo)]">
            Product sourcing
          </p>
          <h2
            id="product-sourcing-heading"
            className="mt-3 font-display text-2xl font-bold tracking-[-0.03em] text-[var(--frost)] md:text-3xl"
          >
            Need something that is not listed?
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
            Tell us what you are looking for — a laptop, phone, network device, accessory or
            software licence. You do not need a model number or technical specification. Describe
            the need in your own words, add a photo or document if you have one, and our team will
            check availability and prepare a quotation.
          </p>
          <p className="mt-3 text-xs leading-relaxed text-[var(--muted)]">
            Budget and reference files are optional. Requests are private and are reviewed by the
            TechStuff team only.
          </p>
        </div>
        <div className="mt-6 flex shrink-0 flex-wrap gap-3 lg:mt-0">
          <Link to="/request-product" className="btn-primary">
            [ REQUEST A PRODUCT ]
          </Link>
          <Link to="/contact" className="btn-secondary">
            [ ASK A QUESTION ]
          </Link>
        </div>
      </section>

      <section className="mt-20" aria-labelledby="future-products-heading">
        <SectionHeading
          id="future-products-heading"
          eyebrow="Product pipeline"
          heading="Building what comes next."
          intro="We continuously explore new opportunities to apply technology to practical challenges. Future products are added to this collection when they are ready to be described publicly."
        />
        {futureProducts.length > 0 ? (
          <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {futureProducts.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>
        ) : (
          <div className="panel mt-8 flex flex-col gap-6 p-6 md:flex-row md:items-center md:justify-between md:p-8">
            <div>
              <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--muted)]">NO PUBLIC PRODUCT RECORDS YET</p>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
                New product ideas are being explored. Public product records will appear here when they are ready to share.
              </p>
            </div>
            <Link to="/contact" className="btn-secondary shrink-0">[ PROPOSE A PRODUCT IDEA ]</Link>
          </div>
        )}
      </section>

      <section className="mt-16 border-t border-[var(--ice-line)] pt-8">
        <p className="max-w-3xl border-l border-[rgba(124,232,255,0.3)] pl-4 text-xs leading-relaxed text-[var(--muted)]">
          Product pages describe current plans and direction. Features marked as conceptual or potential are not confirmation that the functionality is available. Check each product&apos;s status before relying on it.
        </p>
      </section>
    </PageShell>
  )
}

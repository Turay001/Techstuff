import { Link, useParams } from 'react-router-dom'
import { getService, services } from '../content/services'
import { PageShell } from '../components/layout/PageShell'
import { company } from '../content/company'
import { useStructuredData } from '../lib/seo'
import { StatusBadge } from '../components/ui/StatusBadge'

export default function ServiceDetailPage() {
  const { slug } = useParams()
  const service = getService(slug)
  useStructuredData(`service-${slug ?? 'not-found'}`, service ? {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.name,
    description: service.description,
    serviceType: service.name,
    provider: { '@id': `${company.website}/#organization` },
    areaServed: { '@type': 'Country', name: 'Sierra Leone' },
    url: `${company.website}/services/${service.slug}`,
  } : { '@context': 'https://schema.org', '@type': 'WebPage', name: 'Service not found' })

  if (!service) {
    return (
      <PageShell
        eyebrow="Services"
        title="Service not found"
        intro="This service page does not exist or has moved."
        breadcrumbs={[{ label: 'Services', to: '/services' }, { label: 'Not found' }]}
        noindex
      >
        <Link to="/services" className="btn-secondary">[ BACK TO SERVICES ]</Link>
      </PageShell>
    )
  }

  const related = services.filter((item) => item.slug !== service.slug).slice(0, 3)

  return (
    <PageShell
      eyebrow={`Service ${service.index}`}
      title={service.name}
      intro={service.summary}
      metaDescription={service.metaDescription}
      breadcrumbs={[{ label: 'Services', to: '/services' }, { label: service.name }]}
      actions={
        <>
          <Link to="/contact" className="btn-primary">[ DISCUSS THIS SERVICE ]</Link>
          <Link to="/services" className="btn-secondary">[ ALL SERVICES ]</Link>
        </>
      }
    >
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="space-y-12 lg:col-span-7">
          <section>
            <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--cryo)]">OVERVIEW</p>
            <p className="mt-4 text-sm leading-relaxed text-[var(--muted)] md:text-base">{service.description}</p>
          </section>

          <section>
            <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--cryo)]">KEY DELIVERABLES</p>
            <ul className="mt-4">
              {service.deliverables.map((deliverable) => (
                <li key={deliverable} className="border-t border-[var(--ice-line)] py-3.5 text-sm leading-relaxed text-[var(--muted)]">
                  {deliverable}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--cryo)]">EXPECTED OUTCOMES</p>
            <ul className="mt-4 grid gap-3 sm:grid-cols-3">
              {service.outcomes.map((outcome) => (
                <li key={outcome} className="border border-[var(--ice-line)] p-4 text-sm leading-relaxed text-[var(--muted)]">
                  {outcome}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="h-fit space-y-5 lg:col-span-5">
          <div className="panel p-6 md:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--frost)]">STATUS</p>
              <StatusBadge tone="pending">{service.statusLabel}</StatusBadge>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">{service.statusNote}</p>
            <div className="mt-6 border-t border-[var(--ice-line)] pt-5">
              <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--muted)]">Who it is for</p>
              <p className="mt-2 text-sm leading-relaxed text-[var(--frost)]">{service.audience}</p>
            </div>
            <div className="mt-6 border-t border-[var(--ice-line)] pt-5">
              <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--muted)]">Relevant technology areas</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {service.technologies.map((technology) => (
                  <li key={technology} className="border border-[var(--ice-line)] px-2.5 py-1 text-[11px] text-[var(--muted)]">
                    {technology}
                  </li>
                ))}
              </ul>
            </div>
            <Link to="/contact" className="btn-primary mt-7 w-full">[ START A CONVERSATION ]</Link>
          </div>
          <p className="border-l border-[rgba(124,232,255,0.3)] pl-4 text-xs leading-relaxed text-[var(--muted)]">
            We share pricing after understanding your needs. Scope and pricing are agreed directly with each client.
          </p>
        </aside>
      </div>

      <section className="mt-20 border-t border-[var(--ice-line)] pt-10">
        <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--cryo)]">RELATED SERVICES</p>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {related.map((item) => (
            <Link key={item.slug} to={`/services/${item.slug}`} className="panel block p-5 transition-colors hover:border-[rgba(124,232,255,0.3)]">
              <p className="font-mono text-[9px] tracking-[0.16em] text-[var(--muted)]">{item.index}</p>
              <p className="mt-2 font-display text-lg font-bold text-[var(--frost)]">{item.name}</p>
              <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">{item.summary}</p>
            </Link>
          ))}
        </div>
      </section>
    </PageShell>
  )
}

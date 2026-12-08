import { Link } from 'react-router-dom'
import { about } from '../content/about'
import { home } from '../content/home'
import { services } from '../content/services'
import { PageShell } from '../components/layout/PageShell'
import { SectionHeading } from '../components/ui/SectionHeading'
import { StatusBadge } from '../components/ui/StatusBadge'

export default function ServicesPage() {
  return (
    <PageShell
      eyebrow="Services"
      title={home.offerings.heading}
      metaTitle="Technology Services | TechStuff"
      intro={home.offerings.intro}
      actions={
        <>
          <Link to="/contact" className="btn-primary">[ DISCUSS A PROJECT ]</Link>
          <Link to="/portfolio" className="btn-secondary">[ VIEW PORTFOLIO ]</Link>
        </>
      }
    >
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {services.map((service) => (
          <article key={service.slug} className="panel flex flex-col p-6 md:p-7">
            <div className="flex items-start justify-between gap-3">
              <span className="font-mono text-[10px] tracking-[0.18em] text-[var(--cryo)]">{service.index}</span>
              <StatusBadge tone="pending">{service.statusLabel}</StatusBadge>
            </div>
            <h2 className="mt-5 font-display text-2xl font-bold leading-[1.08] tracking-[-0.025em] text-[var(--frost)]">
              {service.name}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">{service.summary}</p>
            <ul className="mt-5 border-t border-[var(--ice-line)]">
              {service.deliverables.slice(0, 3).map((deliverable) => (
                <li key={deliverable} className="border-b border-[var(--ice-line)] py-2.5 text-xs leading-relaxed text-[var(--muted)]">
                  {deliverable}
                </li>
              ))}
            </ul>
            <Link
              to={`/services/${service.slug}`}
              className="mt-auto pt-6 font-mono text-[10px] tracking-[0.14em] text-[var(--cryo)] transition-colors hover:text-[var(--frost)]"
            >
              [ VIEW SERVICE ]
            </Link>
          </article>
        ))}
      </div>

      <section className="mt-20" aria-labelledby="engagement-heading">
        <SectionHeading
          id="engagement-heading"
          eyebrow="Engagement"
          heading="How we work with clients."
          intro="Every engagement starts with the problem, not a preset package. Scope, timing and pricing are agreed directly."
        />
        <div className="mt-8 grid gap-px border border-[var(--ice-line)] bg-[var(--ice-line)] md:grid-cols-3">
          {about.approach.map((step) => (
            <article key={step.index} className="bg-[rgba(8,10,12,0.74)] p-6">
              <p className="font-mono text-[10px] tracking-[0.18em] text-[var(--cryo)]">{step.index}</p>
              <h3 className="mt-4 font-display text-xl font-bold text-[var(--frost)]">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{step.description}</p>
            </article>
          ))}
        </div>
        <p className="mt-6 max-w-3xl border-l border-[rgba(124,232,255,0.3)] pl-4 text-xs leading-relaxed text-[var(--muted)]">
          Service availability, deliverables and pricing are confirmed per engagement. This website does not publish unverified service pricing or delivery statistics.
        </p>
      </section>
    </PageShell>
  )
}

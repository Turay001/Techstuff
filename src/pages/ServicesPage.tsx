import { Link } from 'react-router-dom'
import { home } from '../content/home'
import { services } from '../content/services'
import { PageShell } from '../components/layout/PageShell'
import { SectionHeading } from '../components/ui/SectionHeading'
import { StatusBadge } from '../components/ui/StatusBadge'
import { Disclaimer } from '../components/ui/Disclaimer'
import {
  AnimatedCodeIcon,
  AnimatedAIIcon,
  AnimatedRepairIcon,
  AnimatedNetworkIcon,
  AnimatedAutomationIcon,
  AnimatedCloudIcon,
} from '../components/animations/icons/AnimatedIcons'

const serviceIcons: Record<string, React.ComponentType<{ size?: number; title?: string; className?: string }>> = {
  'software-web-development': AnimatedCodeIcon,
  'ai-automation': AnimatedAIIcon,
  'it-support-computer-services': AnimatedRepairIcon,
  'networking-infrastructure': AnimatedNetworkIcon,
  'creative-digital-services': AnimatedCloudIcon,
  'technology-consulting': AnimatedAutomationIcon,
}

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
        {services.map((service) => {
          const Icon = serviceIcons[service.slug] ?? AnimatedCodeIcon
          return (
          <article key={service.slug} className="panel service-icon-wrap flex flex-col p-6 md:p-7">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-11 w-11 items-center justify-center border border-[var(--ice-line)] bg-[rgba(124,232,255,0.04)] text-[var(--cryo)]">
                  <Icon size={28} title={`${service.name} icon`} />
                </span>
                <span className="font-mono text-[10px] tracking-[0.18em] text-[var(--cryo)]">{service.index}</span>
              </div>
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
        )})}
      </div>

      <section className="mt-20" aria-labelledby="engagement-heading">
        <div className="panel flex flex-col gap-6 p-6 md:flex-row md:items-center md:justify-between md:p-8">
          <div className="min-w-0">
            <SectionHeading
              id="engagement-heading"
              eyebrow="Engagement"
              heading="How we work with clients."
              intro="Every engagement starts with the problem, not a preset package. Scope, timing and pricing are agreed directly."
            />
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link to="/about#approach" className="btn-secondary">[ OUR APPROACH ]</Link>
            <Link to="/contact" className="btn-primary">[ DISCUSS A PROJECT ]</Link>
          </div>
        </div>
        <Disclaimer className="mt-6 max-w-3xl">
          Service availability, deliverables and pricing are confirmed per engagement. This website does not publish unverified service pricing or delivery statistics.
        </Disclaimer>
      </section>
    </PageShell>
  )
}

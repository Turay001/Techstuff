import { Link } from 'react-router-dom'
import { home } from '../../content/home'
import { services } from '../../content/services'
import { Reveal } from '../ui/Reveal'
import { StatusBadge } from '../ui/StatusBadge'
import { Carousel } from '../ui/Carousel'
import {
  AnimatedCodeIcon,
  AnimatedAIIcon,
  AnimatedRepairIcon,
  AnimatedNetworkIcon,
  AnimatedAutomationIcon,
  AnimatedCloudIcon,
} from '../animations/icons/AnimatedIcons'

const serviceIcons: Record<string, React.ComponentType<{ size?: number; title?: string; className?: string }>> = {
  'software-web-development': AnimatedCodeIcon,
  'ai-automation': AnimatedAIIcon,
  'it-support-computer-services': AnimatedRepairIcon,
  'networking-infrastructure': AnimatedNetworkIcon,
  'creative-digital-services': AnimatedCloudIcon,
  'technology-consulting': AnimatedAutomationIcon,
}

export function Capabilities() {
  return (
    <section
      id="directory"
      aria-label="Technology services"
      className="section relative px-5 py-20 sm:px-6 sm:py-24 md:px-12 md:py-28 lg:px-20"
    >
      <div className="section-scrim absolute inset-0" aria-hidden="true" />
      <div className="relative z-10 mx-auto max-w-7xl">
        <Reveal>
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="mb-5 font-mono text-[10px] tracking-[0.22em] text-[var(--cryo)] md:text-[11px]">
                {home.offerings.eyebrow}
              </p>
              <h2 className="font-display text-[clamp(2.2rem,5vw,4.6rem)] font-bold leading-[0.95] tracking-[-0.045em] text-[var(--frost)]">
                {home.offerings.heading}
              </h2>
            </div>
            <div className="lg:col-span-4 lg:justify-self-end lg:text-right">
              <p className="max-w-sm text-sm leading-relaxed text-[var(--muted)] lg:ml-auto">{home.offerings.intro}</p>
              <Link
                to={home.offerings.cta.to}
                data-interactive="enter"
                className="mt-5 inline-flex min-h-[44px] items-center font-mono text-[10px] tracking-[0.14em] text-[var(--cryo)] transition-colors hover:text-[var(--frost)]"
              >
                [ {home.offerings.cta.label.toUpperCase()} ]
              </Link>
            </div>
          </div>
        </Reveal>

        <Reveal className="mt-10 md:mt-12">
          <Carousel ariaLabel="TechStuff services">
            {services.map((service) => {
              const Icon = serviceIcons[service.slug] ?? AnimatedCodeIcon
              return (
                <Link
                  key={service.slug}
                  to={`/services/${service.slug}`}
                  data-interactive="enter"
                  aria-label={`View service: ${service.name}`}
                  className="panel service-icon-wrap group flex h-full flex-col p-6 md:p-7"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center border border-[rgba(124,232,255,0.22)] bg-[rgba(124,232,255,0.05)] text-[var(--cryo)]">
                        <Icon size={26} title={`${service.name} icon`} />
                      </span>
                      <span className="font-mono text-[10px] tracking-[0.18em] text-[var(--muted)]">{service.index}</span>
                    </div>
                    <StatusBadge tone="pending">{service.statusLabel}</StatusBadge>
                  </div>

                  <h3 className="mt-6 font-display text-[1.35rem] font-bold leading-[1.15] tracking-[-0.02em] text-[var(--frost)]">
                    {service.name}
                  </h3>
                  <p className="mt-3 max-w-[34ch] text-sm leading-relaxed text-[var(--muted)]">
                    {service.summary}
                  </p>

                  <div className="mt-auto flex items-center gap-2 pt-7 font-mono text-[10px] tracking-[0.14em] text-[var(--muted)] transition-colors group-hover:text-[var(--cryo)] group-focus-visible:text-[var(--cryo)]">
                    <span>[ VIEW SERVICE ]</span>
                    <span aria-hidden="true" className="card-arrow transition-transform duration-200 group-hover:translate-x-1 group-focus-visible:translate-x-1">&rarr;</span>
                  </div>
                </Link>
              )
            })}
          </Carousel>
        </Reveal>
      </div>
    </section>
  )
}

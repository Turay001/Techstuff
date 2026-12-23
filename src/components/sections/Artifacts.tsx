import { Link } from 'react-router-dom'
import { home } from '../../content/home'
import { Reveal } from '../ui/Reveal'
import { AnimatedCodeIcon, AnimatedCloudIcon, AnimatedAIIcon } from '../animations/icons/AnimatedIcons'

const impactVisuals = {
  services: {
    Icon: AnimatedCodeIcon,
    phrase: 'Build, connect, and support real systems.',
  },
  products: {
    Icon: AnimatedCloudIcon,
    phrase: 'Practical digital products for everyday work.',
  },
  academy: {
    Icon: AnimatedAIIcon,
    phrase: 'Hands-on learning that becomes real skill.',
  },
} as const

export function Artifacts() {
  return (
    <section
      id="divisions"
      aria-label="TechStuff divisions"
      className="section relative overflow-hidden px-5 py-20 sm:px-6 sm:py-24 md:px-12 md:py-28 lg:px-20"
    >
      <div className="section-scrim absolute inset-0" aria-hidden="true" />
      <div className="relative z-10 mx-auto max-w-7xl">
        <Reveal>
          <div className="max-w-3xl">
            <p className="mb-5 font-mono text-[10px] tracking-[0.22em] text-[var(--cryo)] md:text-[11px]">
              {home.divisions.eyebrow}
            </p>
            <h2 className="font-display text-[clamp(2.2rem,5.4vw,4.8rem)] font-bold leading-[0.95] tracking-[-0.045em] text-[var(--frost)]">
              {home.divisions.heading}
            </h2>
            <p className="mt-5 max-w-xl text-sm leading-relaxed text-[var(--muted)] md:text-base">
              {home.divisions.intro}
            </p>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-4 md:mt-12 md:grid-cols-3 md:gap-5">
          {home.divisions.items.map((item, index) => {
            const visual = impactVisuals[item.id]
            const Icon = visual.Icon
            return (
              <Reveal key={item.id} delay={index * 90}>
                <Link
                  to={item.to}
                  data-interactive="enter"
                  aria-label={`${item.cta} - ${item.name}`}
                  className="impact-card service-icon-wrap group h-full"
                >
                  <div className="flex h-full flex-col">
                    <div className="flex items-start justify-between gap-4">
                      <span className="impact-node shrink-0" aria-hidden="true">
                        <Icon size={26} />
                      </span>
                      <span className="font-mono text-[10px] tracking-[0.18em] text-[var(--muted)]">{item.node}</span>
                    </div>

                    <div className="mt-6 flex-1">
                      <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--cryo)]">TECHSTUFF</p>
                      <h3 className="mt-3 font-display text-[1.7rem] font-bold leading-[1.08] tracking-[-0.025em] text-[var(--frost)]">
                        {item.name.replace('TechStuff ', '')}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
                        {item.description}
                      </p>
                      <p className="mt-4 text-sm leading-relaxed text-[var(--frost)]/75">
                        {visual.phrase}
                      </p>
                    </div>

                    <div className="mt-7 flex items-center gap-2 border-t border-[var(--ice-line)] pt-4 font-mono text-[10px] tracking-[0.14em] text-[var(--muted)] transition-colors group-hover:text-[var(--cryo)]">
                      <span>[ {item.cta.toUpperCase()} ]</span>
                      <span aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-1">&rarr;</span>
                    </div>
                  </div>
                </Link>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}

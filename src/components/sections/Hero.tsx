import { content } from '../../data/content'
import { scrollToTarget } from '../../hooks/useScrollRig'

export function Hero() {
  const goNext = () => {
    const spacer = document.getElementById('scroll-spacer')
    if (spacer) scrollToTarget(spacer.offsetTop + spacer.offsetHeight * 0.2)
    else scrollToTarget('#identity')
  }

  return (
    <section
      id="core"
      aria-label="Hero"
      className="section relative flex min-h-[120svh] items-end px-6 pb-[16svh] pt-[22svh] md:px-12 lg:px-20"
      style={{ height: '120svh' }}
    >
      <div className="absolute inset-x-0 bottom-0 h-[60%] bg-gradient-to-t from-[rgba(8,10,12,0.92)] via-[rgba(8,10,12,0.48)] to-transparent md:inset-y-0 md:left-0 md:h-full md:w-[58%] md:bg-gradient-to-r md:from-[rgba(8,10,12,0.82)] md:via-[rgba(8,10,12,0.35)]" />
      <div className="relative z-10 grid w-full max-w-7xl gap-8 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <p className="mb-6 font-mono text-[11px] tracking-[0.22em] text-[var(--muted)]">
            {content.hero.label}
          </p>
          <h1 className="font-display text-[clamp(3rem,9vw,7.5rem)] font-bold leading-[0.92] tracking-[-0.04em] text-[var(--frost)]">
            {content.hero.title.split('\n').map((line, i) => (
              <span className="block" key={i}>{line}</span>
            ))}
          </h1>
          <p className="mt-8 max-w-xl text-base leading-relaxed text-[var(--muted)] md:text-lg">
            A technology organization in Freetown, Sierra Leone, building software, networks, and skills.
          </p>
          <p className="mt-4 font-mono text-[11px] tracking-[0.18em] text-[var(--cryo)]">
            {content.brand.tagline}
          </p>
          <div className="mt-10">
            <button type="button" data-interactive="enter" onClick={goNext} className="btn-primary">
              [ EXPLORE ]
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

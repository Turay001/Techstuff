import { content } from '../../data/content'

export function Hero() {
  return (
    <section
      id="core"
      aria-label="Hero"
      className="section flex min-h-[120svh] items-end px-6 pb-[18svh] pt-[20svh] md:px-12 lg:px-20"
      style={{ height: '120svh' }}
    >
      <div className="max-w-5xl">
        <p className="mb-6 font-mono text-[11px] tracking-[0.22em] text-[var(--muted)]">
          {content.hero.label}
        </p>
        <h1 className="font-display text-[clamp(3rem,10vw,8.5rem)] font-bold leading-[0.92] tracking-[-0.04em] text-[var(--frost)]">
          {content.hero.title.split('\n').map((line, i) => (
            <span className="block" key={i}>
              {line}
            </span>
          ))}
        </h1>
        <p className="mt-8 max-w-xl font-mono text-[12px] leading-relaxed tracking-[0.08em] text-[var(--muted)]">
          {content.hero.sub}
        </p>
      </div>
    </section>
  )
}

type Props = {
  className?: string
  /** Number of decorative dots */
  count?: number
}

/** Decorative floating dots/grid accents. Pure CSS, aria-hidden, no layout impact. */
export function FloatingElements({ className = '', count = 6 }: Props) {
  const items = Array.from({ length: count })
  return (
    <div className={`floating-elements ${className}`} aria-hidden="true">
      {items.map((_, i) => (
        <span key={i} className="floating-dot" style={{ ['--fd-i' as string]: i } as React.CSSProperties} />
      ))}
    </div>
  )
}

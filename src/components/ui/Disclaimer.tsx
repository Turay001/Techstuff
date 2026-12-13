import type { ReactNode } from 'react'

/**
 * Small supporting note used across service, product and portfolio pages.
 * Keeps the visual treatment consistent instead of repeating the same
 * border/typography classes on every page.
 */
export function Disclaimer({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <p
      className={`border-l border-[rgba(124,232,255,0.3)] pl-4 text-xs leading-relaxed text-[var(--muted)] ${className}`}
    >
      {children}
    </p>
  )
}

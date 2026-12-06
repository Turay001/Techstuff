import type { ReactNode } from 'react'

/**
 * Renders a verified value, or a deliberate public fallback when the value is
 * not yet available. Internal placeholder tokens never reach the DOM.
 */
export function PendingValue({ value, children, className }: { value?: string | null; children: ReactNode; className?: string }) {
  if (value) return <span className={className}>{value}</span>
  return <span className={className ? `${className} text-[var(--muted)]` : 'text-[var(--muted)]'}>{children}</span>
}

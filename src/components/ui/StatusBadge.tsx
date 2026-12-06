import type { ReactNode } from 'react'

export type StatusTone = 'positive' | 'pending' | 'neutral' | 'warning'

const toneClasses: Record<StatusTone, string> = {
  positive: 'border-[rgba(124,232,255,0.45)] bg-[rgba(124,232,255,0.08)] text-[var(--cryo)]',
  pending: 'border-[rgba(232,238,242,0.2)] bg-[rgba(232,238,242,0.04)] text-[var(--muted)]',
  neutral: 'border-[var(--ice-line)] bg-transparent text-[var(--muted)]',
  warning: 'border-[rgba(255,196,120,0.35)] bg-[rgba(255,196,120,0.07)] text-[#ffc478]',
}

export function StatusBadge({ children, tone = 'neutral' }: { children: ReactNode; tone?: StatusTone }) {
  return (
    <span className={`inline-flex items-center gap-2 border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em] ${toneClasses[tone]}`}>
      <span className="inline-block h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {children}
    </span>
  )
}

import type { ReactNode } from 'react'

export function FormField({
  id,
  label,
  required,
  error,
  hint,
  children,
}: {
  id: string
  label: string
  required?: boolean
  error?: string
  hint?: string
  children: ReactNode
}) {
  return (
    <div>
      <label htmlFor={id} className="font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--muted)]">
        {label}
        {required && <span className="ml-1 text-[var(--cryo)]" aria-hidden="true">*</span>}
      </label>
      <div className="mt-2">{children}</div>
      {hint && !error && <p className="mt-1.5 text-xs text-[var(--muted)]">{hint}</p>}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-[#ff9c9c]">
          {error}
        </p>
      )}
    </div>
  )
}

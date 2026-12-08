export function FormErrorSummary({ errors }: { errors: Record<string, string> }) {
  const entries = Object.entries(errors)
  if (entries.length === 0) return null

  return (
    <div
      role="alert"
      className="border border-[var(--danger-border)] bg-[rgba(255,180,180,0.08)] px-4 py-3 text-sm leading-relaxed sm:col-span-2"
    >
      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--danger)]">
        Please check the form
      </p>
      <ul className="mt-2 space-y-1">
        {entries.map(([field, message]) => (
          <li key={field}>
            <a href={`#${field}`} className="text-[var(--danger)] underline underline-offset-2">
              {message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

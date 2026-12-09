export function JourneyProgress({ percent }: { percent: number }) {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)))

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--muted)]">
          Request progress
        </p>
        <p className="font-mono text-[11px] tracking-[0.08em] text-[var(--cryo)]">
          {clamped}%
        </p>
      </div>
      <div
        role="progressbar"
        aria-label="Request completion"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={clamped}
        className="mt-3 h-1.5 w-full overflow-hidden bg-[rgba(232,238,242,0.08)]"
      >
        <div
          className="h-full bg-[var(--cryo)] shadow-[0_0_12px_rgba(124,232,255,0.55)] transition-[width] duration-500 ease-out"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  )
}

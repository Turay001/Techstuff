import type { AiSuggestions } from '../../lib/productRequestApi'
import { categoryLabel } from '../../content/productRequest'
import { SparkIcon } from './icons'

const confidenceLabels = {
  low: 'Low confidence',
  medium: 'Medium confidence',
  high: 'High confidence',
} as const

export function AiSuggestionCard({
  suggestions,
  onApply,
  onDismiss,
}: {
  suggestions: AiSuggestions
  onApply: () => void
  onDismiss: () => void
}) {
  const confidenceClass =
    suggestions.confidence === 'high'
      ? 'border-[rgba(124,232,255,0.4)] text-[var(--cryo)]'
      : suggestions.confidence === 'medium'
        ? 'border-[rgba(255,196,120,0.35)] text-[#ffc478]'
        : 'border-[var(--ice-line)] text-[var(--muted)]'

  return (
    <div className="mt-3 border border-[rgba(124,232,255,0.3)] bg-[rgba(124,232,255,0.04)] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--cryo)]">
          <SparkIcon />
          Suggested details
        </p>
        <span className={`border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] ${confidenceClass}`}>
          {confidenceLabels[suggestions.confidence]}
        </span>
      </div>
      <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">
        These are suggestions read from your file. Check them before applying — AI can misread or miss details.
      </p>

      <dl className="mt-3 space-y-2 text-xs">
        {suggestions.productName && (
          <div>
            <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-[var(--muted)]">Product</dt>
            <dd className="mt-0.5 text-[var(--frost)]">{suggestions.productName}</dd>
          </div>
        )}
        {suggestions.categories.length > 0 && (
          <div>
            <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-[var(--muted)]">Category</dt>
            <dd className="mt-0.5 text-[var(--frost)]">
              {suggestions.categories.map((id) => categoryLabel(id)).join(' · ')}
            </dd>
          </div>
        )}
        {suggestions.brandPreference && (
          <div>
            <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-[var(--muted)]">Brand</dt>
            <dd className="mt-0.5 text-[var(--frost)]">{suggestions.brandPreference}</dd>
          </div>
        )}
        {suggestions.specifications && (
          <div>
            <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-[var(--muted)]">Specifications</dt>
            <dd className="mt-0.5 whitespace-pre-wrap text-[var(--frost)]">{suggestions.specifications}</dd>
          </div>
        )}
        {suggestions.intendedUse && (
          <div>
            <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-[var(--muted)]">Intended use</dt>
            <dd className="mt-0.5 text-[var(--frost)]">{suggestions.intendedUse}</dd>
          </div>
        )}
        {suggestions.keyRequirements.length > 0 && (
          <div>
            <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-[var(--muted)]">Key requirements</dt>
            <dd className="mt-0.5">
              <ul className="list-disc space-y-0.5 pl-4 text-[var(--frost)]">
                {suggestions.keyRequirements.map((requirement) => (
                  <li key={requirement}>{requirement}</li>
                ))}
              </ul>
            </dd>
          </div>
        )}
        {suggestions.documentSummary && (
          <div>
            <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-[var(--muted)]">Document summary</dt>
            <dd className="mt-0.5 text-[var(--muted)]">{suggestions.documentSummary}</dd>
          </div>
        )}
        {suggestions.uncertaintyNotes && (
          <div>
            <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-[var(--muted)]">Uncertainty</dt>
            <dd className="mt-0.5 text-[#ffc478]">{suggestions.uncertaintyNotes}</dd>
          </div>
        )}
      </dl>

      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" onClick={onApply} className="btn-primary min-h-[40px] px-3 py-2 text-[10px]">
          [ APPLY SUGGESTIONS ]
        </button>
        <button type="button" onClick={onDismiss} className="btn-secondary min-h-[40px] px-3 py-2 text-[10px]">
          [ DISMISS ]
        </button>
      </div>
    </div>
  )
}

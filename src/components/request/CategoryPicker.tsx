import { requestCategories } from '../../content/productRequest'
import { CheckIcon } from './icons'

export function CategoryPicker({
  selected,
  onChange,
  error,
}: {
  selected: string[]
  onChange: (next: string[]) => void
  error?: string
}) {
  const toggle = (id: string) => {
    onChange(selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id])
  }

  return (
    <fieldset aria-describedby={error ? 'productCategories-error' : 'productCategories-hint'}>
      <legend className="font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--muted)]">
        Product category
        <span className="ml-1 text-[var(--cryo)]" aria-hidden="true">*</span>
      </legend>
      <p id="productCategories-hint" className="mt-1.5 text-xs text-[var(--muted)]">
        Select all that apply. If you are unsure, choose Other / Not Listed.
      </p>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {requestCategories.map((category) => {
          const checked = selected.includes(category.id)
          return (
            <label
              key={category.id}
              className={`flex min-h-[48px] cursor-pointer items-center gap-3 border px-3 py-2.5 text-sm transition-colors focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[var(--cryo)] ${
                checked
                  ? 'border-[rgba(124,232,255,0.55)] bg-[rgba(124,232,255,0.07)] text-[var(--frost)]'
                  : 'border-[var(--ice-line)] bg-[rgba(8,10,12,0.35)] text-[var(--muted)] hover:border-[rgba(124,232,255,0.35)]'
              }`}
            >
              <input
                type="checkbox"
                name="productCategories"
                value={category.id}
                checked={checked}
                onChange={() => toggle(category.id)}
                className="sr-only"
                aria-invalid={Boolean(error)}
                aria-describedby={error ? 'productCategories-error' : undefined}
              />
              <span
                className={`inline-flex h-5 w-5 shrink-0 items-center justify-center border ${
                  checked ? 'border-[var(--cryo)] text-[var(--cryo)]' : 'border-[var(--muted)]'
                }`}
                aria-hidden="true"
              >
                {checked && <CheckIcon className="h-3.5 w-3.5" />}
              </span>
              <span>{category.label}</span>
            </label>
          )
        })}
      </div>
      {error && (
        <p id="productCategories-error" className="field-error mt-2 text-xs">
          {error}
        </p>
      )}
    </fieldset>
  )
}

import { contextualGroups, categoryLabel } from '../../content/productRequest'
import { fieldClass } from '../forms/fieldStyles'

export function ContextualFields({
  selectedCategories,
  values,
  onChange,
}: {
  selectedCategories: string[]
  values: Record<string, Record<string, string>>
  onChange: (categoryId: string, fieldId: string, value: string) => void
}) {
  const groups = selectedCategories
    .map((id) => contextualGroups[id])
    .filter((group): group is NonNullable<typeof group> => Boolean(group))

  if (groups.length === 0) return null

  return (
    <div className="mt-8 space-y-3">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--cryo)]">
          Helpful details
        </p>
        <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
          Optional. Add only what you know — our team can confirm the rest.
        </p>
      </div>
      {groups.map((group) => {
        const filled = Object.values(values[group.id] ?? {}).filter((value) => value.trim()).length
        return (
          <details
            key={group.id}
            className="border border-[var(--ice-line)] bg-[rgba(8,10,12,0.3)]"
          >
            <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-semibold text-[var(--frost)] [&::-webkit-details-marker]:hidden">
              <span>{group.label}</span>
              <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-[var(--muted)]">
                {filled > 0 ? `${filled} ADDED` : 'OPTIONAL'}
              </span>
            </summary>
            <div className="border-t border-[var(--ice-line)] px-4 py-4">
              <p className="text-xs leading-relaxed text-[var(--muted)]">{group.intro}</p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {group.fields.map((field) => {
                  const id = `${group.id}-${field.id}`
                  const value = values[group.id]?.[field.id] ?? ''
                  return (
                    <div key={field.id}>
                      <label
                        htmlFor={id}
                        className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]"
                      >
                        {field.label}
                      </label>
                      <div className="mt-1.5">
                        {field.options ? (
                          <select
                            id={id}
                            value={value}
                            onChange={(event) => onChange(group.id, field.id, event.target.value)}
                            className={fieldClass(false)}
                          >
                            <option value="">Select (optional)</option>
                            {field.options.map((option) => (
                              <option key={option} value={option}>{option}</option>
                            ))}
                          </select>
                        ) : (
                          <input
                            id={id}
                            value={value}
                            placeholder={field.placeholder}
                            onChange={(event) => onChange(group.id, field.id, event.target.value)}
                            className={fieldClass(false)}
                          />
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
              <p className="mt-4 text-[11px] leading-relaxed text-[var(--muted)]">
                Category: {categoryLabel(group.id)}
              </p>
            </div>
          </details>
        )
      })}
    </div>
  )
}

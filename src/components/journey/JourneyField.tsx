import type { JourneyField as JourneyFieldType } from '../../content/journeys'
import { fieldClass } from '../forms/fieldStyles'

function labelClass() {
  return 'font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--muted)]'
}

function errorId(fieldId: string) {
  return `${fieldId}-error`
}

function describedBy(fieldId: string, error?: string) {
  return error ? errorId(fieldId) : undefined
}

export function JourneyField({
  field,
  value,
  error,
  onChange,
}: {
  field: JourneyFieldType
  value: string | string[] | undefined
  error?: string
  onChange: (value: string | string[]) => void
}) {
  const fullWidth =
    field.width === 'full' ||
    field.type === 'cards' ||
    field.type === 'checkboxes' ||
    field.type === 'textarea'
  const described = describedBy(field.id, error)
  const hint = field.hint && !error ? `${field.id}-hint` : undefined
  const ariaDescribedBy = [described, hint].filter(Boolean).join(' ') || undefined

  const fieldError = error ? (
    <p id={errorId(field.id)} className="field-error mt-1.5 text-xs" role="alert">
      {error}
    </p>
  ) : null

  const hintText =
    field.hint && !error ? (
      <p id={`${field.id}-hint`} className="mt-1.5 text-xs leading-relaxed text-[var(--muted)]">
        {field.hint}
      </p>
    ) : null

  if (field.type === 'cards') {
    return (
      <fieldset id={field.id} tabIndex={-1} className={`${fullWidth ? 'sm:col-span-2' : ''} min-w-0 outline-none`}>
        <legend className={labelClass()}>
          {field.label}
          {field.required && (
            <span className="ml-1 text-[var(--cryo)]" aria-hidden="true">
              *
            </span>
          )}
        </legend>
        <div className="mt-3 grid gap-2 sm:grid-cols-2" role="radiogroup" aria-describedby={ariaDescribedBy}>
          {(field.options ?? []).map((option) => {
            const checked = value === option.id
            return (
              <label key={option.id} className="relative block cursor-pointer">
                <input
                  type="radio"
                  name={field.id}
                  value={option.id}
                  checked={checked}
                  onChange={() => onChange(option.id)}
                  aria-invalid={Boolean(error)}
                  aria-describedby={ariaDescribedBy}
                  className="peer absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0"
                />
                <span
                  className={`flex h-full flex-col border p-4 transition-colors peer-checked:border-[var(--cryo)] peer-checked:bg-[rgba(124,232,255,0.08)] peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--cryo)] ${
                    error
                      ? 'border-[var(--danger-border)]'
                      : 'border-[var(--ice-line)] hover:border-[rgba(124,232,255,0.35)]'
                  }`}
                >
                  <span className="flex items-start gap-2">
                    <span
                      aria-hidden="true"
                      className={`mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center border ${
                        checked ? 'border-[var(--cryo)]' : 'border-[rgba(232,238,242,0.4)]'
                      }`}
                    >
                      {checked && <span className="h-2 w-2 bg-[var(--cryo)]" />}
                    </span>
                    <span className="text-sm font-semibold leading-snug text-[var(--frost)]">
                      {option.label}
                    </span>
                  </span>
                  {option.description && (
                    <span className="mt-2 pl-6 text-xs leading-relaxed text-[var(--muted)]">
                      {option.description}
                    </span>
                  )}
                </span>
              </label>
            )
          })}
        </div>
        {fieldError}
        {hintText}
      </fieldset>
    )
  }

  if (field.type === 'checkboxes') {
    const selected = Array.isArray(value) ? value : []
    return (
      <fieldset id={field.id} tabIndex={-1} className={`${fullWidth ? 'sm:col-span-2' : ''} min-w-0 outline-none`}>
        <legend className={labelClass()}>
          {field.label}
          {field.required && (
            <span className="ml-1 text-[var(--cryo)]" aria-hidden="true">
              *
            </span>
          )}
        </legend>
        {field.hint && !error && (
          <p id={`${field.id}-hint`} className="mt-1.5 text-xs leading-relaxed text-[var(--muted)]">
            {field.hint}
          </p>
        )}
        <div className="mt-3 grid gap-2 sm:grid-cols-2" aria-describedby={ariaDescribedBy}>
          {(field.options ?? []).map((option) => (
            <label
              key={option.id}
              className="flex cursor-pointer items-center gap-3 border border-[var(--ice-line)] bg-[rgba(8,10,12,0.32)] px-3 py-2.5 text-sm text-[var(--muted)] transition-colors hover:border-[rgba(124,232,255,0.35)]"
            >
              <input
                type="checkbox"
                value={option.id}
                checked={selected.includes(option.id)}
                onChange={(event) => {
                  const next = event.target.checked
                    ? [...selected, option.id]
                    : selected.filter((item) => item !== option.id)
                  onChange(next)
                }}
                aria-invalid={Boolean(error)}
                aria-describedby={ariaDescribedBy}
                className="h-4 w-4 shrink-0 accent-[var(--cryo)]"
              />
              <span className="leading-snug text-[var(--frost)]">{option.label}</span>
            </label>
          ))}
        </div>
        {fieldError}
      </fieldset>
    )
  }

  const commonProps = {
    id: field.id,
    required: field.required,
    'aria-required': field.required || undefined,
    'aria-invalid': Boolean(error),
    'aria-describedby': ariaDescribedBy,
    className: fieldClass(Boolean(error)),
  }

  return (
    <div className={fullWidth ? 'sm:col-span-2' : undefined}>
      <label htmlFor={field.id} className={labelClass()}>
        {field.label}
        {field.required && (
          <span className="ml-1 text-[var(--cryo)]" aria-hidden="true">
            *
          </span>
        )}
        {!field.required && (
          <span className="ml-1 normal-case tracking-normal text-[var(--muted)]">(optional)</span>
        )}
      </label>

      {field.type === 'textarea' ? (
        <textarea
          {...commonProps}
          rows={field.rows ?? 4}
          placeholder={field.placeholder}
          value={typeof value === 'string' ? value : ''}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : field.type === 'select' ? (
        <select
          {...commonProps}
          value={typeof value === 'string' ? value : ''}
          onChange={(event) => onChange(event.target.value)}
        >
          <option value="">{field.placeholder || 'Select an option'}</option>
          {(field.options ?? []).map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          {...commonProps}
          type={
            field.type === 'number'
              ? 'number'
              : field.type === 'email'
                ? 'email'
                : field.type === 'tel'
                  ? 'tel'
                  : field.type === 'url'
                    ? 'url'
                    : 'text'
          }
          inputMode={field.type === 'number' ? 'decimal' : undefined}
          min={field.type === 'number' ? field.min : undefined}
          max={field.type === 'number' ? field.max : undefined}
          autoComplete={field.autoComplete}
          placeholder={field.placeholder}
          value={typeof value === 'string' ? value : ''}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
      {fieldError}
      {hintText}
    </div>
  )
}

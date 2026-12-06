export const fieldClass = (hasError: boolean) =>
  `w-full border bg-[rgba(8,10,12,0.62)] px-3.5 py-3 text-sm text-[var(--frost)] outline-none transition-colors placeholder:text-[rgba(154,167,178,0.7)] ${
    hasError ? 'border-[rgba(255,140,140,0.6)]' : 'border-[var(--ice-line)] focus:border-[var(--cryo)]'
  }`

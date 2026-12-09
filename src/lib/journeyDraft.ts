import type { JourneyValues } from './journeyTypes'

const KEY_PREFIX = 'techstuff:journey-draft:v1:'

type StoredDraft = {
  values: JourneyValues
  step: number
  savedAt: string
}

export function loadJourneyDraft(journey: string): StoredDraft | null {
  try {
    const raw = window.localStorage.getItem(`${KEY_PREFIX}${journey}`)
    if (!raw) return null
    const parsed = JSON.parse(raw) as StoredDraft
    if (!parsed || typeof parsed.values !== 'object') return null
    return parsed
  } catch {
    return null
  }
}

export function saveJourneyDraft(journey: string, values: JourneyValues, step: number): void {
  try {
    window.localStorage.setItem(
      `${KEY_PREFIX}${journey}`,
      JSON.stringify({ values, step, savedAt: new Date().toISOString() }),
    )
  } catch {
    // Private browsing or a full quota: the form still works without a draft.
  }
}

export function clearJourneyDraft(journey: string): void {
  try {
    window.localStorage.removeItem(`${KEY_PREFIX}${journey}`)
  } catch {
    // Ignore storage errors.
  }
}

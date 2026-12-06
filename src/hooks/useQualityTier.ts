import { useEffect } from 'react'
import { useUI, type QualityTier } from '../data/store'

function detectTier(): QualityTier {
  if (typeof window === 'undefined') return 'full'
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8
  const cores = navigator.hardwareConcurrency ?? 8
  const small = window.matchMedia('(max-width: 768px)').matches
  const coarse = window.matchMedia('(pointer: coarse)').matches
  if (saveData) return 'lite'
  if (mem <= 2 || cores <= 4) return small ? 'lite' : 'balanced'
  if (small || coarse) return 'balanced'
  return 'full'
}

export function useQualityTier() {
  const setQualityTier = useUI((s) => s.setQualityTier)
  useEffect(() => {
    setQualityTier(detectTier())
  }, [setQualityTier])
}

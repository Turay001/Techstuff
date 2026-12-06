import { useEffect } from 'react'
import { useUI } from '../data/store'

export function useReducedMotion() {
  const setReducedMotion = useUI((s) => s.setReducedMotion)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReducedMotion(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [setReducedMotion])
}

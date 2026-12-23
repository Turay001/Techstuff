import type { ReactNode } from 'react'
import { Reveal } from '../ui/Reveal'

type Props = {
  children: ReactNode
  className?: string
  delay?: number
  as?: 'div' | 'section' | 'article'
}

/** Reusable motion wrapper: reveal-on-scroll with reduced-motion respect (delegates to Reveal). */
export function MotionSection({ children, className = '', delay = 0, as: Tag = 'div' }: Props) {
  return (
    <Reveal className={className} delay={delay}>
      <Tag>{children}</Tag>
    </Reveal>
  )
}

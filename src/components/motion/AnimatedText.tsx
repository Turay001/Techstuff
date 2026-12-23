import type { CSSProperties } from 'react'

type Props = {
  text: string
  className?: string
  /** Stagger delay per word in ms */
  stagger?: number
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span'
}

/**
 * Cinematic word-reveal text. Uses CSS animation only; respects prefers-reduced-motion via global CSS.
 * Renders words as spans for staggered entrance.
 */
export function AnimatedText({ text, className = '', stagger = 35, as: Tag = 'p' }: Props) {
  const words = text.split(/(\s+)/)
  let wordIndex = 0
  return (
    <Tag className={className} aria-label={text}>
      {words.map((chunk, i) => {
        if (/^\s+$/.test(chunk)) return <span key={i}> {chunk.trim() ? chunk : ' '}</span>
        const delay = wordIndex * stagger
        wordIndex += 1
        const style: CSSProperties = { ['--at-delay' as string]: `${delay}ms` }
        return (
          <span key={i} className="animated-word" style={style} aria-hidden="true">
            {chunk}{' '}
          </span>
        )
      })}
    </Tag>
  )
}

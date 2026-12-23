import type { CSSProperties } from 'react'
import type { Course } from '../../content/academy'
import { AcademyCourseCard } from './AcademyCourseCard'

/**
 * Layered curriculum basket. Decorative SVG layers sit behind and in front of
 * the real course cards; the front layer is pointer-events:none so every card
 * remains interactive and keyboard reachable.
 */
function BasketBack() {
  return (
    <svg className="course-basket__back-svg" viewBox="0 0 900 420" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <defs>
        <linearGradient id="cb-depth" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(8,10,12,0.92)" />
          <stop offset="100%" stopColor="rgba(19,24,30,0.4)" />
        </linearGradient>
      </defs>
      <ellipse cx="450" cy="250" rx="360" ry="86" fill="url(#cb-depth)" stroke="rgba(124,232,255,0.22)" strokeWidth="2" />
      <ellipse cx="450" cy="250" rx="322" ry="68" fill="none" stroke="rgba(232,238,242,0.07)" strokeWidth="1" />
      {[120, 250, 380, 520, 650, 780].map((x) => (
        <path key={x} d={`M${x} 285 Q${x} 350 ${x} 372`} stroke="rgba(124,232,255,0.08)" strokeWidth="1" />
      ))}
      <path d="M90 250 A360 86 0 0 0 810 250" fill="none" stroke="rgba(124,232,255,0.14)" strokeWidth="10" />
    </svg>
  )
}

function BasketFront() {
  return (
    <svg className="course-basket__front-svg" viewBox="0 0 900 420" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <defs>
        <pattern id="cb-mesh" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path d="M0 0H14M0 0V14" fill="none" stroke="rgba(124,232,255,0.16)" strokeWidth="1" />
        </pattern>
        <clipPath id="cb-front-clip">
          <path d="M90 250 A360 86 0 0 0 810 250 L790 342 A340 74 0 0 1 110 342 Z" />
        </clipPath>
      </defs>
      <path d="M90 250 A360 86 0 0 0 810 250 L790 342 A340 74 0 0 1 110 342 Z" fill="url(#cb-mesh)" stroke="none" clipPath="url(#cb-front-clip)" />
      <path d="M90 250 A360 86 0 0 0 810 250" fill="none" stroke="rgba(124,232,255,0.55)" strokeWidth="5" />
      <path d="M90 250 A360 86 0 0 0 810 250" fill="none" stroke="rgba(232,238,242,0.12)" strokeWidth="12" />
      <path d="M110 342 A340 74 0 0 1 790 342" fill="none" stroke="rgba(124,232,255,0.3)" strokeWidth="3" />
      {[170, 300, 450, 600, 730].map((x, i) => (
        <path key={x} d={`M${x} ${296 + Math.abs(i - 2) * -5} Q${x} 344 ${x} ${352 - Math.abs(i - 2) * 4}`} stroke="rgba(124,232,255,0.18)" strokeWidth="2" />
      ))}
    </svg>
  )
}

export function CourseBasket({
  courses,
  headingId = 'course-basket-heading',
  variant = 'section',
}: {
  courses: Course[]
  headingId?: string
  /** `hero` keeps the basket compact beside the intro; `section` is the full-width presentation. */
  variant?: 'hero' | 'section'
}) {
  const isHero = variant === 'hero'
  const midpoint = (courses.length - 1) / 2
  const step = courses.length > 1 ? Math.min(9, 36 / (courses.length - 1)) : 0

  return (
    <section id="course-basket" className={`course-basket course-basket--${variant}`} aria-labelledby={headingId}>
      {isHero ? (
        <h2 id={headingId} className="course-basket__sr-heading">Academy course basket</h2>
      ) : (
        <div className="course-basket__heading">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--cryo)]">
            Curriculum index / {courses.length} {courses.length === 1 ? 'programme' : 'programmes'}
          </p>
          <h2 id={headingId} className="mt-4 font-display text-[clamp(1.9rem,3.4vw,2.8rem)] font-bold leading-[1.04] tracking-[-0.03em] text-[var(--frost)]">
            Your learning, organised.
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--muted)] md:text-base">
            Every Academy programme in one place. Explore the tracks, inspect a card, then open its full syllabus and
            registration details.
          </p>
        </div>
      )}

      {courses.length === 0 ? (
        <div className={isHero ? 'mt-6 text-sm text-[var(--muted)]' : 'panel mt-8 p-8 text-center text-sm text-[var(--muted)]'}>
          No programmes match these filters. Adjust the filters above to see the curriculum basket.
        </div>
      ) : (
        <>
          <div className="course-basket__stage">
            {!isHero && <div className="course-basket__back"><BasketBack /></div>}
            <div className="course-basket__fan" role="group" aria-label="Academy programmes">
              {courses.map((course, index) => {
                const offset = index - midpoint
                return (
                  <div
                    key={course.slug}
                    className="course-basket__slot"
                    style={{
                      '--i': offset,
                      '--angle': `${offset * step}deg`,
                      '--arc': `${Math.abs(offset) * 7}px`,
                      '--z': String(10 + Math.round(midpoint - Math.abs(offset))),
                    } as CSSProperties}
                  >
                    <AcademyCourseCard course={course} index={index} variant="basket" />
                  </div>
                )
              })}
            </div>
            {!isHero && <div className="course-basket__front"><BasketFront /></div>}
          </div>
          {!isHero && (
            <p className="course-basket__hint mt-4 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--muted)]">
              Hover or focus a card to inspect · Swipe to browse on mobile
            </p>
          )}
        </>
      )}
    </section>
  )
}

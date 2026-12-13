import type { Course } from '../../content/academy'
import { formatDate } from '../../lib/format'

/**
 * Course fact grid shared by the Academy landing page and the individual
 * programme page, so the same facts are not defined twice.
 */
export function CourseFacts({
  course,
  gridClassName = 'sm:grid-cols-2 lg:grid-cols-4',
}: {
  course: Course
  gridClassName?: string
}) {
  const facts = [
    { label: 'Duration', value: course.duration },
    { label: 'Course fee', value: course.fee },
    { label: 'Registration deadline', value: formatDate(course.registrationDeadline) },
    { label: 'Start date', value: formatDate(course.startDate) },
    { label: 'Maximum participants', value: course.maxParticipants ? String(course.maxParticipants) : null },
    { label: 'Session times', value: course.sessionTimes },
  ].filter((fact) => Boolean(fact.value))

  return (
    <dl className={`mt-6 grid gap-px border border-[var(--ice-line)] bg-[var(--ice-line)] ${gridClassName}`}>
      {facts.map((fact) => (
        <div key={fact.label} className="bg-[rgba(8,10,12,0.76)] p-4">
          <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">{fact.label}</dt>
          <dd className="mt-1.5 text-sm leading-relaxed text-[var(--frost)]">{fact.value}</dd>
        </div>
      ))}
    </dl>
  )
}

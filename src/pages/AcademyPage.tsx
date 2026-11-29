import { Link } from 'react-router-dom'
import { PageShell } from '../components/layout/PageShell'

export default function AcademyPage() {
  return (
    <PageShell eyebrow="ACADEMY" title="LEARN WITH TECHSTUFF" intro="Practical technical training for students, staff, and organizations building capability.">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-6 text-sm leading-relaxed text-[var(--muted)]">
          <p>TechStuff provides technical training focused on practical skills and real-world application. Specific programs, schedules, and intake details are pending owner verification.</p>
          <div className="border border-[var(--ice-line)] p-6">
            <p className="font-mono text-[11px] tracking-[0.14em] text-[var(--frost)]">WHAT TO EXPECT</p>
            <ul className="mt-4 space-y-3">
              {['Practical, hands-on learning', 'Training tailored to real technology needs', 'Guidance for individuals and teams', 'Program details published when verified'].map((i) => <li key={i} className="border-t border-[var(--ice-line)] pt-3">{i}</li>)}
            </ul>
          </div>
        </div>
        <aside className="lg:col-span-5 border border-[var(--ice-line)] p-6">
          <p className="font-mono text-[11px] tracking-[0.14em] text-[var(--frost)]">ENROLMENT</p>
          <p className="mt-4 text-sm text-[var(--muted)]">For current training availability, contact TechStuff directly.</p>
          <Link to="/contact" className="mt-6 inline-block font-mono text-[11px] tracking-[0.14em] text-[var(--cryo)]">[ CONTACT US ]</Link>
        </aside>
      </div>
    </PageShell>
  )
}

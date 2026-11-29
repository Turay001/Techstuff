import { Link } from 'react-router-dom'
import { PageShell } from '../components/layout/PageShell'

export default function AcademyPage() {
  return (
    <PageShell eyebrow="ACADEMY" title="LEARN WITH TECHSTUFF" intro="Practical technical training for students, staff, and organizations building capability.">
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="panel p-6 md:p-8">
            <p className="font-mono text-[11px] tracking-[0.14em] text-[var(--frost)]">WHAT TO EXPECT</p>
            <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">TechStuff provides technical training focused on practical skills and real-world application. Specific programs, schedules, and intake details are pending owner verification.</p>
            <ul className="mt-6 space-y-0">
              {['Practical, hands-on learning', 'Training tailored to real technology needs', 'Guidance for individuals and teams', 'Program details published when verified'].map((i) => (
                <li key={i} className="border-t border-[var(--ice-line)] py-4 text-sm text-[var(--muted)]">{i}</li>
              ))}
            </ul>
          </div>
        </div>
        <aside className="panel h-fit p-6 md:p-8 lg:col-span-5">
          <p className="font-mono text-[11px] tracking-[0.14em] text-[var(--frost)]">ENROLMENT</p>
          <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">For current training availability, contact TechStuff directly.</p>
          <Link to="/contact" className="btn-primary mt-6">[ CONTACT US ]</Link>
        </aside>
      </div>
    </PageShell>
  )
}

import { PageShell } from '../components/layout/PageShell'

const faqs = [
  { q: 'What does TechStuff do?', a: 'TechStuff provides software development, networking and IT infrastructure, hardware repair and support, technical training, creative/design services, and retail technology offerings. Specific availability should be confirmed by contact.' },
  { q: 'Where is TechStuff based?', a: 'TechStuff is based in Freetown, Sierra Leone (owner verification pending for full address details).' },
  { q: 'How do I start a project?', a: 'Contact us with your goal, problem, or requirements. We will scope the right approach and next steps.' },
  { q: 'Do you offer training?', a: 'Yes. Technical training is part of TechStuff’s service range. Contact us for current program availability and details.' },
]

export default function FaqPage() {
  return (
    <PageShell eyebrow="FAQ" title="COMMON QUESTIONS" intro="Practical answers about TechStuff. Details pending verification are marked clearly.">
      <div className="space-y-4">
        {faqs.map((f) => (
          <details key={f.q} className="panel group p-5 md:p-6">
            <summary className="cursor-pointer list-none font-display text-xl font-bold tracking-[-0.01em] text-[var(--frost)] transition-colors group-open:text-[var(--cryo)]">
              <span className="flex items-center justify-between gap-4">
                <span>{f.q}</span>
                <span className="font-mono text-sm text-[var(--muted)] group-open:text-[var(--cryo)]" aria-hidden="true">
                  <span className="group-open:hidden">+</span>
                  <span className="hidden group-open:inline">−</span>
                </span>
              </span>
            </summary>
            <p className="mt-4 max-w-3xl text-sm leading-relaxed text-[var(--muted)] md:text-base">{f.a}</p>
          </details>
        ))}
      </div>
    </PageShell>
  )
}

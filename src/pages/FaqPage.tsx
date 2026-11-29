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
          <details key={f.q} className="border border-[var(--ice-line)] p-5">
            <summary className="cursor-pointer font-display text-xl text-[var(--frost)]">{f.q}</summary>
            <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">{f.a}</p>
          </details>
        ))}
      </div>
    </PageShell>
  )
}

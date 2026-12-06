import { Link } from 'react-router-dom'
import { portfolio } from '../content/portfolio'
import { PageShell } from '../components/layout/PageShell'
import { SectionHeading } from '../components/ui/SectionHeading'

export default function PortfolioPage() {
  return (
    <PageShell
      eyebrow="Portfolio"
      title="Work we can stand behind."
      intro={portfolio.intro}
      metaDescription="Verified TechStuff projects and the types of digital, automation, infrastructure and creative work the company takes on."
      actions={
        <>
          <Link to="/contact" className="btn-primary">[ DISCUSS A PROJECT ]</Link>
          <Link to="/services" className="btn-secondary">[ EXPLORE SERVICES ]</Link>
        </>
      }
    >
      {portfolio.caseStudies.length === 0 ? (
        <section className="panel p-6 md:p-10">
          <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--cryo)]">CASE STUDIES</p>
          <h2 className="mt-4 max-w-3xl font-display text-3xl font-bold leading-[1.04] tracking-[-0.03em] text-[var(--frost)] md:text-4xl">
            {portfolio.emptyState.heading}
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[var(--muted)] md:text-base">
            {portfolio.emptyState.body}
          </p>
          <p className="mt-4 max-w-2xl border-l border-[rgba(124,232,255,0.3)] pl-4 text-xs leading-relaxed text-[var(--muted)]">
            {portfolio.emptyState.note}
          </p>
        </section>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {portfolio.caseStudies.map((project) => (
            <article key={project.slug} className="panel p-6">
              <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">{project.client}</p>
              <h2 className="mt-3 font-display text-2xl font-bold text-[var(--frost)]">{project.title}</h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">{project.summary}</p>
            </article>
          ))}
        </div>
      )}

      <section className="mt-20" aria-labelledby="work-types-heading">
        <SectionHeading
          id="work-types-heading"
          eyebrow="Project types"
          heading="The work we take on."
          intro="Our portfolio spans practical digital work across services, products and education."
        />
        <div className="mt-8 grid gap-px border border-[var(--ice-line)] bg-[var(--ice-line)] sm:grid-cols-2 lg:grid-cols-3">
          {portfolio.workTypes.map((type) => (
            <article key={type.title} className="bg-[rgba(8,10,12,0.74)] p-6">
              <h3 className="font-display text-xl font-bold text-[var(--frost)]">{type.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{type.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-16 border-t border-[var(--ice-line)] pt-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <p className="max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
            We do not publish invented clients, testimonials, certifications or performance statistics. If you would like to discuss a project, start with the problem you need to solve.
          </p>
          <Link to="/contact" className="btn-primary shrink-0">[ START A CONVERSATION ]</Link>
        </div>
      </section>
    </PageShell>
  )
}

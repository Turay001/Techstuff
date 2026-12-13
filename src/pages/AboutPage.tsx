import { Link } from 'react-router-dom'
import { about } from '../content/about'
import { company } from '../content/company'
import { team } from '../content/team'
import { PageShell } from '../components/layout/PageShell'
import { SectionHeading } from '../components/ui/SectionHeading'
import { initials } from '../lib/format'

export default function AboutPage() {
  return (
    <PageShell
      eyebrow="About"
      title="A technology company built for real problems."
      intro={company.description}
      metaTitle="About TechStuff | Sierra Leone Technology Company"
      metaDescription="TechStuff is a Sierra Leonean technology company delivering practical digital solutions, technology services and technical skills development."
      actions={
        <>
          <Link to="/services" className="btn-primary">[ EXPLORE SERVICES ]</Link>
          <Link to="/contact" className="btn-secondary">[ WORK WITH US ]</Link>
        </>
      }
    >
      <section aria-labelledby="story-heading" className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <SectionHeading id="story-heading" eyebrow={about.story.eyebrow} heading={about.story.heading} />
          <p className="mt-6 font-display text-xl font-bold leading-[1.2] text-[var(--frost)] md:text-2xl">
            {about.story.lead}
          </p>
          <div className="mt-5 space-y-4 text-sm leading-relaxed text-[var(--muted)] md:text-base">
            {about.story.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>

        <aside className="panel h-fit p-6 md:p-8 lg:col-span-5" aria-label="Organization facts">
          <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--frost)]">ORGANIZATION FACTS</p>
          <dl className="mt-5">
            {about.facts.map((fact) => (
              <div key={fact.label} className="border-t border-[var(--ice-line)] py-4">
                <dt className="font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--cryo)]">{fact.label}</dt>
                <dd className="mt-2 text-sm leading-relaxed text-[var(--frost)]">{fact.value}</dd>
              </div>
            ))}
          </dl>
          <p className="border-t border-[var(--ice-line)] pt-4 text-xs leading-relaxed text-[var(--muted)]">
            Company registration details are not published on this site.
          </p>
        </aside>
      </section>

      <section aria-label="Mission and vision" className="mt-20 grid gap-5 md:grid-cols-2">
        <article className="panel p-6 md:p-8">
          <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--cryo)]">MISSION</p>
          <h2 className="mt-4 font-display text-2xl font-bold leading-[1.08] tracking-[-0.025em] text-[var(--frost)]">
            {about.mission.heading}
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[var(--muted)] md:text-base">{about.mission.statement}</p>
        </article>
        <article className="panel p-6 md:p-8">
          <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--cryo)]">VISION</p>
          <h2 className="mt-4 font-display text-2xl font-bold leading-[1.08] tracking-[-0.025em] text-[var(--frost)]">
            {about.vision.heading}
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[var(--muted)] md:text-base">{about.vision.statement}</p>
        </article>
      </section>

      <section aria-labelledby="values-heading" className="mt-20">
        <SectionHeading id="values-heading" eyebrow="Core values" heading="How we work." />
        <div className="mt-8 grid gap-px border border-[var(--ice-line)] bg-[var(--ice-line)] sm:grid-cols-2 lg:grid-cols-3">
          {about.values.map((value, index) => (
            <article key={value.name} className="bg-[rgba(8,10,12,0.74)] p-6">
              <p className="font-mono text-[10px] tracking-[0.18em] text-[var(--cryo)]">{String(index + 1).padStart(2, '0')}</p>
              <h3 className="mt-4 font-display text-xl font-bold text-[var(--frost)]">{value.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{value.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="approach" aria-labelledby="approach-heading" className="mt-20 scroll-mt-28 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionHeading id="approach-heading" eyebrow="Our approach" heading="Practical from the first conversation." />
          <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">
            We do not start with a predetermined technology. We start by understanding the problem and agreeing what a useful outcome looks like.
          </p>
        </div>
        <ol className="lg:col-span-7">
          {about.approach.map((step) => (
            <li key={step.index} className="grid gap-4 border-t border-[var(--ice-line)] py-6 sm:grid-cols-[3rem_1fr]">
              <span className="font-mono text-[11px] tracking-[0.16em] text-[var(--cryo)]">{step.index}</span>
              <div>
                <h3 className="font-display text-xl font-bold text-[var(--frost)]">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{step.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section id="team" aria-labelledby="team-heading" className="mt-20">
        <SectionHeading
          id="team-heading"
          eyebrow="Our Team"
          heading={team.heading}
          intro={team.intro}
        />

        <div className="mt-8">
          <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--cryo)]">FOUNDING TEAM</p>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {team.founders.map((member) => (
              <article key={member.fullName} className="panel flex flex-col p-6">
                <div className="flex items-center gap-4">
                  {member.photograph ? (
                    <img src={member.photograph} alt={member.fullName} className="h-14 w-14 object-cover" loading="lazy" />
                  ) : (
                    <span className="grid h-14 w-14 place-items-center border border-[var(--ice-line)] bg-[rgba(124,232,255,0.06)] font-display text-lg font-bold text-[var(--cryo)]" aria-hidden="true">
                      {initials(member.fullName)}
                    </span>
                  )}
                  <div>
                    <h3 className="font-display text-lg font-bold text-[var(--frost)]">{member.fullName}</h3>
                    {member.position && (
                      <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">
                        {member.position}
                      </p>
                    )}
                  </div>
                </div>
                {member.biography && (
                  <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">{member.biography}</p>
                )}
              </article>
            ))}
          </div>
        </div>

        <div className="mt-10">
          <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--cryo)]">TEAM MEMBERS</p>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {team.coreMembers.map((member) => (
              <article key={member.fullName} className="panel flex flex-col p-6">
                <div className="flex items-center gap-4">
                  {member.photograph ? (
                    <img src={member.photograph} alt={member.fullName} className="h-14 w-14 object-cover" loading="lazy" />
                  ) : (
                    <span className="grid h-14 w-14 place-items-center border border-[var(--ice-line)] bg-[rgba(124,232,255,0.06)] font-display text-lg font-bold text-[var(--cryo)]" aria-hidden="true">
                      {initials(member.fullName)}
                    </span>
                  )}
                  <div>
                    <h3 className="font-display text-lg font-bold text-[var(--frost)]">{member.fullName}</h3>
                    {member.position && (
                      <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">
                        {member.position}
                      </p>
                    )}
                  </div>
                </div>
                {member.biography && (
                  <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">{member.biography}</p>
                )}
              </article>
            ))}
            <article className="panel flex flex-col justify-between p-6">
              <div>
                <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--muted)]">TEAM SIZE</p>
                <p className="mt-4 font-display text-2xl font-bold text-[var(--frost)]">{team.size} people</p>
                <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{team.sizeNote}</p>
              </div>
              <Link to="/contact" className="mt-6 font-mono text-[10px] tracking-[0.14em] text-[var(--cryo)] hover:text-[var(--frost)]">
                [ CONTACT THE TEAM ]
              </Link>
            </article>
          </div>
        </div>
      </section>

      <section className="mt-20 border-t border-[var(--ice-line)] pt-10">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--cryo)]">OUR DIVISIONS</p>
            <p className="mt-3 max-w-2xl font-display text-2xl font-bold leading-[1.1] text-[var(--frost)]">
              Services, products and education — connected by one practical purpose.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/services" className="btn-secondary">[ SERVICES ]</Link>
            <Link to="/products" className="btn-secondary">[ PRODUCTS ]</Link>
            <Link to="/academy" className="btn-secondary">[ ACADEMY ]</Link>
          </div>
        </div>
      </section>
    </PageShell>
  )
}

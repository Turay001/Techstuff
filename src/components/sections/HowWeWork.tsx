import { Reveal } from '../ui/Reveal'

const steps = [
  {
    num: '01',
    title: 'Discover',
    desc: 'We listen to your goals, constraints, and context so we’re solving the right problem.',
  },
  {
    num: '02',
    title: 'Design',
    desc: 'We shape a clear plan — scope, approach, and the practical details that make it work.',
  },
  {
    num: '03',
    title: 'Build',
    desc: 'We develop and test the solution with care, keeping you informed as it comes to life.',
  },
  {
    num: '04',
    title: 'Support',
    desc: 'We help you launch, learn, and keep improving — because good technology needs follow-through.',
  },
]

export function HowWeWork() {
  return (
    <section className="section-light px-5 py-20 sm:px-6 sm:py-24 md:px-12 md:py-28" aria-labelledby="how-heading">
      <div className="mx-auto max-w-7xl">
        <Reveal>
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="section-kicker">How we work</p>
              <h2 id="how-heading" className="section-title mt-5" style={{ color: '#1A1420' }}>
                A clear path from idea
                <span className="block accent-serif">to real impact.</span>
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="section-body" style={{ color: '#5E5566' }}>
                No mystery process. Just a practical, collaborative way to build the right thing.
              </p>
            </div>
          </div>
        </Reveal>

        <div className="steps-grid mt-12">
          {steps.map((step, i) => (
            <Reveal key={step.num} delay={i * 70}>
              <div className="step-item">
                <span className="step-num">{step.num}</span>
                <h3 className="step-title">{step.title}</h3>
                <p className="step-desc">{step.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

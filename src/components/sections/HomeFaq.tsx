import { useState } from 'react'
import { Link } from 'react-router-dom'
import { faqs } from '../../content/faq'
import { Reveal } from '../ui/Reveal'

const picks = [0, 2, 5, 7, 4, 6] // real questions, landing-page relevant order
const items = picks.map((i) => faqs[i]).filter(Boolean)

export function HomeFaq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  return (
    <section className="section-dark-deep px-5 py-20 sm:px-6 sm:py-24 md:px-12 md:py-28" aria-labelledby="faq-heading">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-4">
            <p className="section-kicker">FAQ</p>
            <h2 id="faq-heading" className="section-title mt-5">
              Questions, answered
              <span className="block accent-serif">simply.</span>
            </h2>
            <p className="section-body mt-5">
              A few things people usually ask before we start working together.
            </p>
            <div className="mt-8">
              <Link to="/faq" className="btn-pill-secondary">
                <span>See all FAQs</span>
                <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M5 12h14M13 7l5 5-5 5"/></svg>
              </Link>
            </div>
          </Reveal>

          <Reveal className="lg:col-span-8" delay={80}>
            <div className="faq-list">
              {items.map((item, i) => {
                const isOpen = openIndex === i
                const contentId = `home-faq-${i}`
                return (
                  <div className="faq-item" key={item.question}>
                    <h3>
                      <button
                        type="button"
                        className="faq-q"
                        aria-expanded={isOpen}
                        aria-controls={contentId}
                        onClick={() => setOpenIndex(isOpen ? null : i)}
                      >
                        <span>{item.question}</span>
                        <span className={`faq-icon ${isOpen ? 'open' : ''}`} aria-hidden="true">+</span>
                      </button>
                    </h3>
                    <div id={contentId} className="faq-a" hidden={!isOpen}>
                      <p>{item.answer}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

import { content } from '../../data/content'
import { Hero } from '../sections/Hero'
import { Manifesto } from '../sections/Manifesto'
import { Artifacts } from '../sections/Artifacts'
import { Capabilities } from '../sections/Capabilities'
import { Contact } from '../sections/Contact'
import { Studio } from '../sections/Studio'

export function StaticExperience({ reason }: { reason: 'webgl' | 'static' }) {
  return (
    <div className="bg-[var(--void)] text-[var(--frost)]">
      {reason === 'webgl' && (
        <div className="px-6 pt-24 font-mono text-[11px] tracking-[0.14em] text-[var(--muted)] md:px-12 lg:px-20">
          3D environment unavailable — displaying accessible static experience.
        </div>
      )}
      <Hero />
      <Manifesto />
      <Artifacts />
      <Capabilities />
      <Contact />
      <Studio />
      <footer className="px-6 py-10 font-mono text-[11px] tracking-[0.14em] text-[var(--muted)] md:px-12 lg:px-20">
        {content.brand.name} // {content.brand.tagline}
      </footer>
    </div>
  )
}

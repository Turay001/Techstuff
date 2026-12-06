import { Hero } from '../sections/Hero'
import { Manifesto } from '../sections/Manifesto'
import { Artifacts } from '../sections/Artifacts'
import { Capabilities } from '../sections/Capabilities'
import { HomeProducts } from '../sections/HomeProducts'
import { Contact } from '../sections/Contact'
import { SiteFooter } from '../layout/SiteFooter'

export function StaticExperience({ reason }: { reason: 'webgl' | 'static' }) {
  return (
    <div className="bg-[var(--void)] text-[var(--frost)]">
      {reason === 'webgl' && (
        <div className="px-6 pt-24 font-mono text-[10px] tracking-[0.14em] text-[var(--muted)] md:px-12 lg:px-20">
          3D environment unavailable — displaying the accessible static experience.
        </div>
      )}
      <Hero />
      <Manifesto />
      <Artifacts />
      <Capabilities />
      <HomeProducts />
      <Contact />
      <SiteFooter />
    </div>
  )
}

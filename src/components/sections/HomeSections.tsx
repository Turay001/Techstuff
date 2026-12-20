import { ServicesGrid } from './ServicesGrid'
import { FeatureSplit } from './FeatureSplit'
import { WhyTechstuff } from './WhyTechstuff'
import { HowWeWork } from './HowWeWork'
import { FeaturedWork } from './FeaturedWork'
import { HomeFaq } from './HomeFaq'
import { ClosingCta } from './ClosingCta'

export function HomeSections() {
  return (
    <>
      <ServicesGrid />
      <FeatureSplit />
      <WhyTechstuff />
      <HowWeWork />
      <FeaturedWork />
      <HomeFaq />
      <ClosingCta />
    </>
  )
}

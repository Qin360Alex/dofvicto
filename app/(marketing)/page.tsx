import { Hero } from '@/components/hero'
import { ValuePillars } from '@/components/value-pillars'
import { HomeFeaturedProduce } from '@/components/marketing/home-featured-produce'
import { HowItWorks } from '@/components/marketing/how-it-works'
import { SocialProof } from '@/components/marketing/social-proof'
import { WholesaleBanner } from '@/components/marketing/wholesale-banner'
import { HomeAboutTeaser } from '@/components/marketing/home-about-teaser'
import { FarmMediaSection } from '@/components/marketing/farm-media-section'
import { ProduceStrip } from '@/components/marketing/produce-strip'
import { SectionVisualBreak } from '@/components/marketing/section-visual-break'
import { FinalCta } from '@/components/marketing/final-cta'

export const dynamic = 'force-dynamic'

export default function HomePage() {
  return (
    <>
      <Hero />
      <ProduceStrip variant="accent" />
      <ValuePillars />
      <HomeFeaturedProduce />
      <FarmMediaSection />
      <HowItWorks />
      <SectionVisualBreak
        imageKey="harvest"
        headline="Every crate tells a story"
        subline="Passion fruit, berries, chillies and greens — picked at peak from farms we know by name."
        href="/produce"
        ctaLabel="See what we supply"
      />
      <SocialProof />
      <WholesaleBanner />
      <HomeAboutTeaser />
      <ProduceStrip variant="dark" title="Seasonal favourites" />
      <FinalCta />
    </>
  )
}

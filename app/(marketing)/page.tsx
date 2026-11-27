import { Hero } from '@/components/hero'
import { HomeFeaturedProduce } from '@/components/marketing/home-featured-produce'
import { HowItWorks } from '@/components/marketing/how-it-works'
import { SocialProof } from '@/components/marketing/social-proof'
import { FarmMediaSection } from '@/components/marketing/farm-media-section'
import { OperationsGallery } from '@/components/marketing/operations-gallery'
import { FinalCta } from '@/components/marketing/final-cta'

export const dynamic = 'force-dynamic'

export default function HomePage() {
  return (
    <>
      <Hero />
      <HomeFeaturedProduce />
      <FarmMediaSection />
      <HowItWorks />
      <OperationsGallery />
      <SocialProof />
      <FinalCta />
    </>
  )
}

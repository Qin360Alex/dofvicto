import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { Toaster } from '@/components/ui/sonner'
import { BrandProvider } from '@/components/brand/brand-provider'
import { BasketProvider } from '@/components/basket/basket-provider'
import { FloatingActions } from '@/components/basket/floating-actions'
import { JsonLd } from '@/components/seo/json-ld'
import { getBrandLogo, getDefaultHeroImageUrl } from '@/lib/marketing-media-store'
import { localBusinessJsonLd, organizationJsonLd } from '@/lib/seo'

export const dynamic = 'force-dynamic'

export default async function MarketingLayout({ children }: { children: React.ReactNode }) {
  const [logo, heroImage] = await Promise.all([getBrandLogo(), getDefaultHeroImageUrl()])

  return (
    <BrandProvider value={{ logoUrl: logo.url, logoCacheKey: logo.cacheKey, companyName: 'DOFVICTO' }}>
      <BasketProvider>
        <JsonLd data={[organizationJsonLd(logo.url), localBusinessJsonLd(heroImage)]} />
        <div className="flex min-h-screen flex-col">
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter logoUrl={logo.url} logoCacheKey={logo.cacheKey} />
          <FloatingActions />
          <Toaster richColors position="top-center" />
        </div>
      </BasketProvider>
    </BrandProvider>
  )
}

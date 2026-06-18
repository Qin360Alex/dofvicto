import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { WhatsAppFab } from '@/components/whatsapp-fab'
import { Toaster } from '@/components/ui/sonner'
import { BrandProvider } from '@/components/brand/brand-provider'
import { JsonLd } from '@/components/seo/json-ld'
import { getBrandLogo, getDefaultHeroImageUrl } from '@/lib/marketing-media-store'
import { localBusinessJsonLd, organizationJsonLd } from '@/lib/seo'

export const dynamic = 'force-dynamic'

export default async function MarketingLayout({ children }: { children: React.ReactNode }) {
  const [logo, heroImage] = await Promise.all([getBrandLogo(), getDefaultHeroImageUrl()])

  return (
    <BrandProvider value={{ logoUrl: logo.url, logoCacheKey: logo.cacheKey, companyName: 'DOFVICTO' }}>
      <JsonLd data={[organizationJsonLd(logo.url), localBusinessJsonLd(heroImage)]} />
      <div className="flex min-h-screen flex-col">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter logoUrl={logo.url} logoCacheKey={logo.cacheKey} />
        <WhatsAppFab />
        <Toaster richColors position="top-center" />
      </div>
    </BrandProvider>
  )
}

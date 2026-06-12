import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { WhatsAppFab } from '@/components/whatsapp-fab'
import { Toaster } from '@/components/ui/sonner'
import { BrandProvider } from '@/components/brand/brand-provider'
import { JsonLd } from '@/components/seo/json-ld'
import { getBrandLogoUrl } from '@/lib/marketing-media-store'
import { localBusinessJsonLd, organizationJsonLd } from '@/lib/seo'

export const dynamic = 'force-dynamic'

export default async function MarketingLayout({ children }: { children: React.ReactNode }) {
  const logoUrl = await getBrandLogoUrl()

  return (
    <BrandProvider value={{ logoUrl, companyName: 'DOFVICTO' }}>
      <JsonLd data={[organizationJsonLd(logoUrl), localBusinessJsonLd()]} />
      <div className="flex min-h-screen flex-col">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter logoUrl={logoUrl} />
        <WhatsAppFab />
        <Toaster richColors position="top-center" />
      </div>
    </BrandProvider>
  )
}

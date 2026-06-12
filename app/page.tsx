import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { Hero } from "@/components/hero"
import { ValuePillars } from "@/components/value-pillars"
import { ProduceCatalog } from "@/components/produce-catalog"
import { AboutSection } from "@/components/about-section"
import { QuoteSection } from "@/components/quote-section"
import { WhatsAppFab } from "@/components/whatsapp-fab"
import { Toaster } from "@/components/ui/sonner"

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main id="contact" className="flex-1">
        <Hero />
        <ValuePillars />
        <ProduceCatalog />
        <AboutSection />
        <QuoteSection />
      </main>
      <SiteFooter />
      <WhatsAppFab />
      <Toaster richColors position="top-center" />
    </div>
  )
}

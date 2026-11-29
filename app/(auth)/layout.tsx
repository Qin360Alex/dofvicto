import type { Metadata } from 'next'
import Link from 'next/link'
import { Logo } from '@/components/logo'
import { WhatsAppFab } from '@/components/whatsapp-fab'
import { getBrandLogo } from '@/lib/marketing-media-store'
import { Sprout, ArrowLeft } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Sign In — DOFVICTO',
  description: 'Sign in to the DOFVICTO staff dashboard or customer portal',
}

export const dynamic = 'force-dynamic'

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const logo = await getBrandLogo()

  return (
    <div className="flex min-h-screen">
      {/* Brand panel */}
      <aside className="relative hidden w-[45%] overflow-hidden bg-primary lg:flex lg:flex-col lg:justify-between">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-accent/20 blur-3xl" />
        <div className="absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-accent/10 blur-3xl" />

        <div className="relative z-10 p-10">
          <Logo inverted logoUrl={logo.url} logoCacheKey={logo.cacheKey} />
        </div>

        <div className="relative z-10 flex flex-1 flex-col justify-center px-10 pb-16">
          <div className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-foreground/10 text-accent backdrop-blur-sm">
            <Sprout className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="font-heading text-4xl font-semibold leading-tight tracking-tight text-primary-foreground text-balance">
            From farm to customer, one command centre
          </h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-primary-foreground/75">
            Manage inventory, sales, procurement, and deliveries for Kenya&apos;s freshest produce — all in one place.
          </p>

          <ul className="mt-10 space-y-3 text-sm text-primary-foreground/80">
            {['Real-time stock visibility', 'Role-based team access', 'Lead-to-delivery workflows'].map(
              (item) => (
                <li key={item} className="flex items-center gap-2.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                  {item}
                </li>
              ),
            )}
          </ul>
        </div>

        <div className="relative z-10 border-t border-primary-foreground/10 px-10 py-6 text-xs text-primary-foreground/50">
          &copy; {new Date().getFullYear()} DOFVICTO Limited — Internal staff portal
        </div>
      </aside>

      {/* Form panel */}
      <main className="flex flex-1 flex-col">
        <div className="flex items-center justify-between p-6 lg:p-8">
          <Link
            href="/"
            className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to website
          </Link>
          <div className="lg:hidden">
            <Logo logoUrl={logo.url} logoCacheKey={logo.cacheKey} />
          </div>
        </div>

        <div className="flex flex-1 items-center justify-center px-6 pb-12">
          <div className="w-full max-w-md">{children}</div>
        </div>
      </main>
      <WhatsAppFab />
    </div>
  )
}

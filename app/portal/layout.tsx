import Link from 'next/link'
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Receipt,
  User,
  Globe,
} from 'lucide-react'
import { requireCustomerSession } from '@/lib/rbac'
import { getBrandLogo } from '@/lib/marketing-media-store'
import { Logo } from '@/components/logo'
import { PortalSignOut } from '@/components/portal/portal-sign-out'
import { WhatsAppFab } from '@/components/whatsapp-fab'
import { cn } from '@/lib/utils'

export const dynamic = 'force-dynamic'

const navItems = [
  { href: '/portal', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/portal/catalog', label: 'Catalog', icon: Package, exact: false },
  { href: '/portal/orders', label: 'Orders', icon: ShoppingBag, exact: false },
  { href: '/portal/invoices', label: 'Invoices', icon: Receipt, exact: false },
  { href: '/portal/account', label: 'Account', icon: User, exact: false },
]

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  await requireCustomerSession()
  const logo = await getBrandLogo()

  return (
    <div className="min-h-screen bg-gradient-to-b from-secondary/30 to-background">
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/portal" className="flex items-center gap-2">
            <Logo logoUrl={logo.url} logoCacheKey={logo.cacheKey} />
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Portal navigation">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-secondary hover:text-primary',
                  'text-muted-foreground',
                )}
              >
                <item.icon className="h-4 w-4" aria-hidden="true" />
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="hidden items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary sm:inline-flex"
            >
              <Globe className="h-4 w-4" aria-hidden="true" />
              Website
            </Link>
            <PortalSignOut />
          </div>
        </div>

        <nav
          className="flex gap-1 overflow-x-auto border-t border-border px-4 py-2 md:hidden"
          aria-label="Portal mobile navigation"
        >
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-secondary hover:text-primary"
            >
              <item.icon className="h-3.5 w-3.5" aria-hidden="true" />
              {item.label}
            </Link>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</main>
      <WhatsAppFab message="Hello DOFVICTO, I'm a portal customer and need assistance with my order." />
    </div>
  )
}

'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { Role } from '@/lib/roles'
import { cn } from '@/lib/utils'

const allLinks = [
  { href: '/dashboard/books', label: 'Overview', exact: true, roles: ['super_admin', 'sales', 'procurement', 'inventory'] as Role[] },
  { href: '/dashboard/books/expenses', label: 'Expenses', roles: ['super_admin', 'procurement', 'inventory'] as Role[] },
  { href: '/dashboard/books/payments', label: 'Payments', roles: ['super_admin', 'sales', 'procurement'] as Role[] },
  { href: '/dashboard/books/ar', label: 'Receivable', roles: ['super_admin', 'sales'] as Role[] },
  { href: '/dashboard/books/ap', label: 'Payable', roles: ['super_admin', 'procurement'] as Role[] },
  { href: '/dashboard/books/reports', label: 'Reports', roles: ['super_admin', 'sales', 'procurement', 'inventory'] as Role[] },
]

export function BooksSubnav({ role }: { role: Role }) {
  const pathname = usePathname()
  const links = allLinks.filter((l) => l.roles.includes(role))

  return (
    <nav
      className="sticky top-[calc(4rem+env(safe-area-inset-top))] z-20 -mx-1 flex gap-1 overflow-x-auto overscroll-x-contain rounded-xl border border-border bg-card/95 p-1 shadow-sm backdrop-blur-sm [-webkit-overflow-scrolling:touch]"
      aria-label="Books sections"
    >
      {links.map((link) => {
        const active = link.exact ? pathname === link.href : pathname.startsWith(link.href)
        return (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              'shrink-0 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
              active
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground',
            )}
          >
            {link.label}
          </Link>
        )
      })}
    </nav>
  )
}
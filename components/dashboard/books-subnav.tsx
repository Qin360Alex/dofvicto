'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { Role } from '@/lib/roles'
import { cn } from '@/lib/utils'

const allLinks: { href: string; label: string; exact?: boolean; roles: Role[] }[] = [
  { href: '/dashboard/books', label: 'Overview', exact: true, roles: ['super_admin', 'sales', 'procurement', 'inventory'] },
  { href: '/dashboard/books/payments', label: 'Payments', roles: ['super_admin', 'sales', 'procurement'] },
  { href: '/dashboard/books/ar', label: 'Receivable', roles: ['super_admin', 'sales'] },
  { href: '/dashboard/books/ap', label: 'Payable', roles: ['super_admin', 'procurement'] },
  { href: '/dashboard/books/expenses', label: 'Expenses', roles: ['super_admin', 'procurement', 'inventory'] },
  { href: '/dashboard/books/reports', label: 'Exports', roles: ['super_admin', 'sales', 'procurement', 'inventory'] },
]

export function BooksSubnav({ role }: { role: Role }) {
  const pathname = usePathname()
  const links = allLinks.filter((l) => l.roles.includes(role))
  const activeRef = useRef<HTMLAnchorElement>(null)

  // Keep the active tab visible when the strip scrolls sideways on phones.
  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: 'nearest', inline: 'center' })
  }, [pathname])

  return (
    <nav
      data-guide="books-subnav"
      className="sticky top-[calc(4rem+env(safe-area-inset-top))] z-20 -mx-4 border-b border-border bg-background/95 px-4 py-2 backdrop-blur-md sm:-mx-6 sm:px-6 lg:mx-0 lg:rounded-xl lg:border lg:bg-card/95 lg:p-1 lg:shadow-sm"
      aria-label="Books sections"
    >
      <div className="flex gap-1 overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {links.map((link) => {
          const active = link.exact ? pathname === link.href : pathname.startsWith(link.href)
          return (
            <Link
              key={link.href}
              ref={active ? activeRef : undefined}
              href={link.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'inline-flex min-h-10 shrink-0 items-center rounded-lg px-3.5 text-sm font-medium outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 lg:min-h-9',
                active ? 'sec-tile font-semibold' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
              )}
            >
              {link.label}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}

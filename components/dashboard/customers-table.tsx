'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { MapPin, Pencil, Phone, Search, Users } from 'lucide-react'
import type { CustomerRow } from '@/lib/customer-types'
import { CUSTOMER_SEGMENT_LABELS } from '@/lib/customer-types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  DesktopTable,
  EmptyState,
  MobileList,
  MobileListItem,
  TBODY,
  TD,
  TH,
  THEAD_ROW,
  TR,
} from '@/components/dashboard/data-list'
import { telHref } from '@/components/dashboard/detail-header'
import { cn } from '@/lib/utils'

function formatDate(date: Date) {
  return new Intl.DateTimeFormat('en-KE', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(date))
}

function Segment({ label }: { label: string }) {
  return (
    <span className="inline-flex h-6 items-center rounded-full border border-border bg-muted/60 px-2.5 text-xs font-medium text-muted-foreground">
      {label}
    </span>
  )
}

export function CustomersTable({ customers }: { customers: CustomerRow[] }) {
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return customers
    return customers.filter((c) =>
      [c.name, c.businessName, c.phone, c.email, c.location].some((v) => v?.toLowerCase().includes(q)),
    )
  }, [customers, query])

  if (customers.length === 0) {
    return (
      <EmptyState
        icon={Users}
        title="No customers yet"
        description="Customers are created when leads are won, or you can add them manually."
        action={
          <Button nativeButton={false} render={<Link href="/dashboard/customers/new" />}>
            Add customer
          </Button>
        }
      />
    )
  }

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <Input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name, business, phone or area"
          aria-label="Search customers"
          className="h-10 bg-card pl-9"
        />
      </div>

      {filtered.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
          No customers match “{query}”.
        </p>
      ) : (
        <>
          <MobileList label="Customers">
            {filtered.map((c) => (
              <MobileListItem
                key={c.id}
                href={`/dashboard/customers/${c.id}`}
                title={c.name}
                subtitle={c.businessName ?? c.location ?? undefined}
                badge={<Segment label={CUSTOMER_SEGMENT_LABELS[c.segment]} />}
                meta={c.businessName && c.location ? <span>{c.location}</span> : undefined}
                extra={
                  <a
                    href={telHref(c.phone)}
                    className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-border bg-background px-3 text-sm font-medium outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <Phone className="h-4 w-4 text-leaf" aria-hidden="true" />
                    {c.phone}
                  </a>
                }
              />
            ))}
          </MobileList>

          <DesktopTable>
            <table className="w-full min-w-160 text-sm">
              <thead>
                <tr className={THEAD_ROW}>
                  <th className={TH}>Customer</th>
                  <th className={TH}>Contact</th>
                  <th className={TH}>Segment</th>
                  <th className={TH}>Added</th>
                  <th className={cn(TH, 'text-right')}>
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className={TBODY}>
                {filtered.map((c) => (
                  <tr key={c.id} className={TR}>
                    <td className={TD}>
                      <Link href={`/dashboard/customers/${c.id}`} className="font-medium text-foreground underline-offset-2 hover:text-leaf hover:underline">
                        {c.name}
                      </Link>
                      {c.businessName && <p className="text-xs text-muted-foreground">{c.businessName}</p>}
                    </td>
                    <td className={TD}>
                      <a href={telHref(c.phone)} className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground">
                        <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        {c.phone}
                      </a>
                      {c.location && (
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                          <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                          {c.location}
                        </p>
                      )}
                    </td>
                    <td className={TD}>
                      <Segment label={CUSTOMER_SEGMENT_LABELS[c.segment]} />
                    </td>
                    <td className={cn(TD, 'text-muted-foreground')}>{formatDate(c.createdAt)}</td>
                    <td className={cn(TD, 'text-right')}>
                      <Button nativeButton={false} render={<Link href={`/dashboard/customers/${c.id}/edit`} />} variant="ghost" size="sm">
                        <Pencil aria-hidden="true" />
                        Edit
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </DesktopTable>
        </>
      )}
    </div>
  )
}

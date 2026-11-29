'use client'

import Link from 'next/link'
import { Pencil, Users, Phone, MapPin } from 'lucide-react'
import type { CustomerRow } from '@/lib/customer-types'
import { CUSTOMER_SEGMENT_LABELS } from '@/lib/customer-types'
import { Badge } from '@/components/ui/badge'
import { TableScroll } from '@/components/dashboard/table-scroll'
import { Button } from '@/components/ui/button'

function formatDate(date: Date) {
  return new Intl.DateTimeFormat('en-KE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(date))
}

export function CustomersTable({ customers }: { customers: CustomerRow[] }) {
  if (customers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-16 text-center">
        <Users className="mb-3 h-10 w-10 text-muted-foreground/50" aria-hidden="true" />
        <p className="font-medium text-foreground">No customers yet</p>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          Customers are created when leads are won, or you can add them manually.
        </p>
        <Button nativeButton={false} render={<Link href="/dashboard/customers/new" />} className="mt-4">
          Add customer
        </Button>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <TableScroll>
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/40 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Contact</th>
              <th className="px-4 py-3">Segment</th>
              <th className="px-4 py-3">Added</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {customers.map((customer) => (
              <tr key={customer.id} className="transition-colors hover:bg-muted/20">
                <td className="px-4 py-3">
                  <Link
                    href={`/dashboard/customers/${customer.id}`}
                    className="font-medium text-foreground underline-offset-2 hover:text-accent hover:underline"
                  >
                    {customer.name}
                  </Link>
                  {customer.businessName && (
                    <p className="text-xs text-muted-foreground">{customer.businessName}</p>
                  )}
                </td>
                <td className="px-4 py-3">
                  <p className="flex items-center gap-1.5 text-muted-foreground">
                    <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    {customer.phone}
                  </p>
                  {customer.location && (
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                      <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                      {customer.location}
                    </p>
                  )}
                </td>
                <td className="px-4 py-3">
                  <Badge variant="secondary" className="font-normal">
                    {CUSTOMER_SEGMENT_LABELS[customer.segment]}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {formatDate(customer.createdAt)}
                </td>
                <td className="px-4 py-3 text-right">
                  <Button
                    nativeButton={false}
                    render={<Link href={`/dashboard/customers/${customer.id}/edit`} />}
                    variant="ghost"
                    size="sm"
                  >
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                    Edit
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableScroll>
    </div>
  )
}

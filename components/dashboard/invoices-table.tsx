'use client'

import Link from 'next/link'
import { Receipt } from 'lucide-react'
import type { InvoiceRow } from '@/lib/invoice-types'
import { INVOICE_STATUS_LABELS, INVOICE_STATUS_COLORS } from '@/lib/invoice-types'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { TableScroll } from '@/components/dashboard/table-scroll'

function formatKes(v: string) {
  return `KES ${parseFloat(v).toLocaleString('en-KE', { minimumFractionDigits: 2 })}`
}

export function InvoicesTable({ invoices }: { invoices: InvoiceRow[] }) {
  if (invoices.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-16 text-center">
        <Receipt className="mb-3 h-10 w-10 text-muted-foreground/50" aria-hidden="true" />
        <p className="font-medium">No invoices yet</p>
        <p className="mt-1 text-sm text-muted-foreground">Generate invoices from orders on the order detail page.</p>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <TableScroll>
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/40 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <th className="px-4 py-3">Invoice #</th>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {invoices.map((inv) => (
              <tr key={inv.id} className="hover:bg-muted/20">
                <td className="px-4 py-3 font-medium">{inv.invoiceNumber}</td>
                <td className="px-4 py-3 text-muted-foreground">
                  <span className="line-clamp-2 max-w-[14rem]" title={inv.orderNumber}>
                    {inv.orderNumber}
                  </span>
                  {inv.isConsolidated && (
                    <span className="mt-0.5 block text-[10px] font-medium uppercase tracking-wide text-accent">
                      Consolidated
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <Link
                    href={`/dashboard/customers/${inv.customerId}`}
                    className="underline-offset-2 hover:text-accent hover:underline"
                  >
                    {inv.customerName}
                  </Link>
                </td>
                <td className="px-4 py-3 tabular-nums">{formatKes(inv.total)}</td>
                <td className="px-4 py-3">
                  <Badge variant="outline" className={cn('font-normal', INVOICE_STATUS_COLORS[inv.status])}>
                    {INVOICE_STATUS_LABELS[inv.status]}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-right">
                  <Button nativeButton={false} render={<Link href={`/dashboard/invoices/${inv.id}`} />} variant="ghost" size="sm">
                    Open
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

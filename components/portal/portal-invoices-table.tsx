'use client'

import Link from 'next/link'
import { Receipt } from 'lucide-react'
import type { InvoiceRow } from '@/lib/invoice-types'
import { INVOICE_STATUS_LABELS, INVOICE_STATUS_COLORS } from '@/lib/invoice-types'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

function formatKes(v: string) {
  return `KES ${parseFloat(v).toLocaleString('en-KE', { minimumFractionDigits: 2 })}`
}

function formatDate(d: Date | null) {
  if (!d) return '—'
  return new Intl.DateTimeFormat('en-KE', { dateStyle: 'medium' }).format(d)
}

export function PortalInvoicesTable({ invoices }: { invoices: InvoiceRow[] }) {
  if (invoices.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-16 text-center">
        <Receipt className="mb-3 h-10 w-10 text-muted-foreground/50" aria-hidden="true" />
        <p className="font-medium">No invoices yet</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Invoices appear here once your orders are billed.
        </p>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/40 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <th className="px-4 py-3">Invoice #</th>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Due</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {invoices.map((inv) => (
              <tr key={inv.id} className="hover:bg-muted/20">
                <td className="px-4 py-3 font-medium">{inv.invoiceNumber}</td>
                <td className="px-4 py-3 text-muted-foreground">{inv.orderNumber}</td>
                <td className="px-4 py-3 tabular-nums">{formatKes(inv.total)}</td>
                <td className="px-4 py-3 text-muted-foreground">{formatDate(inv.dueDate)}</td>
                <td className="px-4 py-3">
                  <Badge variant="outline" className={cn('font-normal', INVOICE_STATUS_COLORS[inv.status])}>
                    {INVOICE_STATUS_LABELS[inv.status]}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-right">
                  <Button
                    nativeButton={false}
                    render={<Link href={`/portal/invoices/${inv.id}`} />}
                    variant="ghost"
                    size="sm"
                  >
                    View
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

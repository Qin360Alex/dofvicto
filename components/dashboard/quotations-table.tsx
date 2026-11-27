'use client'

import Link from 'next/link'
import { FileText } from 'lucide-react'
import type { QuotationRow } from '@/lib/quotation-types'
import { QUOTATION_STATUS_LABELS, QUOTATION_STATUS_COLORS } from '@/lib/quotation-types'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { TableScroll } from '@/components/dashboard/table-scroll'

function formatKes(v: string) {
  return `KES ${parseFloat(v).toLocaleString('en-KE', { minimumFractionDigits: 2 })}`
}

export function QuotationsTable({ quotations }: { quotations: QuotationRow[] }) {
  if (quotations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-16 text-center">
        <FileText className="mb-3 h-10 w-10 text-muted-foreground/50" aria-hidden="true" />
        <p className="font-medium">No quotations yet</p>
        <Button nativeButton={false} render={<Link href="/dashboard/quotations/new" />} className="mt-4">
          Create quotation
        </Button>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <TableScroll>
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/40 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <th className="px-4 py-3">Quote #</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {quotations.map((q) => (
              <tr key={q.id} className="hover:bg-muted/20">
                <td className="px-4 py-3 font-medium">{q.quoteNumber}</td>
                <td className="px-4 py-3">{q.customerName}</td>
                <td className="px-4 py-3 tabular-nums">{formatKes(q.total)}</td>
                <td className="px-4 py-3">
                  <Badge variant="outline" className={cn('font-normal', QUOTATION_STATUS_COLORS[q.status])}>
                    {QUOTATION_STATUS_LABELS[q.status]}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-right">
                  <Button nativeButton={false} render={<Link href={`/dashboard/quotations/${q.id}`} />} variant="ghost" size="sm">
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

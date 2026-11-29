'use client'

import Link from 'next/link'
import { FileText } from 'lucide-react'
import type { QuotationRow } from '@/lib/quotation-types'
import { QUOTATION_STATUS_LABELS, QUOTATION_STATUS_TONE } from '@/lib/quotation-types'
import { Button } from '@/components/ui/button'
import { StatusBadge } from '@/components/dashboard/status-badge'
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
import { cn } from '@/lib/utils'

function formatKes(v: string) {
  return `KES ${parseFloat(v).toLocaleString('en-KE', { minimumFractionDigits: 2 })}`
}

const fmtDate = (d: Date) => new Intl.DateTimeFormat('en-KE', { day: 'numeric', month: 'short' }).format(new Date(d))

export function QuotationsTable({ quotations }: { quotations: QuotationRow[] }) {
  if (quotations.length === 0) {
    return (
      <EmptyState
        icon={FileText}
        title="No quotations yet"
        description="Build a quote, email it to the buyer, then convert it into an order."
        action={
          <Button nativeButton={false} render={<Link href="/dashboard/quotations/new" />}>
            Create quotation
          </Button>
        }
      />
    )
  }

  return (
    <>
      <MobileList label="Quotations">
        {quotations.map((q) => (
          <MobileListItem
            key={q.id}
            href={`/dashboard/quotations/${q.id}`}
            title={q.customerName}
            subtitle={q.quoteNumber}
            value={formatKes(q.total)}
            badge={<StatusBadge tone={QUOTATION_STATUS_TONE[q.status]}>{QUOTATION_STATUS_LABELS[q.status]}</StatusBadge>}
            meta={q.validUntil ? <span>Valid to {fmtDate(q.validUntil)}</span> : undefined}
          />
        ))}
      </MobileList>

      <DesktopTable>
        <table className="w-full min-w-160 text-sm">
          <thead>
            <tr className={THEAD_ROW}>
              <th className={TH}>Quote #</th>
              <th className={TH}>Customer</th>
              <th className={TH}>Valid until</th>
              <th className={cn(TH, 'text-right')}>Total</th>
              <th className={TH}>Status</th>
              <th className={cn(TH, 'text-right')}>
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className={TBODY}>
            {quotations.map((q) => (
              <tr key={q.id} className={TR}>
                <td className={cn(TD, 'font-medium')}>
                  <Link href={`/dashboard/quotations/${q.id}`} className="hover:text-primary hover:underline">
                    {q.quoteNumber}
                  </Link>
                </td>
                <td className={TD}>{q.customerName}</td>
                <td className={cn(TD, 'text-muted-foreground')}>{q.validUntil ? fmtDate(q.validUntil) : '—'}</td>
                <td className={cn(TD, 'text-right tabular-nums')}>{formatKes(q.total)}</td>
                <td className={TD}>
                  <StatusBadge tone={QUOTATION_STATUS_TONE[q.status]}>{QUOTATION_STATUS_LABELS[q.status]}</StatusBadge>
                </td>
                <td className={cn(TD, 'text-right')}>
                  <Button nativeButton={false} render={<Link href={`/dashboard/quotations/${q.id}`} />} variant="ghost" size="sm">
                    Open
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </DesktopTable>
    </>
  )
}

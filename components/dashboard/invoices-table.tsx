'use client'

import Link from 'next/link'
import { Receipt } from 'lucide-react'
import type { InvoiceRow } from '@/lib/invoice-types'
import { ETIMS_STATUS_SHORT, ETIMS_STATUS_TONE, INVOICE_STATUS_LABELS, INVOICE_STATUS_TONE, invoiceBuyerName } from '@/lib/invoice-types'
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

function balance(inv: InvoiceRow) {
  return Math.max(0, parseFloat(inv.total) - parseFloat(inv.amountPaid ?? '0'))
}

export function InvoicesTable({ invoices }: { invoices: InvoiceRow[] }) {
  if (invoices.length === 0) {
    return (
      <EmptyState
        icon={Receipt}
        title="No invoices yet"
        description="Create one from a confirmed order above, or from the order detail page."
      />
    )
  }

  return (
    <>
      <MobileList label="Invoices">
        {invoices.map((inv) => {
          const bal = balance(inv)
          return (
            <MobileListItem
              key={inv.id}
              href={`/dashboard/invoices/${inv.id}`}
              title={invoiceBuyerName(inv)}
              subtitle={`${inv.invoiceNumber} · ${inv.isConsolidated ? 'Consolidated' : inv.orderNumber}`}
              value={formatKes(inv.total)}
              badge={
                <>
                  <StatusBadge tone={INVOICE_STATUS_TONE[inv.status]}>{INVOICE_STATUS_LABELS[inv.status]}</StatusBadge>
                  {inv.status !== 'cancelled' && (
                    <StatusBadge tone={ETIMS_STATUS_TONE[inv.etimsStatus]}>eTIMS · {ETIMS_STATUS_SHORT[inv.etimsStatus]}</StatusBadge>
                  )}
                </>
              }
              meta={
                bal > 0 && inv.status !== 'cancelled' ? (
                  <span className="tabular-nums">Balance {formatKes(String(bal))}</span>
                ) : undefined
              }
            />
          )
        })}
      </MobileList>

      <DesktopTable>
        <table className="w-full min-w-200 text-sm">
          <thead>
            <tr className={THEAD_ROW}>
              <th className={TH}>Invoice #</th>
              <th className={TH}>Order</th>
              <th className={TH}>Customer</th>
              <th className={cn(TH, 'text-right')}>Total</th>
              <th className={cn(TH, 'text-right')}>Balance</th>
              <th className={TH}>Status</th>
              <th className={TH}>eTIMS</th>
              <th className={cn(TH, 'text-right')}>
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className={TBODY}>
            {invoices.map((inv) => {
              const bal = balance(inv)
              return (
                <tr key={inv.id} className={TR}>
                  <td className={cn(TD, 'font-medium')}>
                    <Link href={`/dashboard/invoices/${inv.id}`} className="hover:text-primary hover:underline">
                      {inv.invoiceNumber}
                    </Link>
                  </td>
                  <td className={cn(TD, 'text-muted-foreground')}>
                    <span className="line-clamp-2 max-w-56" title={inv.orderNumber}>
                      {inv.orderNumber}
                    </span>
                    {inv.isConsolidated && (
                      <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-wide text-leaf">
                        Consolidated
                      </span>
                    )}
                  </td>
                  <td className={TD}>
                    <Link href={`/dashboard/customers/${inv.customerId}`} className="underline-offset-2 hover:text-leaf hover:underline">
                      {invoiceBuyerName(inv)}
                    </Link>
                  </td>
                  <td className={cn(TD, 'text-right tabular-nums')}>{formatKes(inv.total)}</td>
                  <td className={cn(TD, 'text-right tabular-nums', bal > 0 ? 'font-medium' : 'text-muted-foreground')}>
                    {inv.status === 'cancelled' ? '—' : formatKes(String(bal))}
                  </td>
                  <td className={TD}>
                    <StatusBadge tone={INVOICE_STATUS_TONE[inv.status]}>{INVOICE_STATUS_LABELS[inv.status]}</StatusBadge>
                  </td>
                  <td className={TD}>
                    {inv.status === 'cancelled' ? (
                      <span className="text-muted-foreground">—</span>
                    ) : (
                      <StatusBadge tone={ETIMS_STATUS_TONE[inv.etimsStatus]}>{ETIMS_STATUS_SHORT[inv.etimsStatus]}</StatusBadge>
                    )}
                  </td>
                  <td className={cn(TD, 'text-right')}>
                    <Button nativeButton={false} render={<Link href={`/dashboard/invoices/${inv.id}`} />} variant="ghost" size="sm">
                      Open
                    </Button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </DesktopTable>
    </>
  )
}

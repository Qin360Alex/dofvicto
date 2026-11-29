'use client'

import Link from 'next/link'
import { useTransition } from 'react'
import { ClipboardList } from 'lucide-react'
import { toast } from 'sonner'
import { updatePOStatus } from '@/app/actions/purchase-orders'
import type { PurchaseOrderRow, POStatus } from '@/lib/purchase-order-types'
import { PO_STATUSES, PO_STATUS_LABELS, PO_STATUS_TONE } from '@/lib/purchase-order-types'
import { Button } from '@/components/ui/button'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { SELECT_CLASS } from '@/components/dashboard/form-styles'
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

const CONFIRM: Partial<Record<POStatus, string>> = {
  received: 'Mark as received? This adds every line to stock and cannot be undone.',
  cancelled: 'Cancel this purchase order?',
}

export function PurchaseOrdersTable({ orders }: { orders: PurchaseOrderRow[] }) {
  const [pending, startTransition] = useTransition()

  function handleStatus(po: PurchaseOrderRow, status: POStatus, el: HTMLSelectElement) {
    const prompt = CONFIRM[status]
    if (prompt && !window.confirm(`${po.poNumber}: ${prompt}`)) {
      el.value = po.status
      return
    }
    startTransition(async () => {
      const result = await updatePOStatus(po.id, status)
      if (result.success) toast.success(result.message)
      else {
        toast.error(result.message)
        el.value = po.status
      }
    })
  }

  if (orders.length === 0) {
    return (
      <EmptyState
        icon={ClipboardList}
        title="No purchase orders yet"
        description="Raise a PO to a farmer, approve it, then receive it to add stock."
        action={
          <Button nativeButton={false} render={<Link href="/dashboard/procurement/new" />}>
            Create PO
          </Button>
        }
      />
    )
  }

  function statusSelect(po: PurchaseOrderRow, className?: string) {
    return (
      <select
        defaultValue={po.status}
        key={po.status}
        onChange={(e) => handleStatus(po, e.target.value as POStatus, e.currentTarget)}
        disabled={pending || po.status === 'received' || po.status === 'cancelled'}
        aria-label={`Change status of ${po.poNumber}`}
        className={cn(SELECT_CLASS, 'h-8 w-auto text-xs', className)}
      >
        {PO_STATUSES.map((s) => (
          <option key={s} value={s}>
            {PO_STATUS_LABELS[s]}
          </option>
        ))}
      </select>
    )
  }

  const closed = (po: PurchaseOrderRow) => po.status === 'received' || po.status === 'cancelled'

  return (
    <>
      <MobileList label="Purchase orders" className={cn(pending && 'opacity-70')}>
        {orders.map((po) => (
          <MobileListItem
            key={po.id}
            href={`/dashboard/procurement/${po.id}`}
            title={po.supplierName}
            subtitle={po.poNumber}
            value={formatKes(po.total)}
            badge={<StatusBadge tone={PO_STATUS_TONE[po.status]}>{PO_STATUS_LABELS[po.status]}</StatusBadge>}
            extra={closed(po) ? undefined : statusSelect(po, 'w-full text-sm')}
          />
        ))}
      </MobileList>

      <DesktopTable pending={pending}>
        <table className="w-full min-w-160 text-sm">
          <thead>
            <tr className={THEAD_ROW}>
              <th className={TH}>PO #</th>
              <th className={TH}>Supplier</th>
              <th className={cn(TH, 'text-right')}>Total</th>
              <th className={TH}>Status</th>
              <th className={TH}>Update</th>
              <th className={cn(TH, 'text-right')}>
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className={TBODY}>
            {orders.map((po) => (
              <tr key={po.id} className={TR}>
                <td className={cn(TD, 'font-medium')}>
                  <Link href={`/dashboard/procurement/${po.id}`} className="hover:text-primary hover:underline">
                    {po.poNumber}
                  </Link>
                </td>
                <td className={TD}>{po.supplierName}</td>
                <td className={cn(TD, 'text-right tabular-nums')}>{formatKes(po.total)}</td>
                <td className={TD}>
                  <StatusBadge tone={PO_STATUS_TONE[po.status]}>{PO_STATUS_LABELS[po.status]}</StatusBadge>
                </td>
                <td className={TD}>{closed(po) ? <span className="text-xs text-muted-foreground">—</span> : statusSelect(po)}</td>
                <td className={cn(TD, 'text-right')}>
                  <Button nativeButton={false} render={<Link href={`/dashboard/procurement/${po.id}`} />} variant="ghost" size="sm">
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

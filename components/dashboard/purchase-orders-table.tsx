'use client'

import Link from 'next/link'
import { useTransition } from 'react'
import { ClipboardList } from 'lucide-react'
import { toast } from 'sonner'
import { updatePOStatus } from '@/app/actions/purchase-orders'
import type { PurchaseOrderRow, POStatus } from '@/lib/purchase-order-types'
import { PO_STATUSES, PO_STATUS_LABELS, PO_STATUS_COLORS } from '@/lib/purchase-order-types'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { TableScroll } from '@/components/dashboard/table-scroll'

function formatKes(v: string) {
  return `KES ${parseFloat(v).toLocaleString('en-KE', { minimumFractionDigits: 2 })}`
}

export function PurchaseOrdersTable({ orders }: { orders: PurchaseOrderRow[] }) {
  const [pending, startTransition] = useTransition()

  function handleStatus(poId: number, status: POStatus) {
    startTransition(async () => {
      const result = await updatePOStatus(poId, status)
      if (result.success) toast.success(result.message)
      else toast.error(result.message)
    })
  }

  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-16 text-center">
        <ClipboardList className="mb-3 h-10 w-10 text-muted-foreground/50" />
        <p className="font-medium">No purchase orders yet</p>
        <Button nativeButton={false} render={<Link href="/dashboard/procurement/new" />} className="mt-4">
          Create PO
        </Button>
      </div>
    )
  }

  return (
    <div className={cn('overflow-hidden rounded-2xl border border-border bg-card shadow-sm', pending && 'opacity-70')}>
      <TableScroll>
        <table className="w-full min-w-[800px] text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/40 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <th className="px-4 py-3">PO #</th>
              <th className="px-4 py-3">Supplier</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Update</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {orders.map((po) => (
              <tr key={po.id} className="hover:bg-muted/20">
                <td className="px-4 py-3 font-medium">{po.poNumber}</td>
                <td className="px-4 py-3">{po.supplierName}</td>
                <td className="px-4 py-3 tabular-nums">{formatKes(po.total)}</td>
                <td className="px-4 py-3">
                  <Badge variant="outline" className={cn('font-normal', PO_STATUS_COLORS[po.status])}>
                    {PO_STATUS_LABELS[po.status]}
                  </Badge>
                </td>
                <td className="px-4 py-3">
                  <select
                    value={po.status}
                    onChange={(e) => handleStatus(po.id, e.target.value as POStatus)}
                    disabled={pending || po.status === 'received'}
                    className="h-8 rounded-lg border border-input bg-background px-2 text-xs"
                  >
                    {PO_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {PO_STATUS_LABELS[s]}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3 text-right">
                  <Button nativeButton={false} render={<Link href={`/dashboard/procurement/${po.id}`} />} variant="ghost" size="sm">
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

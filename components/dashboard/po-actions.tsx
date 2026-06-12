'use client'

import { useTransition } from 'react'
import { Loader2, PackageCheck } from 'lucide-react'
import { toast } from 'sonner'
import { receivePurchaseOrder, updatePOStatus } from '@/app/actions/purchase-orders'
import type { POStatus } from '@/lib/purchase-order-types'
import { PO_STATUS_LABELS } from '@/lib/purchase-order-types'
import { Button } from '@/components/ui/button'

export function POActions({ poId, status }: { poId: number; status: POStatus }) {
  const [pending, startTransition] = useTransition()

  function handleReceive() {
    startTransition(async () => {
      const result = await receivePurchaseOrder(poId)
      if (result.success) toast.success(result.message)
      else toast.error(result.message)
    })
  }

  function handleApprove() {
    startTransition(async () => {
      const result = await updatePOStatus(poId, 'approved')
      if (result.success) toast.success(result.message)
      else toast.error(result.message)
    })
  }

  return (
    <div className="flex flex-wrap gap-2">
      {status === 'draft' && (
        <Button size="sm" variant="outline" onClick={handleApprove} disabled={pending}>
          Approve PO
        </Button>
      )}
      {status !== 'received' && status !== 'cancelled' && (
        <Button size="sm" onClick={handleReceive} disabled={pending}>
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <PackageCheck className="h-4 w-4" />}
          Receive stock
        </Button>
      )}
      {status === 'received' && (
        <p className="text-sm text-muted-foreground">Received — {PO_STATUS_LABELS.received}</p>
      )}
    </div>
  )
}

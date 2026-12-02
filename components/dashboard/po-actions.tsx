'use client'

import { useState, useTransition } from 'react'
import { CheckCircle2, Loader2, PackageCheck, X } from 'lucide-react'
import { toast } from 'sonner'
import { receivePurchaseOrder, updatePOStatus } from '@/app/actions/purchase-orders'
import type { POStatus } from '@/lib/purchase-order-types'
import { Button } from '@/components/ui/button'

export function POActions({ poId, status }: { poId: number; status: POStatus }) {
  const [pending, startTransition] = useTransition()
  const [busy, setBusy] = useState<'approve' | 'receive' | null>(null)
  const [confirmReceive, setConfirmReceive] = useState(false)

  function run(kind: 'approve' | 'receive', fn: () => Promise<{ success: boolean; message: string }>) {
    setBusy(kind)
    startTransition(async () => {
      const result = await fn()
      if (result.success) toast.success(result.message)
      else toast.error(result.message)
      setBusy(null)
      setConfirmReceive(false)
    })
  }

  if (status === 'received') {
    return (
      <p className="inline-flex items-center gap-1.5 text-sm text-emerald-800">
        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
        Received — stock updated
      </p>
    )
  }
  if (status === 'cancelled') return null

  if (confirmReceive) {
    return (
      <div className="w-full space-y-2 rounded-xl border border-amber-200 bg-amber-50/60 p-3 sm:w-72">
        <p className="text-sm text-amber-950">Add every line to stock now? This can’t be undone.</p>
        <div className="flex gap-2">
          <Button onClick={() => run('receive', () => receivePurchaseOrder(poId))} disabled={pending} className="flex-1">
            {busy === 'receive' ? <Loader2 className="animate-spin" /> : <PackageCheck />}
            Yes, receive
          </Button>
          <Button variant="outline" onClick={() => setConfirmReceive(false)} disabled={pending} aria-label="Cancel receiving">
            <X />
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div data-guide="po-actions" className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto">
      {status === 'draft' && (
        <Button variant="outline" onClick={() => run('approve', () => updatePOStatus(poId, 'approved'))} disabled={pending}>
          {busy === 'approve' && <Loader2 className="animate-spin" />}
          Approve PO
        </Button>
      )}
      <Button onClick={() => setConfirmReceive(true)} disabled={pending} className={status === 'draft' ? '' : 'col-span-2'}>
        <PackageCheck />
        Receive stock
      </Button>
    </div>
  )
}

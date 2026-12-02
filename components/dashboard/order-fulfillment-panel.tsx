'use client'

import { useTransition } from 'react'
import { AlertTriangle, CheckCircle2, Loader2, PackageCheck } from 'lucide-react'
import { toast } from 'sonner'
import { confirmOrderStockDeduction } from '@/app/actions/order-stock'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function OrderFulfillmentPanel({
  orderId,
  orderStatus,
  awaitingStockConfirm,
  stockDeductedAt,
  canConfirmStock,
}: {
  orderId: number
  orderStatus: string
  awaitingStockConfirm: boolean
  stockDeductedAt: Date | null
  canConfirmStock: boolean
}) {
  const [pending, startTransition] = useTransition()

  const showStock =
    awaitingStockConfirm || stockDeductedAt != null || ['delivered', 'completed'].includes(orderStatus)

  if (!showStock) return null

  function confirmStock() {
    startTransition(async () => {
      const result = await confirmOrderStockDeduction(orderId)
      if (result.success) toast.success(result.message)
      else toast.error(result.message)
    })
  }

  const done = Boolean(stockDeductedAt) || orderStatus === 'completed'
  const needsConfirm = awaitingStockConfirm && !done

  return (
    <div
      data-guide="order-fulfilment"
      className={cn(
        'rounded-2xl border p-4 shadow-sm sm:p-5',
        needsConfirm
          ? 'border-amber-300/70 bg-amber-50/50'
          : done
            ? 'border-emerald-200 bg-emerald-50/40'
            : 'border-border bg-card',
      )}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex gap-3">
          <div
            className={cn(
              'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
              needsConfirm ? 'bg-amber-500/15 text-amber-700' : 'bg-emerald-50 text-emerald-700',
            )}
          >
            {needsConfirm ? (
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            ) : (
              <PackageCheck className="h-5 w-5" aria-hidden="true" />
            )}
          </div>
          <div>
            <p className="text-sm font-semibold">Stock & completion</p>
            {needsConfirm ? (
              <>
                <p className="mt-1 text-sm text-muted-foreground">
                  Delivery is marked received. Confirm stock deduction so inventory reflects the sale and the order can
                  complete.
                </p>
                <p className="mt-2 text-xs text-muted-foreground">
                  Payment on delivery only — collect cash or M-Pesa before closing the run.
                </p>
              </>
            ) : done ? (
              <p className="mt-1 flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
                <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                Stock deducted
                {stockDeductedAt && (
                  <span>
                    ·{' '}
                    {new Date(stockDeductedAt).toLocaleString('en-KE', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </span>
                )}
              </p>
            ) : (
              <p className="mt-1 text-sm text-muted-foreground">
                When delivery is complete, you will be prompted to confirm stock here.
              </p>
            )}
          </div>
        </div>

        {needsConfirm && canConfirmStock && (
          <Button type="button" className="w-full shrink-0 sm:w-auto" disabled={pending} onClick={confirmStock}>
            {pending ? <Loader2 className="animate-spin" /> : <PackageCheck />}
            Confirm stock deduction
          </Button>
        )}
      </div>
    </div>
  )
}
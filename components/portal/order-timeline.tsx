import type { OrderStatus } from '@/lib/order-types'
import { ORDER_STATUS_LABELS } from '@/lib/order-types'
import { cn } from '@/lib/utils'
import { Check, Circle, X } from 'lucide-react'

const TIMELINE_STEPS: OrderStatus[] = ['confirmed', 'packed', 'dispatched', 'delivered', 'completed']

const STEP_DESCRIPTIONS: Partial<Record<OrderStatus, string>> = {
  confirmed: 'Order accepted and scheduled for harvest',
  packed: 'Graded, packed and ready for dispatch',
  dispatched: 'On the way to your delivery point',
  delivered: 'Received at your location',
  completed: 'Order closed — thank you for your business',
}

function stepIndex(status: OrderStatus): number {
  if (status === 'draft') return -1
  if (status === 'cancelled') return -2
  return TIMELINE_STEPS.indexOf(status)
}

export function OrderTimeline({ status }: { status: OrderStatus }) {
  if (status === 'draft') {
    return (
      <div className="rounded-2xl border border-border bg-muted/20 px-4 py-3 text-sm text-muted-foreground">
        <p className="font-medium text-foreground">Awaiting confirmation</p>
        <p className="mt-1">Our team will confirm this order shortly. You will receive an email when it is accepted.</p>
      </div>
    )
  }

  if (status === 'cancelled') {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
        <X className="h-5 w-5 shrink-0" aria-hidden="true" />
        <div>
          <p className="font-medium">Order cancelled</p>
          <p className="text-destructive/80">Contact sales if you have questions about this order.</p>
        </div>
      </div>
    )
  }

  const current = stepIndex(status)

  return (
    <ol className="space-y-0">
      {TIMELINE_STEPS.map((step, index) => {
        const isComplete = current > index
        const isCurrent = current === index
        const isUpcoming = current < index

        return (
          <li key={step} className="relative flex gap-4 pb-8 last:pb-0">
            {index < TIMELINE_STEPS.length - 1 && (
              <span
                className={cn(
                  'absolute left-[15px] top-8 h-[calc(100%-8px)] w-0.5',
                  isComplete ? 'bg-accent' : 'bg-border',
                )}
                aria-hidden="true"
              />
            )}
            <span
              className={cn(
                'relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2',
                isComplete && 'border-accent bg-accent text-accent-foreground',
                isCurrent && 'border-primary bg-primary text-primary-foreground',
                isUpcoming && 'border-border bg-background text-muted-foreground',
              )}
            >
              {isComplete ? (
                <Check className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Circle className={cn('h-3 w-3', isCurrent && 'fill-current')} aria-hidden="true" />
              )}
            </span>
            <div className="pt-0.5">
              <p
                className={cn(
                  'font-heading text-sm font-semibold',
                  isUpcoming ? 'text-muted-foreground' : 'text-foreground',
                )}
              >
                {ORDER_STATUS_LABELS[step]}
                {isCurrent && (
                  <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-primary">
                    Current
                  </span>
                )}
              </p>
              {STEP_DESCRIPTIONS[step] && (
                <p className="mt-0.5 text-xs text-muted-foreground">{STEP_DESCRIPTIONS[step]}</p>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

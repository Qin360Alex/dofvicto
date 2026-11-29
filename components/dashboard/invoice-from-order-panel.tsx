'use client'

import Link from 'next/link'
import { useTransition } from 'react'
import { ArrowRight, Loader2, ShoppingCart } from 'lucide-react'
import { toast } from 'sonner'
import { createInvoiceFromOrder } from '@/app/actions/invoices'
import type { OrderRow } from '@/lib/order-types'
import { Button } from '@/components/ui/button'

function formatKes(v: string) {
  return `KES ${parseFloat(v).toLocaleString('en-KE', { minimumFractionDigits: 2 })}`
}

export function InvoiceFromOrderPanel({ orders }: { orders: OrderRow[] }) {
  const [pending, startTransition] = useTransition()

  if (orders.length === 0) return null

  function invoice(orderId: number) {
    startTransition(async () => {
      const result = await createInvoiceFromOrder(orderId)
      if (result.success) toast.success(result.message)
      else toast.error(result.message)
    })
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-accent/25 bg-gradient-to-br from-accent/5 to-card shadow-sm">
      <div className="border-b border-border/60 px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <ShoppingCart className="h-4 w-4 text-accent" aria-hidden="true" />
          Step 1 — Pick an order to invoice
        </div>
        <p className="mt-1 text-xs text-muted-foreground">
          Trace forward: order → invoice → books payment. Or open an order to see the full trail before billing.
        </p>
      </div>
      <ul className="divide-y divide-border">
        {orders.map((o) => (
          <li key={o.id} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div className="min-w-0">
              <p className="font-medium">{o.orderNumber}</p>
              <p className="text-xs text-muted-foreground">
                {o.customerName} · {formatKes(o.total)}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button nativeButton={false} render={<Link href={`/dashboard/orders/${o.id}`} />} size="sm" variant="ghost">
                Trail
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
              <Button type="button" size="sm" disabled={pending} onClick={() => invoice(o.id)}>
                {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                Create invoice
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
'use client'

import Link from 'next/link'
import { useState, useTransition } from 'react'
import { ChevronDown, Loader2, Receipt } from 'lucide-react'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import { createInvoiceFromOrder } from '@/app/actions/invoices'
import type { OrderRow } from '@/lib/order-types'
import { Button } from '@/components/ui/button'

function formatKes(v: string) {
  return `KES ${parseFloat(v).toLocaleString('en-KE', { minimumFractionDigits: 2 })}`
}

const PREVIEW = 3

export function InvoiceFromOrderPanel({ orders }: { orders: OrderRow[] }) {
  const [pending, startTransition] = useTransition()
  const [busyId, setBusyId] = useState<number | null>(null)
  const router = useRouter()
  const [expanded, setExpanded] = useState(false)

  if (orders.length === 0) return null

  function invoice(orderId: number) {
    setBusyId(orderId)
    startTransition(async () => {
      const result = await createInvoiceFromOrder(orderId)
      if (result.success) {
        const id = result.invoiceId
        toast.success(result.message, id ? { action: { label: 'Open', onClick: () => router.push(`/dashboard/invoices/${id}`) } } : undefined)
      } else toast.error(result.message)
      setBusyId(null)
    })
  }

  const visible = expanded ? orders : orders.slice(0, PREVIEW)

  return (
    <section data-guide="invoice-from-order" className="sec-border overflow-hidden rounded-2xl border bg-card shadow-sm" aria-labelledby="ready-to-invoice">
      <div className="flex items-start gap-3 border-b border-border/60 px-4 py-3 sm:px-5">
        <span className="sec-tile flex h-9 w-9 shrink-0 items-center justify-center rounded-xl">
          <Receipt className="h-4 w-4" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p id="ready-to-invoice" className="text-sm font-semibold">
            Ready to invoice · {orders.length}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">Confirmed orders without an invoice yet.</p>
        </div>
      </div>
      <ul className="divide-y divide-border">
        {visible.map((o) => (
          <li key={o.id} className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5">
            <div className="min-w-0">
              <Link href={`/dashboard/orders/${o.id}`} className="font-medium hover:underline">
                {o.orderNumber}
              </Link>
              <p className="truncate text-xs text-muted-foreground">
                {o.customerName} · <span className="tabular-nums">{formatKes(o.total)}</span>
              </p>
            </div>
            <Button type="button" size="sm" disabled={pending} onClick={() => invoice(o.id)} className="shrink-0">
              {busyId === o.id ? <Loader2 className="animate-spin" /> : null}
              Invoice
            </Button>
          </li>
        ))}
      </ul>
      {orders.length > PREVIEW && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="flex min-h-11 w-full items-center justify-center gap-1.5 border-t border-border text-sm font-medium text-muted-foreground outline-none hover:bg-muted/30 hover:text-foreground focus-visible:bg-muted/40"
        >
          {expanded ? 'Show fewer' : `Show all ${orders.length}`}
          <ChevronDown className={`h-4 w-4 transition-transform ${expanded ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
      )}
    </section>
  )
}

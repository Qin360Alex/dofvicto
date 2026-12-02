'use client'

import { useEffect, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { FileStack, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { createConsolidatedInvoice, loadConsolidationOrders } from '@/app/actions/invoices'
import type { CustomerRow } from '@/lib/customer-types'
import type { OrderRow } from '@/lib/order-types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import { SELECT_CLASS } from '@/components/dashboard/form-styles'
import { FormActions } from '@/components/dashboard/form-actions'

function formatKes(v: string) {
  return `KES ${parseFloat(v).toLocaleString('en-KE', { minimumFractionDigits: 2 })}`
}

export function ConsolidateInvoiceForm({ customers }: { customers: CustomerRow[] }) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [loadingOrders, setLoadingOrders] = useState(false)
  const [customerId, setCustomerId] = useState('')
  const [lpoReference, setLpoReference] = useState('')
  const [orders, setOrders] = useState<OrderRow[]>([])
  const [selected, setSelected] = useState<Set<number>>(new Set())

  useEffect(() => {
    if (!customerId) {
      setOrders([])
      setSelected(new Set())
      return
    }
    let cancelled = false
    setLoadingOrders(true)
    loadConsolidationOrders(Number(customerId))
      .then((rows) => {
        if (!cancelled) {
          setOrders(rows)
          setSelected(new Set())
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingOrders(false)
      })
    return () => {
      cancelled = true
    }
  }, [customerId])

  function toggle(id: number) {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const selectedTotal = orders
    .filter((o) => selected.has(o.id))
    .reduce((sum, o) => sum + parseFloat(o.total), 0)

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const ids = [...selected]
    startTransition(async () => {
      const result = await createConsolidatedInvoice(ids, lpoReference || null)
      if (result.success) {
        toast.success(result.message)
        router.push(result.invoiceId ? `/dashboard/invoices/${result.invoiceId}` : '/dashboard/invoices')
        router.refresh()
      } else {
        toast.error(result.message)
      }
    })
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="customerId">Customer</Label>
          <select
            id="customerId"
            className={SELECT_CLASS}
            value={customerId}
            onChange={(e) => setCustomerId(e.target.value)}
            required
          >
            <option value="">Select customer…</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="lpoReference">LPO / buyer reference (optional)</Label>
          <Input
            id="lpoReference"
            value={lpoReference}
            onChange={(e) => setLpoReference(e.target.value)}
            placeholder="e.g. LPO-2026-014"
          />
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
        <p className="mb-3 text-sm font-semibold">Orders to combine</p>
        {!customerId ? (
          <p className="text-sm text-muted-foreground">Choose a customer to see uninvoiced orders.</p>
        ) : loadingOrders ? (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading orders…
          </p>
        ) : orders.length === 0 ? (
          <p className="text-sm text-muted-foreground">No eligible orders — each needs to be confirmed and not yet invoiced.</p>
        ) : (
          <ul className="divide-y divide-border">
            {orders.map((o) => {
              const checked = selected.has(o.id)
              return (
                <li key={o.id}>
                  <label
                    className={cn(
                      'flex cursor-pointer items-center gap-3 py-3 text-sm transition-colors hover:bg-muted/30',
                      checked && 'bg-muted/20',
                    )}
                  >
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-border"
                      checked={checked}
                      onChange={() => toggle(o.id)}
                    />
                    <span className="min-w-0 flex-1 font-medium">{o.orderNumber}</span>
                    <span className="tabular-nums text-muted-foreground">{formatKes(o.total)}</span>
                  </label>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      {selected.size >= 2 && (
        <p className="text-sm text-muted-foreground">
          Combined total: <span className="font-semibold text-foreground">{formatKes(String(selectedTotal))}</span> ·{' '}
          {selected.size} orders · pay on delivery
        </p>
      )}

      <FormActions>
        <Button type="submit" disabled={pending || selected.size < 2}>
          {pending ? <Loader2 className="animate-spin" /> : <FileStack />}
          Create consolidated invoice
        </Button>
      </FormActions>
    </form>
  )
}
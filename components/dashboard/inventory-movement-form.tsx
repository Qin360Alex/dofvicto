'use client'

import { useActionState, useEffect, useRef } from 'react'
import { Loader2, ArrowDownToLine, ArrowUpFromLine } from 'lucide-react'
import { toast } from 'sonner'
import { submitMovement, type InventoryActionState } from '@/app/actions/inventory'
import { MOVEMENT_TYPES, MOVEMENT_LABELS, OUTBOUND_TYPES } from '@/lib/inventory-types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

type ProductOption = { id: number; name: string; slug: string; stockQty?: string; unit?: string }

const initialState: InventoryActionState = { success: false, message: '' }

export function InventoryMovementForm({ products }: { products: ProductOption[] }) {
  const [state, action, pending] = useActionState(submitMovement, initialState)
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (!state.message) return
    if (state.success) {
      toast.success(state.message)
      formRef.current?.reset()
    } else {
      toast.error(state.message)
    }
  }, [state])

  return (
    <Card className="border-primary/10">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/8 text-primary">
            <ArrowDownToLine className="h-4 w-4" aria-hidden="true" />
          </span>
          Record stock movement
        </CardTitle>
        <CardDescription>
          Every change is logged. Stock levels update automatically from the ledger.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form ref={formRef} action={action} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="productId">Product *</Label>
            <select
              id="productId"
              name="productId"
              required
              className="flex h-9 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              disabled={pending}
              defaultValue=""
            >
              <option value="" disabled>
                Select product
              </option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                  {p.stockQty != null ? ` — ${Number(p.stockQty).toLocaleString()} ${p.unit ?? 'kg'} on hand` : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="type">Movement type *</Label>
              <select
                id="type"
                name="type"
                required
                className="flex h-9 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                disabled={pending}
                defaultValue="purchase"
              >
                {MOVEMENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {MOVEMENT_LABELS[t]}
                    {OUTBOUND_TYPES.includes(t) ? ' (−)' : ' (+)'}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="quantity">Quantity *</Label>
              <Input
                id="quantity"
                name="quantity"
                type="number"
                min="0.01"
                step="0.01"
                required
                placeholder="e.g. 50"
                disabled={pending}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="expiryDate">Expiry date (optional)</Label>
            <Input id="expiryDate" name="expiryDate" type="date" disabled={pending} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="note">Note</Label>
            <Textarea
              id="note"
              name="note"
              rows={2}
              placeholder="Batch reference, supplier, reason for adjustment…"
              disabled={pending}
            />
          </div>

          <Button type="submit" className="w-full sm:w-auto" disabled={pending}>
            {pending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Recording…
              </>
            ) : (
              <>
                <ArrowUpFromLine className="h-4 w-4" aria-hidden="true" />
                Record movement
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

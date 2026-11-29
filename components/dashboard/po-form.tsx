'use client'

import { useActionState, useEffect } from 'react'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { createPurchaseOrder, type POActionState } from '@/app/actions/purchase-orders'
import { LineItemsEditor, type ProductOption } from '@/components/dashboard/line-items-editor'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { SELECT_CLASS } from '@/components/dashboard/form-styles'
import { FormActions } from '@/components/dashboard/form-actions'

type SupplierOption = { id: number; name: string }

const initial: POActionState = { success: false, message: '' }

export function POForm({
  suppliers,
  products,
}: {
  suppliers: SupplierOption[]
  products: ProductOption[]
}) {
  const [state, formAction, pending] = useActionState(createPurchaseOrder, initial)

  useEffect(() => {
    if (state.message && !state.success) toast.error(state.message)
  }, [state])

  return (
    <Card>
      <CardHeader>
        <CardTitle>New purchase order</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="supplierId">Supplier *</Label>
              <select
                id="supplierId"
                name="supplierId"
                required
                disabled={pending}
                className={SELECT_CLASS}
              >
                <option value="">Select supplier…</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="expectedDate">Expected delivery</Label>
              <Input id="expectedDate" name="expectedDate" type="date" disabled={pending} />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea id="notes" name="notes" rows={2} disabled={pending} />
            </div>
          </div>
          <LineItemsEditor
            products={products}
            priceLabel="Unit cost (KES)"
            priceKey="unitCost"
          />
          <FormActions>
            <Button type="submit" disabled={pending}>
              {pending ? <Loader2 className="animate-spin" /> : null}
              Create purchase order
            </Button>
          </FormActions>
        </form>
      </CardContent>
    </Card>
  )
}

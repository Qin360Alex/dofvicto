'use client'

import { useActionState, useEffect } from 'react'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import type { QuotationActionState } from '@/app/actions/quotations'
import type { OrderActionState } from '@/app/actions/orders'
import { LineItemsEditor, type ProductOption } from '@/components/dashboard/line-items-editor'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

type CustomerOption = { id: number; name: string; segment: string }

type Props = {
  mode: 'quotation' | 'order'
  customers: CustomerOption[]
  products: ProductOption[]
  action: (
    prev: QuotationActionState | OrderActionState,
    formData: FormData,
  ) => Promise<QuotationActionState | OrderActionState>
}

const initial = { success: false, message: '' }

export function SalesDocumentForm({ mode, customers, products, action }: Props) {
  const [state, formAction, pending] = useActionState(action, initial)

  useEffect(() => {
    if (state.message && !state.success) toast.error(state.message)
  }, [state])

  const title = mode === 'quotation' ? 'New quotation' : 'New order'

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="customerId">Customer *</Label>
              <select
                id="customerId"
                name="customerId"
                required
                disabled={pending}
                className="flex h-9 w-full rounded-lg border border-input bg-transparent px-3 text-sm"
              >
                <option value="">Select customer…</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.segment})
                  </option>
                ))}
              </select>
            </div>
            {mode === 'quotation' && (
              <div className="space-y-1.5">
                <Label htmlFor="validUntil">Valid until</Label>
                <Input id="validUntil" name="validUntil" type="date" disabled={pending} />
              </div>
            )}
            {mode === 'order' && (
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="deliveryAddress">Delivery address</Label>
                <Input id="deliveryAddress" name="deliveryAddress" disabled={pending} />
              </div>
            )}
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea id="notes" name="notes" rows={2} disabled={pending} />
            </div>
          </div>

          <LineItemsEditor products={products} useWholesale />

          <Button type="submit" disabled={pending}>
            {pending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Saving…
              </>
            ) : mode === 'quotation' ? (
              'Create quotation'
            ) : (
              'Create order'
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

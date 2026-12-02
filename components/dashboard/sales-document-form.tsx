'use client'

import { useActionState, useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import type { QuotationActionState } from '@/app/actions/quotations'
import type { OrderActionState } from '@/app/actions/orders'
import { LineItemsEditor, type ProductOption } from '@/components/dashboard/line-items-editor'
import { FormActions } from '@/components/dashboard/form-actions'
import { SELECT_CLASS } from '@/components/dashboard/form-styles'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import { CUSTOMER_SEGMENT_LABELS, type CustomerSegment } from '@/lib/customer-types'

type CustomerOption = { id: number; name: string; segment: string; location?: string | null }

type Props = {
  mode: 'quotation' | 'order'
  customers: CustomerOption[]
  products: ProductOption[]
  defaultCustomerId?: number
  action: (
    prev: QuotationActionState | OrderActionState,
    formData: FormData,
  ) => Promise<QuotationActionState | OrderActionState>
}

const initial = { success: false, message: '' }

export function SalesDocumentForm({ mode, customers, products, defaultCustomerId, action }: Props) {
  const [state, formAction, pending] = useActionState(action, initial)
  const preset = customers.find((c) => c.id === defaultCustomerId)
  const [customerId, setCustomerId] = useState<string>(preset ? String(preset.id) : '')
  const [address, setAddress] = useState(preset?.location ?? '')

  useEffect(() => {
    if (state.message && !state.success) toast.error(state.message)
  }, [state])

  const customer = customers.find((c) => String(c.id) === customerId)
  // Retail buyers get retail prices; every business segment gets wholesale.
  const useWholesale = customer ? customer.segment !== 'retail' : true

  function onCustomer(value: string) {
    setCustomerId(value)
    const next = customers.find((c) => String(c.id) === value)
    if (mode === 'order' && next?.location && !address.trim()) setAddress(next.location)
  }

  return (
    <Card data-guide="sales-doc-form">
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
                value={customerId}
                onChange={(e) => onCustomer(e.target.value)}
                className={SELECT_CLASS}
              >
                <option value="">Select customer…</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} · {CUSTOMER_SEGMENT_LABELS[c.segment as CustomerSegment] ?? c.segment}
                  </option>
                ))}
              </select>
              {customer && (
                <p className="text-xs text-muted-foreground">
                  Products will use <strong>{useWholesale ? 'wholesale' : 'retail'}</strong> prices for this customer.
                </p>
              )}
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
                <Input
                  id="deliveryAddress"
                  name="deliveryAddress"
                  disabled={pending}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  autoComplete="street-address"
                />
              </div>
            )}
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea id="notes" name="notes" rows={2} disabled={pending} />
            </div>
          </div>

          <LineItemsEditor products={products} useWholesale={useWholesale} />

          <FormActions>
            <Button type="submit" disabled={pending}>
              {pending ? (
                <>
                  <Loader2 className="animate-spin" aria-hidden="true" />
                  Saving…
                </>
              ) : mode === 'quotation' ? (
                'Create quotation'
              ) : (
                'Create order'
              )}
            </Button>
          </FormActions>
        </form>
      </CardContent>
    </Card>
  )
}

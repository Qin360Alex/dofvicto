'use client'

import { useActionState, useEffect } from 'react'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { createCustomerOrder, type OrderActionState } from '@/app/actions/orders'
import { LineItemsEditor, type ProductOption } from '@/components/dashboard/line-items-editor'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'

const initial: OrderActionState = { success: false, message: '' }

export function PortalOrderForm({
  products,
  defaultAddress,
  useWholesale = false,
}: {
  useWholesale?: boolean
  products: ProductOption[]
  defaultAddress: string
}) {
  const [state, action, pending] = useActionState(createCustomerOrder, initial)

  useEffect(() => {
    if (state.message && !state.success) toast.error(state.message)
  }, [state])

  return (
    <Card>
      <CardContent className="pt-6">
        <form action={action} className="space-y-6">
          <div className="space-y-1.5">
            <Label htmlFor="deliveryAddress">Delivery address</Label>
            <Input
              id="deliveryAddress"
              name="deliveryAddress"
              defaultValue={defaultAddress}
              disabled={pending}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="notes">Notes</Label>
            <Textarea id="notes" name="notes" rows={2} disabled={pending} placeholder="Preferred delivery window, special instructions…" />
          </div>
          <LineItemsEditor products={products} useWholesale={useWholesale} readOnlyPrices priceLabel="Price" />
          <Button type="submit" disabled={pending} className="w-full sm:w-auto">
            {pending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Submitting…
              </>
            ) : (
              'Submit order'
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

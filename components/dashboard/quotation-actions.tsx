'use client'

import { useTransition } from 'react'
import { Loader2, Mail, ShoppingCart } from 'lucide-react'
import { toast } from 'sonner'
import { sendQuotation } from '@/app/actions/quotations'
import { createOrderFromQuotation } from '@/app/actions/orders'
import { Button } from '@/components/ui/button'

export function QuotationActions({ quotationId, status }: { quotationId: number; status: string }) {
  const [pending, startTransition] = useTransition()

  function handleSend() {
    startTransition(async () => {
      const result = await sendQuotation(quotationId)
      if (result.success) toast.success(result.message)
      else toast.error(result.message)
    })
  }

  function handleConvert() {
    startTransition(async () => {
      const result = await createOrderFromQuotation(quotationId)
      if (result.success) toast.success(result.message)
      else toast.error(result.message)
    })
  }

  return (
    <div className="flex flex-wrap gap-2">
      {(status === 'draft' || status === 'sent') && (
        <Button size="sm" onClick={handleSend} disabled={pending}>
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
          Email to customer
        </Button>
      )}
      {(status === 'sent' || status === 'accepted') && (
        <Button size="sm" variant="outline" onClick={handleConvert} disabled={pending}>
          <ShoppingCart className="h-4 w-4" />
          Convert to order
        </Button>
      )}
    </div>
  )
}

'use client'

import { useState, useTransition } from 'react'
import { Loader2, Mail, ShoppingCart } from 'lucide-react'
import { toast } from 'sonner'
import { sendQuotation } from '@/app/actions/quotations'
import { createOrderFromQuotation } from '@/app/actions/orders'
import { Button } from '@/components/ui/button'

export function QuotationActions({ quotationId, status }: { quotationId: number; status: string }) {
  const [pending, startTransition] = useTransition()
  const [busy, setBusy] = useState<'send' | 'convert' | null>(null)

  function handleSend() {
    setBusy('send')
    startTransition(async () => {
      const result = await sendQuotation(quotationId)
      if (result.success) toast.success(result.message)
      else toast.error(result.message)
      setBusy(null)
    })
  }

  function handleConvert() {
    setBusy('convert')
    startTransition(async () => {
      const result = await createOrderFromQuotation(quotationId)
      if (result.success) toast.success(result.message)
      else toast.error(result.message)
      setBusy(null)
    })
  }

  return (
    <div className="flex flex-wrap gap-2">
      {(status === 'draft' || status === 'sent') && (
        <Button size="sm" onClick={handleSend} disabled={pending}>
          {busy === 'send' ? <Loader2 className="animate-spin" /> : <Mail />}
          Email to customer
        </Button>
      )}
      {(status === 'sent' || status === 'accepted') && (
        <Button size="sm" variant="outline" onClick={handleConvert} disabled={pending}>
          {busy === 'convert' ? <Loader2 className="animate-spin" /> : <ShoppingCart />}
          Convert to order
        </Button>
      )}
    </div>
  )
}

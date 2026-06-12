'use client'

import { useTransition } from 'react'
import { Loader2, Mail, CheckCircle } from 'lucide-react'
import { toast } from 'sonner'
import { markInvoicePaid, sendInvoice } from '@/app/actions/invoices'
import { Button } from '@/components/ui/button'

export function InvoiceActions({ invoiceId, status }: { invoiceId: number; status: string }) {
  const [pending, startTransition] = useTransition()

  function handleSend() {
    startTransition(async () => {
      const result = await sendInvoice(invoiceId)
      if (result.success) toast.success(result.message)
      else toast.error(result.message)
    })
  }

  function handlePaid() {
    startTransition(async () => {
      const result = await markInvoicePaid(invoiceId)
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
      {status !== 'paid' && status !== 'cancelled' && (
        <Button size="sm" variant="outline" onClick={handlePaid} disabled={pending}>
          <CheckCircle className="h-4 w-4" />
          Mark paid
        </Button>
      )}
    </div>
  )
}

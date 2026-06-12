'use client'

import { useTransition } from 'react'
import { Loader2, Mail, Receipt } from 'lucide-react'
import { toast } from 'sonner'
import { createInvoiceFromOrder, sendInvoice } from '@/app/actions/invoices'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export function OrderActions({
  orderId,
  invoiceId,
}: {
  orderId: number
  invoiceId: number | null
}) {
  const [pending, startTransition] = useTransition()

  function handleCreateInvoice() {
    startTransition(async () => {
      const result = await createInvoiceFromOrder(orderId)
      if (result.success) toast.success(result.message)
      else toast.error(result.message)
    })
  }

  function handleSendInvoice() {
    if (!invoiceId) return
    startTransition(async () => {
      const result = await sendInvoice(invoiceId)
      if (result.success) toast.success(result.message)
      else toast.error(result.message)
    })
  }

  return (
    <div className="flex flex-wrap gap-2">
      {!invoiceId ? (
        <Button size="sm" variant="outline" onClick={handleCreateInvoice} disabled={pending}>
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Receipt className="h-4 w-4" />}
          Generate invoice
        </Button>
      ) : (
        <>
          <Button nativeButton={false} render={<Link href={`/dashboard/invoices/${invoiceId}`} />} size="sm" variant="outline">
            View invoice
          </Button>
          <Button size="sm" onClick={handleSendInvoice} disabled={pending}>
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
            Email invoice
          </Button>
        </>
      )}
    </div>
  )
}

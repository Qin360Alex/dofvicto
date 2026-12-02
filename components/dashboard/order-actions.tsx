'use client'

import { useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { FileDown, Loader2, Receipt, Repeat2, Send } from 'lucide-react'
import { toast } from 'sonner'
import { createInvoiceFromOrder } from '@/app/actions/invoices'
import { Button } from '@/components/ui/button'

export function OrderActions({
  orderId,
  invoiceId,
}: {
  orderId: number
  invoiceId: number | null
}) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  function handleCreateInvoice() {
    startTransition(async () => {
      const result = await createInvoiceFromOrder(orderId)
      if (result.success) {
        toast.success(result.message)
        if (result.invoiceId) router.push(`/dashboard/invoices/${result.invoiceId}`)
      } else toast.error(result.message)
    })
  }

  return (
    <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:justify-end">
      <Button nativeButton={false} render={<Link href={`/dashboard/orders/new?repeat=${orderId}`} />} size="sm" variant="outline" className="h-10 sm:h-7">
        <Repeat2 className="h-4 w-4" />
        Repeat order
      </Button>
      {!invoiceId ? (
        <Button size="sm" variant="outline" className="h-10 sm:h-7" onClick={handleCreateInvoice} disabled={pending} data-guide="order-generate-invoice">
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Receipt className="h-4 w-4" />}
          Generate invoice
        </Button>
      ) : (
        <>
          <Button nativeButton={false} render={<Link href={`/dashboard/invoices/${invoiceId}`} />} size="sm" variant="outline" className="h-10 sm:h-7">
            <Receipt className="h-4 w-4" />
            View invoice
          </Button>
          <Button
            nativeButton={false}
            render={<a href={`/api/invoices/${invoiceId}/pdf`} />}
            size="sm"
            variant="outline"
            className="h-10 sm:h-7"
          >
            <FileDown className="h-4 w-4" />
            PDF
          </Button>
          <Button nativeButton={false} render={<Link href={`/dashboard/invoices/${invoiceId}?send=1`} />} size="sm" className="h-10 sm:h-7">
            <Send className="h-4 w-4" />
            Send invoice
          </Button>
        </>
      )}
    </div>
  )
}

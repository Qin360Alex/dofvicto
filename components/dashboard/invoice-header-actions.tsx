'use client'

import { useEffect, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { InvoiceActions } from '@/components/dashboard/invoice-actions'
import { DownloadMenu } from '@/components/dashboard/download-menu'
import { SendInvoiceDialog } from '@/components/dashboard/send-invoice-dialog'
import type { DispatchView } from '@/components/dashboard/invoice-dispatch-types'

export const OPEN_SEND_EVENT = 'dofvicto:open-send-invoice'

/** Header actions on the invoice page; owns the single Send dialog (other panels open it via an event). */
export function InvoiceHeaderActions({ view }: { view: DispatchView }) {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const handler = () => setOpen(true)
    window.addEventListener(OPEN_SEND_EVENT, handler)
    return () => window.removeEventListener(OPEN_SEND_EVENT, handler)
  }, [])

  // Deep link: /dashboard/invoices/42?send=1 opens the dialog (from orders, eTIMS queue, Help).
  useEffect(() => {
    if (params.get('send') !== '1') return
    if (view.status !== 'cancelled') setOpen(true)
    const next = new URLSearchParams(params.toString())
    next.delete('send')
    router.replace(next.size ? `${pathname}?${next}` : pathname, { scroll: false })
  }, [params, pathname, router, view.status])

  const cancelled = view.status === 'cancelled'

  return (
    <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:justify-end">
      <DownloadMenu kind="invoice" id={view.invoiceId} className="col-span-2 sm:col-span-1" guideId="invoice-download-pdf" />
      {!cancelled && (
        <Button type="button" className="col-span-2 h-10 sm:h-8" onClick={() => setOpen(true)} data-guide="invoice-send">
          <Send aria-hidden="true" />
          {view.sentToCustomerAt ? 'Send again' : 'Send to buyer'}
        </Button>
      )}
      <div className="col-span-2 sm:contents">
        <InvoiceActions invoiceId={view.invoiceId} status={view.status} />
      </div>
      <SendInvoiceDialog view={view} open={open} onOpenChange={setOpen} />
    </div>
  )
}

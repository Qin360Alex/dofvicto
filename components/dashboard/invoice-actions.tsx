'use client'

import { useState, useTransition } from 'react'
import { Banknote, CheckCircle, Loader2, Mail, Smartphone, X } from 'lucide-react'
import { toast } from 'sonner'
import { markInvoicePaid, sendInvoice } from '@/app/actions/invoices'
import { Button } from '@/components/ui/button'

export function InvoiceActions({ invoiceId, status }: { invoiceId: number; status: string }) {
  const [pending, startTransition] = useTransition()
  const [choosingMethod, setChoosingMethod] = useState(false)

  function handleSend() {
    startTransition(async () => {
      const result = await sendInvoice(invoiceId)
      if (result.success) toast.success(result.message)
      else toast.error(result.message)
    })
  }

  function handlePaid(method: 'cash' | 'mpesa') {
    startTransition(async () => {
      const result = await markInvoicePaid(invoiceId, method)
      if (result.success) {
        toast.success(result.message)
        setChoosingMethod(false)
      } else toast.error(result.message)
    })
  }

  const canPay = status !== 'paid' && status !== 'cancelled'

  if (choosingMethod && canPay) {
    return (
      <div
        className="flex w-full flex-col gap-2 rounded-xl border border-border bg-muted/30 p-3 sm:w-auto"
        role="group"
        aria-label="How was the balance paid?"
      >
        <p className="text-xs font-medium text-muted-foreground">How was the full balance paid?</p>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={() => handlePaid('cash')} disabled={pending} className="flex-1 sm:flex-none">
            {pending ? <Loader2 className="animate-spin" /> : <Banknote />}
            Cash
          </Button>
          <Button size="sm" onClick={() => handlePaid('mpesa')} disabled={pending} className="flex-1 sm:flex-none">
            {pending ? <Loader2 className="animate-spin" /> : <Smartphone />}
            M-Pesa
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setChoosingMethod(false)}
            disabled={pending}
            aria-label="Cancel marking paid"
          >
            <X />
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-wrap gap-2">
      {(status === 'draft' || status === 'sent') && (
        <Button size="sm" onClick={handleSend} disabled={pending}>
          {pending ? <Loader2 className="animate-spin" /> : <Mail />}
          Email to customer
        </Button>
      )}
      {canPay && (
        <Button size="sm" variant="outline" onClick={() => setChoosingMethod(true)} disabled={pending}>
          <CheckCircle />
          Mark paid
        </Button>
      )}
    </div>
  )
}

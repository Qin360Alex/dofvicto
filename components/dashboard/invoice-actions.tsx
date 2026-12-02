'use client'

import { useState, useTransition } from 'react'
import { Banknote, CheckCircle, Loader2, Smartphone, X } from 'lucide-react'
import { toast } from 'sonner'
import { markInvoicePaid } from '@/app/actions/invoices'
import { Button } from '@/components/ui/button'

/** "Mark paid" (asks Cash vs M-Pesa). Sending lives in InvoiceHeaderActions. */
export function InvoiceActions({ invoiceId, status }: { invoiceId: number; status: string }) {
  const [pending, startTransition] = useTransition()
  const [choosingMethod, setChoosingMethod] = useState(false)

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
  if (!canPay) return null

  if (choosingMethod) {
    return (
      <div
        className="flex w-full flex-col gap-2 rounded-xl border border-border bg-muted/30 p-3 sm:w-auto"
        role="group"
        aria-label="How was the balance paid?"
      >
        <p className="text-xs font-medium text-muted-foreground">How was the full balance paid?</p>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={() => handlePaid('cash')} disabled={pending} className="h-9 flex-1 sm:h-7 sm:flex-none">
            {pending ? <Loader2 className="animate-spin" /> : <Banknote />}
            Cash
          </Button>
          <Button size="sm" onClick={() => handlePaid('mpesa')} disabled={pending} className="h-9 flex-1 sm:h-7 sm:flex-none">
            {pending ? <Loader2 className="animate-spin" /> : <Smartphone />}
            M-Pesa
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setChoosingMethod(false)}
            disabled={pending}
            aria-label="Cancel marking paid"
            className="h-9 sm:h-7"
          >
            <X />
          </Button>
        </div>
      </div>
    )
  }

  return (
    <Button variant="outline" onClick={() => setChoosingMethod(true)} disabled={pending} className="h-10 w-full sm:h-8 sm:w-auto">
      <CheckCircle />
      Mark paid
    </Button>
  )
}

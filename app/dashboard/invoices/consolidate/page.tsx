import Link from 'next/link'
import { ArrowLeft, FileStack } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import { getAllCustomers } from '@/lib/customers'
import { CASH_ONLY_POLICY } from '@/lib/company'
import { ConsolidateInvoiceForm } from '@/components/dashboard/consolidate-invoice-form'
import { Button } from '@/components/ui/button'

export default async function ConsolidateInvoicePage() {
  await requireRole(['super_admin', 'sales'])
  const customers = await getAllCustomers()

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Button
        nativeButton={false}
        render={<Link href="/dashboard/invoices" />}
        variant="ghost"
        size="sm"
        className="-ml-2 w-fit"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to invoices
      </Button>

      <div>
        <div className="mb-2 flex items-center gap-2 text-accent">
          <FileStack className="h-5 w-5" aria-hidden="true" />
          <span className="text-sm font-semibold uppercase tracking-wider">Get paid</span>
        </div>
        <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">Consolidated invoice</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Combine multiple orders for one customer into a single invoice — ideal for LPOs covering several deliveries.
        </p>
        <p className="mt-1 text-xs text-muted-foreground">{CASH_ONLY_POLICY}</p>
      </div>

      <ConsolidateInvoiceForm customers={customers} />
    </div>
  )
}
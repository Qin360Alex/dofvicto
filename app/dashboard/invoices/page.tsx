import Link from 'next/link'
import { FileStack, Receipt } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import { CASH_ONLY_POLICY } from '@/lib/company'
import { getAllInvoices } from '@/lib/invoices'
import { getOrdersReadyToInvoice } from '@/lib/orders'
import { InvoiceFromOrderPanel } from '@/components/dashboard/invoice-from-order-panel'
import { InvoicesTable } from '@/components/dashboard/invoices-table'
import { Button } from '@/components/ui/button'

export default async function InvoicesPage() {
  await requireRole(['super_admin', 'sales'])
  const [invoices, readyOrders] = await Promise.all([getAllInvoices(), getOrdersReadyToInvoice()])

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-accent">
            <Receipt className="h-5 w-5" aria-hidden="true" />
            <span className="text-sm font-semibold uppercase tracking-wider">Get paid</span>
          </div>
          <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">Invoices</h2>
          <p className="mt-1 text-sm text-muted-foreground">One invoice per order, or consolidate several orders (e.g. one LPO).</p>
          <p className="mt-1 text-xs text-muted-foreground">{CASH_ONLY_POLICY}</p>
        </div>
        <Button nativeButton={false} render={<Link href="/dashboard/invoices/consolidate" />} variant="outline" size="sm" className="shrink-0">
          <FileStack className="h-4 w-4" />
          Consolidate orders
        </Button>
      </div>
      <InvoiceFromOrderPanel orders={readyOrders} />
      <InvoicesTable invoices={invoices} />
    </div>
  )
}

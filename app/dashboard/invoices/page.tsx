import Link from 'next/link'
import { AlertCircle, CheckCircle2, FileStack, Receipt, Wallet } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import { CASH_ONLY_POLICY } from '@/lib/company'
import { getAllInvoices } from '@/lib/invoices'
import { getOrdersReadyToInvoice } from '@/lib/orders'
import { formatKesCompact } from '@/lib/format-money'
import { InvoiceFromOrderPanel } from '@/components/dashboard/invoice-from-order-panel'
import { InvoicesTable } from '@/components/dashboard/invoices-table'
import { PageIntro } from '@/components/dashboard/page-intro'
import { StatCard, StatGrid } from '@/components/dashboard/stat-card'
import { Button } from '@/components/ui/button'

export default async function InvoicesPage() {
  await requireRole(['super_admin', 'sales'])
  const [invoices, readyOrders] = await Promise.all([getAllInvoices(), getOrdersReadyToInvoice()])

  const open = invoices.filter((i) => i.status !== 'paid' && i.status !== 'cancelled')
  const outstanding = open.reduce((s, i) => s + Math.max(0, parseFloat(i.total) - parseFloat(i.amountPaid ?? '0')), 0)
  const overdue = invoices.filter((i) => i.status === 'overdue').length
  const paid = invoices.filter((i) => i.status === 'paid').length

  return (
    <div className="mx-auto max-w-6xl space-y-5 sm:space-y-6">
      <PageIntro
        description="One invoice per order, or consolidate several orders under one LPO."
        note={CASH_ONLY_POLICY}
        actions={
          <Button nativeButton={false} render={<Link href="/dashboard/invoices/consolidate" />} variant="outline">
            <FileStack aria-hidden="true" />
            Consolidate orders
          </Button>
        }
      />

      <StatGrid cols={4}>
        <StatCard label="Outstanding" value={formatKesCompact(outstanding)} hint={`${open.length} open invoice${open.length === 1 ? '' : 's'}`} icon={Wallet} href="/dashboard/books/ar" />
        <StatCard
          label="Overdue"
          value={String(overdue)}
          icon={AlertCircle}
          emphasis={overdue > 0 ? 'danger' : undefined}
        />
        <StatCard label="Paid" value={String(paid)} icon={CheckCircle2} />
        <StatCard label="All invoices" value={String(invoices.length)} icon={Receipt} />
      </StatGrid>

      <InvoiceFromOrderPanel orders={readyOrders} />
      <InvoicesTable invoices={invoices} />
    </div>
  )
}

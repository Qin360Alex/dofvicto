import Link from 'next/link'
import { Plus, Users } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import { getAllCustomers, getCustomerCount } from '@/lib/customers'
import { CustomersTable } from '@/components/dashboard/customers-table'
import { StatCard } from '@/components/dashboard/stat-card'
import { Button } from '@/components/ui/button'
import { CUSTOMER_SEGMENT_LABELS } from '@/lib/customer-types'

export default async function CustomersPage() {
  await requireRole(['super_admin', 'sales'])

  const customers = await getAllCustomers()
  const total = await getCustomerCount()

  const segmentCounts = customers.reduce(
    (acc, c) => {
      acc[c.segment] = (acc[c.segment] ?? 0) + 1
      return acc
    },
    {} as Record<string, number>,
  )
  const topSegment = Object.entries(segmentCounts).sort((a, b) => b[1] - a[1])[0]

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-accent">
            <Users className="h-5 w-5" aria-hidden="true" />
            <span className="text-sm font-semibold uppercase tracking-wider">CRM</span>
          </div>
          <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
            Customers
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {total} customer{total === 1 ? '' : 's'} · won leads auto-create records here
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/dashboard/customers/new" />}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add customer
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Total customers" value={String(total)} hint="Active records" icon={Users} />
        {topSegment && (
          <StatCard
            label="Top segment"
            value={CUSTOMER_SEGMENT_LABELS[topSegment[0] as keyof typeof CUSTOMER_SEGMENT_LABELS]}
            hint={`${topSegment[1]} customer${topSegment[1] === 1 ? '' : 's'}`}
            icon={Users}
          />
        )}
      </div>

      <CustomersTable customers={customers} />
    </div>
  )
}

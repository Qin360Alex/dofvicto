import { Plus, Store, Users } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import { getAllCustomers } from '@/lib/customers'
import { CustomersTable } from '@/components/dashboard/customers-table'
import { PageIntro } from '@/components/dashboard/page-intro'
import { StatCard, StatGrid } from '@/components/dashboard/stat-card'
import { CUSTOMER_SEGMENT_LABELS, type CustomerSegment } from '@/lib/customer-types'

export default async function CustomersPage() {
  await requireRole(['super_admin', 'sales'])

  const customers = await getAllCustomers()
  const total = customers.length

  const segmentCounts = customers.reduce(
    (acc, c) => {
      acc[c.segment] = (acc[c.segment] ?? 0) + 1
      return acc
    },
    {} as Record<string, number>,
  )
  const topSegment = Object.entries(segmentCounts).sort((a, b) => b[1] - a[1])[0]

  return (
    <div className="mx-auto max-w-6xl space-y-5 sm:space-y-6">
      <PageIntro
        description="Buyer accounts. Won leads create records here automatically."
        primaryAction={{ href: '/dashboard/customers/new', label: 'Add customer', icon: Plus }}
      />

      <StatGrid cols={2} className="lg:grid-cols-2">
        <StatCard label="Customers" value={String(total)} hint="Active records" icon={Users} />
        <StatCard
          label="Top segment"
          value={topSegment ? CUSTOMER_SEGMENT_LABELS[topSegment[0] as CustomerSegment] : '—'}
          hint={topSegment ? `${topSegment[1]} customer${topSegment[1] === 1 ? '' : 's'}` : 'No customers yet'}
          icon={Store}
        />
      </StatGrid>

      <CustomersTable customers={customers} />
    </div>
  )
}

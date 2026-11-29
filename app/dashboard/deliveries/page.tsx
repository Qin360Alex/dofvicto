import { Truck } from 'lucide-react'
import { requireStaffSession } from '@/lib/rbac'
import { getDeliveriesForStaff, getDeliveryStats } from '@/lib/deliveries'
import { DeliveriesTable } from '@/components/dashboard/deliveries-table'
import { StatCard } from '@/components/dashboard/stat-card'
import type { Role } from '@/lib/roles'

export default async function DeliveriesPage() {
  const session = await requireStaffSession()
  const role = session.user.role as Role

  if (role !== 'super_admin' && role !== 'delivery' && role !== 'sales') {
    return (
      <p className="text-sm text-muted-foreground">You do not have access to deliveries.</p>
    )
  }

  const [deliveries, stats] = await Promise.all([
    getDeliveriesForStaff(role, session.user.id),
    getDeliveryStats(),
  ])

  const canUpdateStatus = role === 'super_admin' || role === 'delivery'

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <div className="mb-2 flex items-center gap-2 text-accent">
          <Truck className="h-5 w-5" aria-hidden="true" />
          <span className="text-sm font-semibold uppercase tracking-wider">Nairobi</span>
        </div>
        <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">Deliveries</h2>
        <p className="mt-1 text-sm text-muted-foreground">Assign drivers, track runs, and capture proof of delivery.</p>
      </div>

      {role === 'super_admin' && (
        <div className="grid gap-4 sm:grid-cols-4">
          <StatCard label="Total runs" value={String(stats.total)} icon={Truck} />
          <StatCard label="Active" value={String(stats.active)} icon={Truck} />
          <StatCard label="In transit" value={String(stats.inTransit)} icon={Truck} />
          <StatCard label="Delivered" value={String(stats.delivered)} icon={Truck} />
        </div>
      )}

      <DeliveriesTable deliveries={deliveries} canUpdateStatus={canUpdateStatus} />
    </div>
  )
}
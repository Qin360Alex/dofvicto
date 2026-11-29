import { CalendarClock, CheckCircle2, Route, Truck } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import { getDeliveriesForStaff } from '@/lib/deliveries'
import { DeliveriesTable } from '@/components/dashboard/deliveries-table'
import { PageIntro } from '@/components/dashboard/page-intro'
import { StatCard, StatGrid } from '@/components/dashboard/stat-card'

export default async function DeliveriesPage() {
  const session = await requireRole(['super_admin', 'sales', 'delivery'])
  const role = session.role
  const isDriver = role === 'delivery'

  const deliveries = await getDeliveriesForStaff(role, session.user.id)

  // Open runs first (in transit → scheduled → failed), then closed ones.
  const order: Record<string, number> = { in_transit: 0, scheduled: 1, failed: 2, delivered: 3, cancelled: 4 }
  const sorted = [...deliveries].sort((a, b) => (order[a.status] ?? 9) - (order[b.status] ?? 9))

  const stats = {
    scheduled: deliveries.filter((d) => d.status === 'scheduled').length,
    inTransit: deliveries.filter((d) => d.status === 'in_transit').length,
    delivered: deliveries.filter((d) => d.status === 'delivered').length,
    unassigned: deliveries.filter((d) => !d.assignedTo && !['delivered', 'cancelled'].includes(d.status)).length,
  }

  return (
    <div className="mx-auto max-w-6xl space-y-5 sm:space-y-6">
      <PageIntro
        description={
          isDriver
            ? 'Your runs. Start a run when you leave, then add proof of delivery at the drop-off.'
            : 'Assign drivers, track runs and capture proof of delivery across Nairobi.'
        }
      />

      <StatGrid cols={4}>
        <StatCard label="Scheduled" value={String(stats.scheduled)} icon={CalendarClock} />
        <StatCard label="In transit" value={String(stats.inTransit)} icon={Route} />
        <StatCard label="Delivered" value={String(stats.delivered)} icon={CheckCircle2} />
        {isDriver ? (
          <StatCard label="Total runs" value={String(deliveries.length)} icon={Truck} />
        ) : (
          <StatCard
            label="Unassigned"
            value={String(stats.unassigned)}
            hint="Open runs without a driver"
            icon={Truck}
            emphasis={stats.unassigned > 0 ? 'attention' : undefined}
          />
        )}
      </StatGrid>

      <DeliveriesTable deliveries={sorted} role={role} />
    </div>
  )
}

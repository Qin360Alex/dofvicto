import Link from 'next/link'
import { requireRole } from '@/lib/rbac'
import { getPayments } from '@/lib/books'
import { PaymentsTable } from '@/components/dashboard/payments-table'
import { Button } from '@/components/ui/button'

export default async function BooksPaymentsPage() {
  await requireRole(['super_admin', 'sales', 'procurement'])
  const payments = await getPayments(200)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-end gap-2">
        <Button nativeButton={false} render={<Link href="/dashboard/books/payments/new?type=invoice" />} variant="outline">
          Customer payment
        </Button>
        <Button nativeButton={false} render={<Link href="/dashboard/books/payments/new?type=po" />}>
          Supplier payment
        </Button>
      </div>
      <PaymentsTable payments={payments} />
    </div>
  )
}
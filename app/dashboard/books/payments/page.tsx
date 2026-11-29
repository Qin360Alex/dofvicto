import Link from 'next/link'
import { HandCoins, Truck } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import { getPayments } from '@/lib/books'
import { PaymentsTable } from '@/components/dashboard/payments-table'
import { PageIntro } from '@/components/dashboard/page-intro'
import { Button } from '@/components/ui/button'

export default async function BooksPaymentsPage() {
  const session = await requireRole(['super_admin', 'sales', 'procurement'])
  const role = session.role
  const payments = await getPayments(200)
  const canIn = role === 'super_admin' || role === 'sales'
  const canOut = role === 'super_admin' || role === 'procurement'

  return (
    <div className="space-y-5">
      <PageIntro
        description="Money in from customers and money out to suppliers — latest 200 entries."
        actions={
          <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto">
            {canIn && (
              <Button
                nativeButton={false}
                render={<Link href="/dashboard/books/payments/new?type=invoice" />}
                variant={canOut ? 'outline' : 'default'}
              >
                <HandCoins aria-hidden="true" />
                Customer paid
              </Button>
            )}
            {canOut && (
              <Button nativeButton={false} render={<Link href="/dashboard/books/payments/new?type=po" />}>
                <Truck aria-hidden="true" />
                Pay supplier
              </Button>
            )}
          </div>
        }
      />
      <PaymentsTable payments={payments} />
    </div>
  )
}

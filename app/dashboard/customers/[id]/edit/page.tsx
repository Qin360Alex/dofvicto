import { notFound } from 'next/navigation'
import { requireRole } from '@/lib/rbac'
import { getCustomerById } from '@/lib/customers'
import { CustomerForm } from '@/components/dashboard/customer-form'

type Props = { params: Promise<{ id: string }> }

export default async function EditCustomerPage({ params }: Props) {
  await requireRole(['super_admin', 'sales'])

  const { id } = await params
  const customerId = Number(id)
  if (!Number.isFinite(customerId)) notFound()

  const customer = await getCustomerById(customerId)
  if (!customer) notFound()

  return (
    <div className="mx-auto max-w-2xl">
      <CustomerForm mode="edit" customerId={customerId} initial={customer} />
    </div>
  )
}

import { requireRole } from '@/lib/rbac'
import { CustomerForm } from '@/components/dashboard/customer-form'

export default async function NewCustomerPage() {
  await requireRole(['super_admin', 'sales'])

  return (
    <div className="mx-auto max-w-2xl">
      <CustomerForm mode="create" />
    </div>
  )
}

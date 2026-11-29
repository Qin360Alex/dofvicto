import { requireRole } from '@/lib/rbac'
import { SupplierForm } from '@/components/dashboard/supplier-form'

export default async function NewSupplierPage() {
  await requireRole(['super_admin', 'procurement'])
  return (
    <div className="mx-auto max-w-3xl">
      <SupplierForm mode="create" />
    </div>
  )
}

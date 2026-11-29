import { notFound } from 'next/navigation'
import { requireRole } from '@/lib/rbac'
import { getSupplierById } from '@/lib/suppliers'
import { SupplierForm } from '@/components/dashboard/supplier-form'

type Props = { params: Promise<{ id: string }> }

export default async function EditSupplierPage({ params }: Props) {
  await requireRole(['super_admin', 'procurement'])

  const { id } = await params
  const supplierId = Number(id)
  if (!Number.isFinite(supplierId)) notFound()

  const supplier = await getSupplierById(supplierId)
  if (!supplier) notFound()

  return (
    <div className="mx-auto max-w-3xl">
      <SupplierForm mode="edit" supplierId={supplierId} initial={supplier} />
    </div>
  )
}

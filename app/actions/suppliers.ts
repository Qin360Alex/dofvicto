'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { suppliers } from '@/lib/db/schema'
import { requireRole } from '@/lib/rbac'

export type SupplierActionState = { success: boolean; message: string }

function parseSupplierForm(formData: FormData) {
  const ratingRaw = String(formData.get('rating') ?? '').trim()
  return {
    name: String(formData.get('name') ?? '').trim(),
    farmName: String(formData.get('farmName') ?? '').trim() || null,
    location: String(formData.get('location') ?? '').trim() || null,
    phone: String(formData.get('phone') ?? '').trim(),
    email: String(formData.get('email') ?? '').trim() || null,
    productsSupplied: String(formData.get('productsSupplied') ?? '').trim() || null,
    rating: ratingRaw ? Math.min(5, Math.max(0, parseFloat(ratingRaw))).toFixed(1) : null,
    notes: String(formData.get('notes') ?? '').trim() || null,
    isActive: formData.get('isActive') === 'on' || formData.get('isActive') === 'true',
  }
}

export async function createSupplier(
  _prev: SupplierActionState,
  formData: FormData,
): Promise<SupplierActionState> {
  await requireRole(['super_admin', 'procurement'])

  const data = parseSupplierForm(formData)
  if (!data.name || !data.phone) {
    return { success: false, message: 'Name and phone are required.' }
  }

  await db.insert(suppliers).values(data)
  revalidatePath('/dashboard/procurement')
  revalidatePath('/dashboard/procurement/suppliers')
  redirect('/dashboard/procurement/suppliers')
}

export async function updateSupplier(
  supplierId: number,
  _prev: SupplierActionState,
  formData: FormData,
): Promise<SupplierActionState> {
  await requireRole(['super_admin', 'procurement'])

  const data = parseSupplierForm(formData)
  if (!data.name || !data.phone) {
    return { success: false, message: 'Name and phone are required.' }
  }

  await db
    .update(suppliers)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(suppliers.id, supplierId))

  revalidatePath('/dashboard/procurement')
  revalidatePath('/dashboard/procurement/suppliers')
  revalidatePath(`/dashboard/procurement/suppliers/${supplierId}/edit`)

  return { success: true, message: 'Supplier updated.' }
}

export async function toggleSupplierActive(
  supplierId: number,
  isActive: boolean,
): Promise<SupplierActionState> {
  await requireRole(['super_admin', 'procurement'])

  await db
    .update(suppliers)
    .set({ isActive, updatedAt: new Date() })
    .where(eq(suppliers.id, supplierId))

  revalidatePath('/dashboard/procurement/suppliers')
  return { success: true, message: isActive ? 'Supplier activated.' : 'Supplier deactivated.' }
}

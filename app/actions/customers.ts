'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { customers } from '@/lib/db/schema'
import { requireRole } from '@/lib/rbac'
import { CUSTOMER_SEGMENTS, type CustomerSegment } from '@/lib/customer-types'

export type CustomerActionState = {
  success: boolean
  message: string
}

function parseCustomerForm(formData: FormData) {
  const segment = String(formData.get('segment') ?? 'retail') as CustomerSegment
  return {
    name: String(formData.get('name') ?? '').trim(),
    businessName: String(formData.get('businessName') ?? '').trim() || null,
    phone: String(formData.get('phone') ?? '').trim(),
    email: String(formData.get('email') ?? '').trim() || null,
    location: String(formData.get('location') ?? '').trim() || null,
    segment: (CUSTOMER_SEGMENTS as readonly string[]).includes(segment) ? segment : 'retail',
    notes: String(formData.get('notes') ?? '').trim() || null,
  }
}

export async function createCustomer(
  _prev: CustomerActionState | undefined,
  formData: FormData,
): Promise<CustomerActionState> {
  await requireRole(['super_admin', 'sales'])

  const data = parseCustomerForm(formData)
  if (!data.name || !data.phone) {
    return { success: false, message: 'Name and phone are required.' }
  }

  await db.insert(customers).values(data)

  revalidatePath('/dashboard/customers')
  revalidatePath('/dashboard')
  redirect('/dashboard/customers')
}

export async function updateCustomer(
  customerId: number,
  _prev: CustomerActionState | undefined,
  formData: FormData,
): Promise<CustomerActionState> {
  await requireRole(['super_admin', 'sales'])

  const data = parseCustomerForm(formData)
  if (!data.name || !data.phone) {
    return { success: false, message: 'Name and phone are required.' }
  }

  await db
    .update(customers)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(customers.id, customerId))

  revalidatePath('/dashboard/customers')
  revalidatePath(`/dashboard/customers/${customerId}/edit`)
  revalidatePath('/dashboard')

  return { success: true, message: 'Customer updated.' }
}

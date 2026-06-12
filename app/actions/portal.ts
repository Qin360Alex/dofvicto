'use server'

import { revalidatePath } from 'next/cache'
import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { customers } from '@/lib/db/schema'
import { getCustomerByUserId } from '@/lib/customers'
import { requireCustomerSession } from '@/lib/rbac'

export type PortalProfileState = {
  success: boolean
  message: string
}

export async function updateMyProfile(
  _prev: PortalProfileState,
  formData: FormData,
): Promise<PortalProfileState> {
  const session = await requireCustomerSession()
  const customer = await getCustomerByUserId(session.user.id)

  if (!customer) {
    return {
      success: false,
      message: 'Your account is not linked to a customer profile. Please contact sales.',
    }
  }

  const phone = String(formData.get('phone') ?? '').trim()
  const email = String(formData.get('email') ?? '').trim() || null
  const location = String(formData.get('location') ?? '').trim() || null

  if (!phone) {
    return { success: false, message: 'Phone number is required.' }
  }

  await db
    .update(customers)
    .set({
      phone,
      email,
      location,
      updatedAt: new Date(),
    })
    .where(eq(customers.id, customer.id))

  revalidatePath('/portal/account')
  revalidatePath('/portal')

  return { success: true, message: 'Your profile has been updated.' }
}

'use server'

import { revalidatePath } from 'next/cache'
import { requireRole } from '@/lib/rbac'
import {
  MOVEMENT_TYPES,
  type MovementType,
  recordMovement,
} from '@/lib/inventory'

export type InventoryActionState = {
  success: boolean
  message: string
}

export async function submitMovement(
  _prev: InventoryActionState,
  formData: FormData,
): Promise<InventoryActionState> {
  const session = await requireRole(['super_admin', 'inventory'])

  const productId = Number(formData.get('productId'))
  const type = String(formData.get('type') ?? '') as MovementType
  const quantity = Number(formData.get('quantity'))
  const note = String(formData.get('note') ?? '').trim()
  const expiryRaw = String(formData.get('expiryDate') ?? '').trim()

  if (!Number.isFinite(productId) || productId <= 0) {
    return { success: false, message: 'Select a product.' }
  }

  if (!(MOVEMENT_TYPES as readonly string[]).includes(type)) {
    return { success: false, message: 'Invalid movement type.' }
  }

  try {
    await recordMovement({
      productId,
      type,
      quantity,
      note: note || undefined,
      recordedBy: session.user.id,
      expiryDate: expiryRaw ? new Date(expiryRaw) : null,
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to record movement.'
    return { success: false, message }
  }

  revalidatePath('/dashboard/inventory')
  revalidatePath('/dashboard')
  revalidatePath('/dashboard/products')
  revalidatePath('/')

  return { success: true, message: 'Stock movement recorded successfully.' }
}

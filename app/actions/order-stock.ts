'use server'

import { revalidatePath } from 'next/cache'
import { requireRole } from '@/lib/rbac'
import { deductStockForOrder } from '@/lib/order-stock'

export type StockActionState = { success: boolean; message: string }

export async function confirmOrderStockDeduction(orderId: number): Promise<StockActionState> {
  const session = await requireRole(['super_admin', 'inventory', 'sales'])

  const result = await deductStockForOrder(orderId, session.user.id)
  if (!result.ok) return { success: false, message: result.message }

  revalidatePath('/dashboard/orders')
  revalidatePath(`/dashboard/orders/${orderId}`)
  revalidatePath('/dashboard/inventory')
  revalidatePath('/dashboard/products')
  revalidatePath('/dashboard')

  return { success: true, message: result.message }
}
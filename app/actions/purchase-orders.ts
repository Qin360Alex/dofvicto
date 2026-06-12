'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { purchaseOrderItems, purchaseOrders } from '@/lib/db/schema'
import { nextPONumber } from '@/lib/document-numbers'
import { recordMovement } from '@/lib/inventory'
import { getPurchaseOrderById } from '@/lib/purchase-orders'
import { parsePOItemsFromForm, sumPOItems } from '@/lib/po-parse'
import { PO_STATUSES, type POStatus } from '@/lib/purchase-order-types'
import { requireRole } from '@/lib/rbac'

export type POActionState = { success: boolean; message: string }

export async function createPurchaseOrder(
  _prev: POActionState,
  formData: FormData,
): Promise<POActionState> {
  const session = await requireRole(['super_admin', 'procurement'])

  const supplierId = Number(formData.get('supplierId'))
  const notes = String(formData.get('notes') ?? '').trim() || null
  const expectedRaw = String(formData.get('expectedDate') ?? '').trim()
  const items = parsePOItemsFromForm(formData)

  if (!Number.isFinite(supplierId) || items.length === 0) {
    return { success: false, message: 'Select a supplier and add at least one line item.' }
  }

  const { subtotal, total } = sumPOItems(items)
  const poNumber = await nextPONumber()

  const [po] = await db
    .insert(purchaseOrders)
    .values({
      poNumber,
      supplierId,
      status: 'draft',
      subtotal,
      total,
      notes,
      expectedDate: expectedRaw ? new Date(expectedRaw) : null,
      createdBy: session.user.id,
    })
    .returning({ id: purchaseOrders.id })

  if (!po) return { success: false, message: 'Could not create purchase order.' }

  await db.insert(purchaseOrderItems).values(
    items.map((item) => ({
      purchaseOrderId: po.id,
      productId: item.productId,
      description: item.description,
      quantity: item.quantity,
      unit: item.unit,
      unitCost: item.unitCost,
      lineTotal: item.lineTotal,
    })),
  )

  revalidatePath('/dashboard/procurement')
  redirect(`/dashboard/procurement/${po.id}`)
}

export async function updatePOStatus(poId: number, status: POStatus): Promise<POActionState> {
  await requireRole(['super_admin', 'procurement'])

  if (!(PO_STATUSES as readonly string[]).includes(status)) {
    return { success: false, message: 'Invalid status.' }
  }

  const po = await getPurchaseOrderById(poId)
  if (!po) return { success: false, message: 'Purchase order not found.' }

  if (status === 'received') {
    return receivePurchaseOrder(poId)
  }

  await db
    .update(purchaseOrders)
    .set({ status, updatedAt: new Date() })
    .where(eq(purchaseOrders.id, poId))

  revalidatePath('/dashboard/procurement')
  revalidatePath(`/dashboard/procurement/${poId}`)

  return { success: true, message: `PO status updated to ${status}.` }
}

export async function receivePurchaseOrder(poId: number): Promise<POActionState> {
  const session = await requireRole(['super_admin', 'procurement'])

  const po = await getPurchaseOrderById(poId)
  if (!po) return { success: false, message: 'Purchase order not found.' }
  if (po.status === 'received') {
    return { success: false, message: 'This PO was already received.' }
  }
  if (po.status === 'cancelled') {
    return { success: false, message: 'Cannot receive a cancelled PO.' }
  }

  const items = po.items ?? []
  if (items.length === 0) {
    return { success: false, message: 'PO has no items.' }
  }

  for (const item of items) {
    if (!item.productId) continue
    const qty = parseFloat(item.quantity)
    if (qty <= 0) continue

    await recordMovement({
      productId: item.productId,
      type: 'purchase',
      quantity: qty,
      note: `PO ${po.poNumber} — ${item.description}`,
      recordedBy: session.user.id,
    })

    await db
      .update(purchaseOrderItems)
      .set({ quantityReceived: item.quantity })
      .where(eq(purchaseOrderItems.id, item.id))
  }

  await db
    .update(purchaseOrders)
    .set({
      status: 'received',
      receivedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(purchaseOrders.id, poId))

  revalidatePath('/dashboard/procurement')
  revalidatePath(`/dashboard/procurement/${poId}`)
  revalidatePath('/dashboard/inventory')
  revalidatePath('/dashboard/products')

  return {
    success: true,
    message: `PO ${po.poNumber} received — stock updated for linked products.`,
  }
}

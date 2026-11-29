import { and, eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { inventoryMovements, orderItems, orders, products } from '@/lib/db/schema'
import { recordMovement } from '@/lib/inventory'
import { sendStockConfirmReminderToStaff } from '@/lib/email'
import { getOrderById } from '@/lib/orders'

export async function orderHasStockDeduction(orderId: number): Promise<boolean> {
  const [order] = await db
    .select({ stockDeductedAt: orders.stockDeductedAt })
    .from(orders)
    .where(eq(orders.id, orderId))
    .limit(1)
  if (order?.stockDeductedAt) return true

  const [mov] = await db
    .select({ id: inventoryMovements.id })
    .from(inventoryMovements)
    .where(and(eq(inventoryMovements.orderId, orderId), eq(inventoryMovements.type, 'sale')))
    .limit(1)
  return Boolean(mov)
}

export async function markOrderAwaitingStockConfirm(orderId: number) {
  if (await orderHasStockDeduction(orderId)) return

  const [existing] = await db
    .select({ awaitingStockConfirm: orders.awaitingStockConfirm })
    .from(orders)
    .where(eq(orders.id, orderId))
    .limit(1)
  if (existing?.awaitingStockConfirm) return

  await db
    .update(orders)
    .set({ awaitingStockConfirm: true, updatedAt: new Date() })
    .where(eq(orders.id, orderId))

  const full = await getOrderById(orderId)
  if (full) {
    sendStockConfirmReminderToStaff({
      orderId,
      orderNumber: full.orderNumber,
      customerName: full.customerName,
      total: full.total,
    })
  }
}

export async function deductStockForOrder(
  orderId: number,
  recordedBy: string,
): Promise<{ ok: boolean; message: string }> {
  const [order] = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1)
  if (!order) return { ok: false, message: 'Order not found.' }
  if (!['delivered', 'completed'].includes(order.status)) {
    return { ok: false, message: 'Mark the order as delivered before deducting stock.' }
  }
  if (await orderHasStockDeduction(orderId)) {
    return { ok: false, message: 'Stock already deducted for this order.' }
  }

  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, orderId))
  const withProduct = items.filter((i) => i.productId != null)
  if (withProduct.length === 0) {
    return { ok: false, message: 'No catalog line items — add products to the order first.' }
  }

  for (const item of withProduct) {
    const productId = item.productId!
    const qty = parseFloat(item.quantity)
    if (qty <= 0) continue

    const [product] = await db
      .select({ stockQty: products.stockQty, name: products.name })
      .from(products)
      .where(eq(products.id, productId))
      .limit(1)
    if (!product) continue

    if (parseFloat(product.stockQty) < qty - 0.0001) {
      return {
        ok: false,
        message: `Insufficient stock for ${product.name} (need ${qty}, have ${product.stockQty}).`,
      }
    }

    try {
      await recordMovement({
        productId,
        type: 'sale',
        quantity: qty,
        note: `Order ${order.orderNumber} — ${item.description}`,
        orderId,
        recordedBy,
      })
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Stock movement failed.'
      return { ok: false, message }
    }
  }

  const now = new Date()
  await db
    .update(orders)
    .set({
      awaitingStockConfirm: false,
      stockDeductedAt: now,
      status: 'completed',
      updatedAt: now,
    })
    .where(eq(orders.id, orderId))

  return { ok: true, message: 'Stock deducted. Order marked completed.' }
}
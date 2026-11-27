import { desc, eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { purchaseOrderItems, purchaseOrders, suppliers, user } from '@/lib/db/schema'
import type { POItemRow, POStatus, PurchaseOrderRow } from '@/lib/purchase-order-types'

const poSelect = {
  id: purchaseOrders.id,
  poNumber: purchaseOrders.poNumber,
  supplierId: purchaseOrders.supplierId,
  supplierName: suppliers.name,
  status: purchaseOrders.status,
  subtotal: purchaseOrders.subtotal,
  total: purchaseOrders.total,
  amountPaid: purchaseOrders.amountPaid,
  notes: purchaseOrders.notes,
  expectedDate: purchaseOrders.expectedDate,
  receivedAt: purchaseOrders.receivedAt,
  createdBy: purchaseOrders.createdBy,
  createdByName: user.name,
  createdAt: purchaseOrders.createdAt,
  updatedAt: purchaseOrders.updatedAt,
}

export async function getAllPurchaseOrders(): Promise<PurchaseOrderRow[]> {
  const rows = await db
    .select(poSelect)
    .from(purchaseOrders)
    .innerJoin(suppliers, eq(purchaseOrders.supplierId, suppliers.id))
    .leftJoin(user, eq(purchaseOrders.createdBy, user.id))
    .orderBy(desc(purchaseOrders.createdAt))

  return rows.map((r) => ({ ...r, status: r.status as POStatus }))
}

export async function getPurchaseOrderById(id: number): Promise<PurchaseOrderRow | null> {
  const rows = await db
    .select(poSelect)
    .from(purchaseOrders)
    .innerJoin(suppliers, eq(purchaseOrders.supplierId, suppliers.id))
    .leftJoin(user, eq(purchaseOrders.createdBy, user.id))
    .where(eq(purchaseOrders.id, id))
    .limit(1)

  const row = rows[0]
  if (!row) return null

  const items = await db
    .select()
    .from(purchaseOrderItems)
    .where(eq(purchaseOrderItems.purchaseOrderId, id))

  return {
    ...row,
    status: row.status as POStatus,
    items: items as POItemRow[],
  }
}

export async function getPOStats() {
  const all = await getAllPurchaseOrders()
  return {
    total: all.length,
    open: all.filter((p) => !['received', 'cancelled'].includes(p.status)).length,
    received: all.filter((p) => p.status === 'received').length,
  }
}

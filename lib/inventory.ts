import { desc, eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { inventoryMovements, products, user } from '@/lib/db/schema'

import type { MovementType } from '@/lib/inventory-types'
import { OUTBOUND_TYPES } from '@/lib/inventory-types'

export {
  MOVEMENT_TYPES,
  MOVEMENT_LABELS,
  OUTBOUND_TYPES,
  type MovementType,
} from '@/lib/inventory-types'

export type RecordMovementInput = {
  productId: number
  type: MovementType
  quantity: number
  note?: string
  recordedBy: string
  expiryDate?: Date | null
}

export async function recordMovement(input: RecordMovementInput) {
  const { productId, type, quantity, note, recordedBy, expiryDate } = input

  if (!Number.isFinite(quantity) || quantity <= 0) {
    throw new Error('Quantity must be a positive number')
  }

  const signedQty = OUTBOUND_TYPES.includes(type) ? -quantity : quantity

  return db.transaction(async (tx) => {
    const [product] = await tx
      .select({ id: products.id, stockQty: products.stockQty })
      .from(products)
      .where(eq(products.id, productId))
      .limit(1)

    if (!product) throw new Error('Product not found')

    const newStock = Number(product.stockQty) + signedQty
    if (newStock < 0) {
      throw new Error('Insufficient stock for this movement')
    }

    const [movement] = await tx
      .insert(inventoryMovements)
      .values({
        productId,
        type,
        quantity: String(signedQty),
        note: note ?? null,
        recordedBy,
        expiryDate: expiryDate ?? null,
      })
      .returning()

    await tx
      .update(products)
      .set({
        stockQty: String(newStock),
        updatedAt: new Date(),
      })
      .where(eq(products.id, productId))

    return movement
  })
}

export async function getRecentMovements(limit = 50) {
  return db
    .select({
      id: inventoryMovements.id,
      productId: inventoryMovements.productId,
      productName: products.name,
      type: inventoryMovements.type,
      quantity: inventoryMovements.quantity,
      note: inventoryMovements.note,
      recordedBy: inventoryMovements.recordedBy,
      recorderName: user.name,
      expiryDate: inventoryMovements.expiryDate,
      createdAt: inventoryMovements.createdAt,
    })
    .from(inventoryMovements)
    .innerJoin(products, eq(inventoryMovements.productId, products.id))
    .leftJoin(user, eq(inventoryMovements.recordedBy, user.id))
    .orderBy(desc(inventoryMovements.createdAt))
    .limit(limit)
}

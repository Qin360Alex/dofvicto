import { desc, eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { suppliers } from '@/lib/db/schema'
import type { SupplierRow } from '@/lib/supplier-types'

export async function getAllSuppliers(activeOnly = false): Promise<SupplierRow[]> {
  if (activeOnly) {
    return db
      .select()
      .from(suppliers)
      .where(eq(suppliers.isActive, true))
      .orderBy(desc(suppliers.createdAt))
  }
  return db.select().from(suppliers).orderBy(desc(suppliers.createdAt))
}

export async function getSupplierById(id: number): Promise<SupplierRow | null> {
  const rows = await db.select().from(suppliers).where(eq(suppliers.id, id)).limit(1)
  return rows[0] ?? null
}

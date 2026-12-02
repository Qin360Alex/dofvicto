import { revalidatePath } from 'next/cache'
import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { products } from '@/lib/db/schema'

/**
 * The line editor can send `learnPrices` = [{ productId, price, tier }] for products whose
 * catalogue price was 0 and the user ticked "save this price". Only blanks are filled — an
 * existing price is never overwritten from an order form.
 */
export async function saveLearnedPrices(formData: FormData) {
  let raw: unknown
  try {
    raw = JSON.parse(String(formData.get('learnPrices') ?? '[]'))
  } catch {
    return
  }
  if (!Array.isArray(raw)) return
  for (const entry of raw.slice(0, 50)) {
    const productId = Number((entry as { productId?: unknown }).productId)
    const price = Number((entry as { price?: unknown }).price)
    const tier = (entry as { tier?: unknown }).tier === 'retail' ? 'retail' : 'wholesale'
    if (!Number.isFinite(productId) || !(price > 0) || price > 10_000_000) continue
    const [p] = await db.select({ unitPrice: products.unitPrice, wholesalePrice: products.wholesalePrice }).from(products).where(eq(products.id, productId)).limit(1)
    if (!p) continue
    const patch: Partial<typeof products.$inferInsert> = {}
    if (tier === 'wholesale' && !(parseFloat(p.wholesalePrice) > 0)) patch.wholesalePrice = price.toFixed(2)
    if (tier === 'retail' && !(parseFloat(p.unitPrice) > 0)) patch.unitPrice = price.toFixed(2)
    // A product with no prices at all gets both, so retail buyers aren't stuck at 0 either.
    if (!(parseFloat(p.unitPrice) > 0) && !(parseFloat(p.wholesalePrice) > 0)) {
      patch.unitPrice = price.toFixed(2)
      patch.wholesalePrice = price.toFixed(2)
    }
    if (Object.keys(patch).length) {
      await db.update(products).set({ ...patch, updatedAt: new Date() }).where(eq(products.id, productId))
    }
  }
  revalidatePath('/dashboard/products')
}

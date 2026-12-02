'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { products } from '@/lib/db/schema'
import { requireRole } from '@/lib/rbac'
import { slugify } from '@/lib/slug'
import { isTaxCode } from '@/lib/tax'

export type ProductActionState = {
  success: boolean
  message: string
}

function parseProductForm(formData: FormData) {
  const name = String(formData.get('name') ?? '').trim()
  const slug = String(formData.get('slug') ?? '').trim() || slugify(name)
  const categoryId = Number(formData.get('categoryId'))
  const description = String(formData.get('description') ?? '').trim()
  const grade = String(formData.get('grade') ?? '').trim()
  const unit = String(formData.get('unit') ?? 'kg').trim()
  const unitPrice = String(formData.get('unitPrice') ?? '0')
  const wholesalePrice = String(formData.get('wholesalePrice') ?? '0')
  const reorderLevel = String(formData.get('reorderLevel') ?? '10')
  const imageUrl = String(formData.get('imageUrl') ?? '').trim() || null
  const featured = formData.get('featured') === 'on'
  const isActive = formData.get('isActive') === 'on'
  const sortOrder = Number(formData.get('sortOrder') ?? 0)
  const taxCodeRaw = String(formData.get('taxCode') ?? '').trim()

  return {
    name,
    slug,
    categoryId: Number.isFinite(categoryId) ? categoryId : null,
    description: description || null,
    grade: grade || null,
    unit,
    unitPrice,
    wholesalePrice,
    reorderLevel,
    imageUrl,
    featured,
    isActive,
    sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0,
    taxCode: isTaxCode(taxCodeRaw) ? taxCodeRaw : null,
  }
}

export async function createProduct(
  _prev: ProductActionState,
  formData: FormData,
): Promise<ProductActionState> {
  await requireRole(['super_admin', 'inventory'])

  const data = parseProductForm(formData)
  if (!data.name) {
    return { success: false, message: 'Product name is required.' }
  }

  try {
    await db.insert(products).values({
      ...data,
      stockQty: '0',
      updatedAt: new Date(),
    })
  } catch {
    return { success: false, message: 'Could not create product. Slug may already exist.' }
  }

  revalidatePath('/dashboard/products')
  revalidatePath('/')
  redirect('/dashboard/products')
}

export async function updateProduct(
  productId: number,
  _prev: ProductActionState,
  formData: FormData,
): Promise<ProductActionState> {
  await requireRole(['super_admin', 'inventory'])

  const data = parseProductForm(formData)
  if (!data.name) {
    return { success: false, message: 'Product name is required.' }
  }

  try {
    await db
      .update(products)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(products.id, productId))
  } catch {
    return { success: false, message: 'Could not update product. Check slug uniqueness.' }
  }

  revalidatePath('/dashboard/products')
  revalidatePath(`/dashboard/products/${productId}/edit`)
  revalidatePath('/')
  return { success: true, message: 'Product updated successfully.' }
}

export async function toggleProductActive(
  productId: number,
  isActive: boolean,
): Promise<{ success: boolean; message: string }> {
  await requireRole(['super_admin', 'inventory'])
  try {
    const updated = await db
      .update(products)
      .set({ isActive, updatedAt: new Date() })
      .where(eq(products.id, productId))
      .returning({ id: products.id })
    if (updated.length === 0) return { success: false, message: 'Product not found.' }
  } catch (err) {
    console.error('toggleProductActive', err)
    return { success: false, message: 'Could not update the product. Try again.' }
  }
  revalidatePath('/dashboard/products')
  revalidatePath('/')
  revalidatePath('/produce')
  return {
    success: true,
    message: isActive ? 'Product is now live on the website' : 'Product hidden from the website',
  }
}

export async function deleteProduct(productId: number) {
  await requireRole(['super_admin'])
  await db.delete(products).where(eq(products.id, productId))
  revalidatePath('/dashboard/products')
  revalidatePath('/')
  redirect('/dashboard/products')
}

export type BulkPriceRow = { id: number; unitPrice: string; wholesalePrice: string; taxCode: string }

/** Save many product prices at once (Products → Edit prices). Only changed rows are sent. */
export async function saveProductPrices(rows: BulkPriceRow[]): Promise<ProductActionState> {
  await requireRole(['super_admin', 'inventory'])
  if (!Array.isArray(rows) || rows.length === 0) return { success: false, message: 'Nothing to save.' }
  let saved = 0
  for (const r of rows.slice(0, 500)) {
    const id = Number(r.id)
    const retail = Number(r.unitPrice)
    const wholesale = Number(r.wholesalePrice)
    if (!Number.isFinite(id) || id <= 0) continue
    if (!Number.isFinite(retail) || retail < 0 || retail > 10_000_000) return { success: false, message: 'Prices must be numbers of 0 or more.' }
    if (!Number.isFinite(wholesale) || wholesale < 0 || wholesale > 10_000_000) return { success: false, message: 'Prices must be numbers of 0 or more.' }
    await db
      .update(products)
      .set({
        unitPrice: retail.toFixed(2),
        wholesalePrice: wholesale.toFixed(2),
        taxCode: isTaxCode(r.taxCode) ? r.taxCode : null,
        updatedAt: new Date(),
      })
      .where(eq(products.id, id))
    saved++
  }
  revalidatePath('/dashboard/products')
  revalidatePath('/dashboard/products/prices')
  revalidatePath('/')
  return { success: true, message: `${saved} product${saved === 1 ? '' : 's'} updated.` }
}

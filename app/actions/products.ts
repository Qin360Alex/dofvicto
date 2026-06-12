'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { products } from '@/lib/db/schema'
import { requireRole } from '@/lib/rbac'
import { slugify } from '@/lib/slug'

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

export async function toggleProductActive(productId: number, isActive: boolean) {
  await requireRole(['super_admin', 'inventory'])
  await db
    .update(products)
    .set({ isActive, updatedAt: new Date() })
    .where(eq(products.id, productId))
  revalidatePath('/dashboard/products')
  revalidatePath('/')
}

export async function deleteProduct(productId: number) {
  await requireRole(['super_admin'])
  await db.delete(products).where(eq(products.id, productId))
  revalidatePath('/dashboard/products')
  revalidatePath('/')
  redirect('/dashboard/products')
}

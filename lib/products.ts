import { asc, desc, eq, sql, and } from 'drizzle-orm'
import { db } from '@/lib/db'
import { categories, products } from '@/lib/db/schema'
import { allProduce } from '@/lib/produce'
import type { CatalogProduct } from '@/lib/product-types'

export type { CatalogProduct, StockStatus } from '@/lib/product-types'
export { getStockStatus } from '@/lib/product-types'

function staticCatalogFallback(): CatalogProduct[] {
  return allProduce.map((item, index) => ({
    id: index + 1,
    name: item.name,
    slug: item.slug,
    description: item.tagline,
    grade: null,
    unit: 'kg',
    unitPrice: '0',
    wholesalePrice: '0',
    stockQty: '0',
    reorderLevel: '10',
    imageUrl: item.image,
    featured: index < 6,
    sortOrder: index,
    isActive: true,
    categoryName: item.category === 'fruit' ? 'Fruit' : 'Vegetable',
    categorySlug: item.category,
  }))
}

const productSelect = {
  id: products.id,
  name: products.name,
  slug: products.slug,
  description: products.description,
  grade: products.grade,
  unit: products.unit,
  unitPrice: products.unitPrice,
  wholesalePrice: products.wholesalePrice,
  stockQty: products.stockQty,
  reorderLevel: products.reorderLevel,
  imageUrl: products.imageUrl,
  featured: products.featured,
  sortOrder: products.sortOrder,
  isActive: products.isActive,
  categoryName: categories.name,
  categorySlug: categories.slug,
}

export async function getCatalogProducts(): Promise<CatalogProduct[]> {
  try {
    const rows = await db
      .select(productSelect)
      .from(products)
      .leftJoin(categories, eq(products.categoryId, categories.id))
      .where(eq(products.isActive, true))
      .orderBy(desc(products.featured), asc(products.sortOrder), asc(products.name))
    return rows.length > 0 ? rows : staticCatalogFallback()
  } catch {
    return staticCatalogFallback()
  }
}

export async function getFeaturedProducts(): Promise<CatalogProduct[]> {
  const all = await getCatalogProducts()
  const featured = all.filter((p) => p.featured)
  return featured.length > 0 ? featured : all.slice(0, 6)
}

export async function getMoreProducts(): Promise<CatalogProduct[]> {
  const all = await getCatalogProducts()
  const featured = all.filter((p) => p.featured)
  if (featured.length > 0) {
    return all.filter((p) => !p.featured)
  }
  return all.slice(6)
}

export async function getAllProductsAdmin(): Promise<CatalogProduct[]> {
  return db
    .select(productSelect)
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .orderBy(desc(products.featured), asc(products.sortOrder), asc(products.name))
}

export async function getProductById(id: number) {
  const rows = await db
    .select({
      ...productSelect,
      categoryId: products.categoryId,
      taxCode: products.taxCode,
    })
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .where(eq(products.id, id))
    .limit(1)
  return rows[0] ?? null
}

export async function getProductBySlug(slug: string): Promise<CatalogProduct | null> {
  try {
    const rows = await db
      .select(productSelect)
      .from(products)
      .leftJoin(categories, eq(products.categoryId, categories.id))
      .where(and(eq(products.slug, slug), eq(products.isActive, true)))
      .limit(1)
    if (rows[0]) return rows[0]
  } catch {
    // fall through to static catalog
  }
  return staticCatalogFallback().find((p) => p.slug === slug) ?? null
}

export type PublicCategory = {
  slug: string
  name: string
  count: number
}

export async function getPublicCategories(): Promise<PublicCategory[]> {
  const items = await getCatalogProducts()
  const map = new Map<string, { name: string; count: number }>()

  for (const item of items) {
    const slug = item.categorySlug ?? 'other'
    const name = item.categoryName ?? 'Other'
    const existing = map.get(slug)
    map.set(slug, { name, count: (existing?.count ?? 0) + 1 })
  }

  return Array.from(map.entries())
    .map(([slug, { name, count }]) => ({ slug, name, count }))
    .sort((a, b) => a.name.localeCompare(b.name))
}

export async function getCategories() {
  return db.select().from(categories).orderBy(asc(categories.name))
}

export async function getLowStockProducts(): Promise<CatalogProduct[]> {
  return db
    .select(productSelect)
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .where(
      sql`${products.isActive} = true AND ${products.stockQty}::numeric <= ${products.reorderLevel}::numeric`,
    )
    .orderBy(asc(products.stockQty))
}

export async function getProductOptions() {
  try {
    const rows = await db
      .select({ id: products.id, name: products.name, slug: products.slug })
      .from(products)
      .where(eq(products.isActive, true))
      .orderBy(asc(products.name))
    if (rows.length > 0) return rows
  } catch {
    // fall through to static list
  }
  return allProduce.map((item, index) => ({
    id: index + 1,
    name: item.name,
    slug: item.slug,
  }))
}

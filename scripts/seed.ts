import { config } from 'dotenv'
import { resolve } from 'path'

config({ path: resolve(process.cwd(), '.env.local') })

async function seed() {
  const { db, pool } = await import('../lib/db')
  const { categories, products } = await import('../lib/db/schema')
  const { allProduce } = await import('../lib/produce')
  console.log('Seeding categories…')

  await db
    .insert(categories)
    .values([
      { name: 'Fruit', slug: 'fruit', description: 'Fresh fruits' },
      { name: 'Vegetable', slug: 'vegetable', description: 'Fresh vegetables' },
    ])
    .onConflictDoNothing({ target: categories.slug })

  const categoryRows = await db.select().from(categories)
  const categoryIdBySlug = Object.fromEntries(
    categoryRows.map((row) => [row.slug, row.id]),
  )

  console.log(`Seeding ${allProduce.length} products…`)

  for (const item of allProduce) {
    const categoryId = categoryIdBySlug[item.category]
    if (!categoryId) {
      throw new Error(`Missing category for slug: ${item.category}`)
    }

    const isFeatured = ['strawberries', 'black-passion', 'yellow-passion', 'granadilla', 'tamarillo', 'habanero-chillies'].includes(item.slug)

    await db
      .insert(products)
      .values({
        name: item.name,
        slug: item.slug,
        categoryId,
        description: item.tagline,
        imageUrl: item.image,
        unit: 'kg',
        unitPrice: '0',
        wholesalePrice: '0',
        stockQty: '0',
        reorderLevel: '10',
        featured: isFeatured,
        sortOrder: isFeatured ? 0 : 10,
        isActive: true,
      })
      .onConflictDoNothing({ target: products.slug })
  }

  const productCount = await db.select().from(products)
  console.log(`Done — ${categoryRows.length} categories, ${productCount.length} products in DB.`)
  await pool.end()
}

seed().catch((error) => {
  console.error('Seed failed:', error)
  process.exit(1)
})

/**
 * Quick database health: connectivity, admin user, product count.
 * Usage: pnpm db:check
 */
import { config } from 'dotenv'
import { resolve } from 'path'
import { sql, eq } from 'drizzle-orm'

config({ path: resolve(process.cwd(), '.env.local') })

async function main() {
  const { db, pool } = await import('../lib/db')
  const { user, products, categories } = await import('../lib/db/schema')

  const adminEmail = (process.env.ADMIN_EMAIL ?? 'admin@dofvicto.co.ke').trim().toLowerCase()

  await db.execute(sql`SELECT 1`)
  console.log('Database: connected')

  const tableProbe = await db.execute(sql`
    SELECT table_name FROM information_schema.tables
    WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
    ORDER BY table_name
  `)
  const tables = (tableProbe.rows as { table_name: string }[]).map((r) => r.table_name)
  console.log(`Tables: ${tables.length} in public schema`)

  const admins = await db
    .select({ email: user.email, role: user.role, name: user.name })
    .from(user)
    .where(eq(user.role, 'super_admin'))

  const [productCount] = await db.select({ n: sql<number>`count(*)::int` }).from(products)
  const [categoryCount] = await db.select({ n: sql<number>`count(*)::int` }).from(categories)

  console.log('')
  console.log('Super admins:', admins.length || 0)
  for (const a of admins) {
    console.log(`  • ${a.email} (${a.name ?? '—'})`)
  }

  const targetAdmin = admins.find((a) => a.email.toLowerCase() === adminEmail)
  if (!targetAdmin) {
    console.log(`  ⚠ No super_admin for ADMIN_EMAIL (${adminEmail}) — run pnpm db:seed-admin`)
  }

  console.log('')
  console.log(`Categories: ${categoryCount?.n ?? 0}`)
  console.log(`Products:   ${productCount?.n ?? 0}`)

  const ok = (productCount?.n ?? 0) > 0 && admins.length > 0
  console.log('')
  console.log(ok ? 'Status: OK for dev/demo' : 'Status: needs seed (pnpm db:seed && pnpm db:seed-admin)')

  await pool.end()
  process.exitCode = ok ? 0 : 1
}

main().catch((e) => {
  console.error('db-check failed:', e instanceof Error ? e.message : e)
  process.exit(1)
})
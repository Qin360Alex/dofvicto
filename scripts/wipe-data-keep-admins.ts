/**
 * Delete all business data; keep super_admin users + their login credentials.
 *
 * Usage:
 *   pnpm db:wipe-data              # dry run (lists what would happen)
 *   pnpm db:wipe-data -- --confirm  # actually wipe
 */
import { config } from 'dotenv'
import { resolve } from 'path'
import pg from 'pg'

config({ path: resolve(process.cwd(), '.env.local') })

const confirm = process.argv.includes('--confirm')

const WIPE_SQL = `
-- Child / line tables first
DELETE FROM "invoice_items";
DELETE FROM "invoice_orders";
DELETE FROM "invoices";
DELETE FROM "order_items";
DELETE FROM "deliveries";
DELETE FROM "orders";
DELETE FROM "quotation_items";
DELETE FROM "quotations";
DELETE FROM "purchase_order_items";
DELETE FROM "purchase_orders";
DELETE FROM "payments";
DELETE FROM "expenses";
DELETE FROM "inventory_movements";
DELETE FROM "campaigns";
DELETE FROM "leads";
DELETE FROM "customers";
DELETE FROM "products";
DELETE FROM "categories";
DELETE FROM "suppliers";
DELETE FROM "marketing_media_slots";

-- Auth: drop non–super-admin users (cascade removes their sessions/accounts)
DELETE FROM "session" WHERE "userId" NOT IN (SELECT id FROM "user" WHERE role = 'super_admin');
DELETE FROM "account" WHERE "userId" NOT IN (SELECT id FROM "user" WHERE role = 'super_admin');
DELETE FROM "user" WHERE role != 'super_admin';
DELETE FROM "verification";
`

async function main() {
  const connectionString = process.env.DATABASE_URL
  if (!connectionString) throw new Error('DATABASE_URL missing in .env.local')

  const pool = new pg.Pool({ connectionString })

  const [{ count: adminCount }] = (
    await pool.query<{ count: string }>(`SELECT count(*)::text AS count FROM "user" WHERE role = 'super_admin'`)
  ).rows

  console.log(`Super admins that will be kept: ${adminCount}`)

  if (!confirm) {
    console.log('')
    console.log('Dry run only. To wipe all operational data and non-admin users, run:')
    console.log('  pnpm db:wipe-data -- --confirm')
    await pool.end()
    return
  }

  console.log('Wiping business data…')
  await pool.query('BEGIN')
  try {
    await pool.query(WIPE_SQL)
    await pool.query('COMMIT')
    console.log('Done. Super admin login(s) preserved.')
    console.log('Re-seed catalog: pnpm db:seed')
    console.log('Re-seed marketing slots (optional): pnpm db:seed-marketing')
  } catch (e) {
    await pool.query('ROLLBACK')
    throw e
  } finally {
    await pool.end()
  }
}

main().catch((e) => {
  console.error('wipe failed:', e instanceof Error ? e.message : e)
  process.exit(1)
})
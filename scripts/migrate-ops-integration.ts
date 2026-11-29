import { config } from 'dotenv'
import pg from 'pg'

config({ path: '.env.local' })

const sql = `
ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "awaitingStockConfirm" boolean DEFAULT false NOT NULL;
ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "stockDeductedAt" timestamp;

ALTER TABLE "inventory_movements" ADD COLUMN IF NOT EXISTS "orderId" integer;

ALTER TABLE "invoices" ADD COLUMN IF NOT EXISTS "lpoReference" text;
ALTER TABLE "invoices" ADD COLUMN IF NOT EXISTS "isConsolidated" boolean DEFAULT false NOT NULL;
ALTER TABLE "invoices" ALTER COLUMN "orderId" DROP NOT NULL;

CREATE TABLE IF NOT EXISTS "invoice_orders" (
  "invoiceId" integer NOT NULL,
  "orderId" integer NOT NULL,
  PRIMARY KEY ("invoiceId", "orderId"),
  UNIQUE ("orderId")
);
`

async function main() {
  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })
  await pool.query(sql)
  await pool.end()
  console.log('Ops integration columns ready (stock confirm, invoice_orders, LPO)')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
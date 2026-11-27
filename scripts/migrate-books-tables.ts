import { config } from 'dotenv'
import pg from 'pg'

config({ path: '.env.local' })

const sql = `
CREATE TABLE IF NOT EXISTS "expenses" (
  "id" serial PRIMARY KEY NOT NULL,
  "category" text NOT NULL,
  "amount" numeric(12, 2) NOT NULL,
  "description" text NOT NULL,
  "payee" text,
  "expenseDate" timestamp NOT NULL,
  "branch" text DEFAULT 'Nairobi' NOT NULL,
  "notes" text,
  "recordedBy" text NOT NULL,
  "createdAt" timestamp DEFAULT now() NOT NULL,
  "updatedAt" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "payments" (
  "id" serial PRIMARY KEY NOT NULL,
  "direction" text NOT NULL,
  "amount" numeric(12, 2) NOT NULL,
  "method" text DEFAULT 'mpesa' NOT NULL,
  "referenceType" text NOT NULL,
  "invoiceId" integer,
  "purchaseOrderId" integer,
  "expenseId" integer,
  "customerId" integer,
  "supplierId" integer,
  "payee" text,
  "notes" text,
  "paidAt" timestamp NOT NULL,
  "branch" text DEFAULT 'Nairobi' NOT NULL,
  "recordedBy" text NOT NULL,
  "createdAt" timestamp DEFAULT now() NOT NULL
);

ALTER TABLE "purchase_orders" ADD COLUMN IF NOT EXISTS "amountPaid" numeric(12, 2) DEFAULT '0' NOT NULL;
`

async function main() {
  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })
  await pool.query(sql)
  await pool.end()
  console.log('Books tables ready (expenses, payments, purchase_orders.amountPaid)')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
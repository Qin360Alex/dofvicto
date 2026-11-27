import { config } from 'dotenv'
import pg from 'pg'

config({ path: '.env.local' })

const sql = `
CREATE TABLE IF NOT EXISTS "deliveries" (
  "id" serial PRIMARY KEY NOT NULL,
  "deliveryNumber" text NOT NULL,
  "orderId" integer NOT NULL,
  "status" text DEFAULT 'scheduled' NOT NULL,
  "assignedTo" text,
  "scheduledDate" timestamp,
  "dispatchedAt" timestamp,
  "deliveredAt" timestamp,
  "deliveryAddress" text,
  "recipientPhone" text,
  "driverNotes" text,
  "proofImageUrl" text,
  "proofNotes" text,
  "branch" text DEFAULT 'Nairobi' NOT NULL,
  "createdBy" text NOT NULL,
  "createdAt" timestamp DEFAULT now() NOT NULL,
  "updatedAt" timestamp DEFAULT now() NOT NULL,
  CONSTRAINT "deliveries_deliveryNumber_unique" UNIQUE("deliveryNumber"),
  CONSTRAINT "deliveries_orderId_unique" UNIQUE("orderId")
);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'deliveries_assignedTo_user_id_fk'
  ) THEN
    ALTER TABLE "deliveries"
      ADD CONSTRAINT "deliveries_assignedTo_user_id_fk"
      FOREIGN KEY ("assignedTo") REFERENCES "user"("id") ON DELETE set null ON UPDATE no action;
  END IF;
END $$;
`

async function main() {
  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })
  await pool.query(sql)
  await pool.end()
  console.log('Deliveries table ready')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
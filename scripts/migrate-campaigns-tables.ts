import { config } from 'dotenv'
import pg from 'pg'

config({ path: '.env.local' })

const sql = `
CREATE TABLE IF NOT EXISTS "campaigns" (
  "id" serial PRIMARY KEY NOT NULL,
  "name" text NOT NULL,
  "segment" text DEFAULT 'all' NOT NULL,
  "channel" text DEFAULT 'whatsapp' NOT NULL,
  "status" text DEFAULT 'draft' NOT NULL,
  "subject" text,
  "messageTemplate" text NOT NULL,
  "startsAt" timestamp,
  "endsAt" timestamp,
  "notes" text,
  "createdBy" text NOT NULL,
  "createdAt" timestamp DEFAULT now() NOT NULL,
  "updatedAt" timestamp DEFAULT now() NOT NULL
);

ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "buyerSegment" text;
`

async function main() {
  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })
  await pool.query(sql)
  await pool.end()
  console.log('Campaigns table ready (+ leads.buyerSegment)')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
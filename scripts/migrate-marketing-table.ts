import { config } from 'dotenv'
import pg from 'pg'

config({ path: '.env.local' })

const sql = `
CREATE TABLE IF NOT EXISTS "marketing_media_slots" (
  "slot" text PRIMARY KEY NOT NULL,
  "label" text NOT NULL,
  "description" text,
  "usageHint" text,
  "mediaType" text DEFAULT 'image' NOT NULL,
  "url" text NOT NULL,
  "cloudinaryPublicId" text,
  "alt" text,
  "sortOrder" integer DEFAULT 0 NOT NULL,
  "updatedAt" timestamp DEFAULT now() NOT NULL
);
`

async function main() {
  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })
  await pool.query(sql)
  await pool.end()
  console.log('marketing_media_slots table ready')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})

/**
 * Email reliability, staff onboarding, VAT/eTIMS and invoice-delivery tables.
 * Additive and idempotent — safe to run more than once.
 *
 *   pnpm db:migrate-etims
 */
import { config } from 'dotenv'
import pg from 'pg'

config({ path: '.env.local' })

const sql = `
ALTER TABLE "user" ADD COLUMN IF NOT EXISTS "mustChangePassword" boolean DEFAULT false NOT NULL;

ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "taxCode" text;
ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "lpoReference" text;
ALTER TABLE "customers" ADD COLUMN IF NOT EXISTS "kraPin" text;

ALTER TABLE "invoices" ADD COLUMN IF NOT EXISTS "grnReference" text;
ALTER TABLE "invoices" ADD COLUMN IF NOT EXISTS "taxTotal" numeric(12, 2) DEFAULT '0' NOT NULL;
ALTER TABLE "invoices" ADD COLUMN IF NOT EXISTS "etimsStatus" text DEFAULT 'pending' NOT NULL;
ALTER TABLE "invoices" ADD COLUMN IF NOT EXISTS "etimsInvoiceNumber" text;
ALTER TABLE "invoices" ADD COLUMN IF NOT EXISTS "etimsCuSerial" text;
ALTER TABLE "invoices" ADD COLUMN IF NOT EXISTS "etimsDownloadedAt" timestamp;
ALTER TABLE "invoices" ADD COLUMN IF NOT EXISTS "etimsSignedAt" timestamp;
ALTER TABLE "invoices" ADD COLUMN IF NOT EXISTS "sentToCustomerAt" timestamp;
ALTER TABLE "invoices" ADD COLUMN IF NOT EXISTS "sentToCustomerTo" text;
ALTER TABLE "invoices" ADD COLUMN IF NOT EXISTS "lastReminderAt" timestamp;

ALTER TABLE "invoice_items" ADD COLUMN IF NOT EXISTS "productId" integer;
ALTER TABLE "invoice_items" ADD COLUMN IF NOT EXISTS "taxCode" text;
ALTER TABLE "invoice_items" ADD COLUMN IF NOT EXISTS "taxRate" numeric(5, 2) DEFAULT '0' NOT NULL;
ALTER TABLE "invoice_items" ADD COLUMN IF NOT EXISTS "taxAmount" numeric(12, 2) DEFAULT '0' NOT NULL;

CREATE TABLE IF NOT EXISTS "invoice_documents" (
  "id" serial PRIMARY KEY,
  "invoiceId" integer NOT NULL,
  "kind" text NOT NULL,
  "fileName" text NOT NULL,
  "mimeType" text NOT NULL,
  "sizeBytes" integer DEFAULT 0 NOT NULL,
  "storage" text DEFAULT 'cloudinary' NOT NULL,
  "publicId" text,
  "resourceType" text,
  "url" text,
  "reference" text,
  "uploadedBy" text NOT NULL,
  "createdAt" timestamp DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "invoice_documents_invoice_idx" ON "invoice_documents" ("invoiceId");

CREATE TABLE IF NOT EXISTS "customer_billing_profiles" (
  "customerId" integer PRIMARY KEY,
  "contactName" text,
  "toEmails" text,
  "ccEmails" text,
  "requiredDocs" text DEFAULT 'etims_invoice' NOT NULL,
  "attachSystemPdf" boolean DEFAULT false NOT NULL,
  "subjectTemplate" text,
  "bodyTemplate" text,
  "autoSend" boolean DEFAULT false NOT NULL,
  "paymentTermsDays" integer DEFAULT 0 NOT NULL,
  "overdueReminders" boolean DEFAULT false NOT NULL,
  "notes" text,
  "updatedAt" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "email_log" (
  "id" serial PRIMARY KEY,
  "kind" text NOT NULL,
  "toAddr" text NOT NULL,
  "ccAddr" text,
  "subject" text NOT NULL,
  "status" text NOT NULL,
  "provider" text,
  "error" text,
  "attempts" integer DEFAULT 1 NOT NULL,
  "relatedType" text,
  "relatedId" integer,
  "html" text,
  "textBody" text,
  "replyTo" text,
  "attachments" jsonb,
  "sentBy" text,
  "createdAt" timestamp DEFAULT now() NOT NULL,
  "updatedAt" timestamp DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "email_log_created_idx" ON "email_log" ("createdAt" DESC);
CREATE INDEX IF NOT EXISTS "email_log_related_idx" ON "email_log" ("relatedType", "relatedId");

CREATE TABLE IF NOT EXISTS "app_settings" (
  "key" text PRIMARY KEY,
  "value" jsonb NOT NULL,
  "updatedAt" timestamp DEFAULT now() NOT NULL
);

`

async function main() {
  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } })
  await pool.query(sql)
  await pool.end()
  console.log('Email log, billing profiles, invoice documents, eTIMS + VAT columns ready')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})

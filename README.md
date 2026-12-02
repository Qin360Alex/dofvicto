# DOFVICTO Fresh Produce System

Next.js application for DOFVICTO Limited — public marketing site, customer portal, and staff operations dashboard.

## Stack

- **Next.js 16** (App Router)
- **Neon Postgres** + Drizzle ORM
- **Better Auth** (staff + customer roles)
- **Cloudinary** (product and brand media)
- **Tailwind CSS 4** + shadcn/ui

## Getting started

```bash
pnpm install
cp .env.example .env.local   # fill in DATABASE_URL, auth secret, Cloudinary, email
pnpm db:push
pnpm db:seed
pnpm db:seed-admin
pnpm db:seed-marketing       # optional: upload visuals/ to Cloudinary + DB
pnpm db:migrate-etims        # email log, billing profiles, invoice documents, VAT/eTIMS columns
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Key routes

| Area | Path |
|------|------|
| Public site | `/`, `/produce`, `/about`, `/contact` |
| Customer portal | `/portal` (login required) |
| Staff dashboard | `/dashboard` |
| Brand media admin | `/dashboard/website` (super admin) |
| eTIMS queue & sending | `/dashboard/etims` |
| Buyer invoice-delivery setup | `/dashboard/customers/[id]/billing` |
| Settings (KRA PIN, VAT, payments) & email log | `/dashboard/settings`, `/dashboard/settings/email` (super admin) |
| Help centre ("Take me there" guides) | `/dashboard/help` |

## Invoices, eTIMS & email

1. **Settings** — company KRA PIN, default eTIMS tax type, Paybill/bank, CU serial; email reply-to, accounts BCC, morning digest.
2. **Per buyer** — *Invoice delivery* on the customer page: recipients, required documents (eTIMS invoice, LPO, signed delivery note, GRN, POD), subject/body templates with `{placeholders}`, payment terms, auto-send, overdue reminders.
3. **Per invoice** — download PDF (`/api/invoices/:id/pdf?etims=1`) or a ZIP + eTIMS keying CSV (`/api/invoices/bundle`), key into the eTIMS client, upload the signed PDF (single or bulk, matched by file name), attach other documents, send. Every email is written to `email_log` and can be retried.
4. **Automation** — the Netlify scheduled function `netlify/functions/daily-automation.mjs` calls `/api/cron/daily` at 07:00 Nairobi (set `CRON_SECRET` in Netlify env vars).

Documents are stored on Cloudinary as `authenticated` raw files and are only served through `/api/documents/:id` after a role check.

## Staff accounts

Super Admins add staff on **Team**. The new person is emailed a temporary password and must choose their own at first sign-in (`/change-password`); until then the dashboard and APIs are locked. **Reset password** issues a new temporary password and signs them out everywhere.

## Scripts

- `pnpm build` — production build
- `pnpm db:seed-marketing` — sync `visuals/` assets to Cloudinary and `marketing_media_slots`
- `pnpm db:migrate-etims` — additive migration for email/eTIMS/billing (safe to re-run)

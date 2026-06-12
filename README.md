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

## Scripts

- `pnpm build` — production build
- `pnpm db:seed-marketing` — sync `visuals/` assets to Cloudinary and `marketing_media_slots`

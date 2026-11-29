# DOFVICTO — Implementation Phases

> Living roadmap. Update status as each slice ships.

---

## Phase 1 — Foundation + Brand ✅ DONE

**Goal:** Public face of the business — trustworthy, fast, mobile-first.

| Item | Status |
|------|--------|
| DOFVICTO green design system (Tailwind + shadcn) | ✅ |
| Marketing homepage (hero, pillars, catalog, about, quote) | ✅ |
| Site header/footer, WhatsApp FAB | ✅ |
| Static produce catalog (`lib/produce.ts`) | ✅ |
| Quote form UI (server action) | ✅ |
| Neon Postgres + Drizzle schema (auth + products + inventory tables) | ✅ |
| DB seed — 2 categories, 12 products | ✅ |
| `.env.local` / `db:setup` scripts | ✅ |
| Produce product images in `public/produce/` | ⬜ Optional — Cloudinary + branded SVG fallback |
| Quote form persists to DB (`leads` table) | ✅ |

---

## Phase 2 — Auth + RBAC ✅ DONE

**Goal:** Staff can log in; every route is role-gated.

| Item | Status |
|------|--------|
| Better Auth server config (email/password, 7-day sessions) | ✅ |
| Auth API route (`/api/auth/[...all]`) | ✅ |
| `user.role` column in schema | ✅ |
| Auth client exports (`signIn`, `signUp`, `useSession`) | ✅ |
| Login page (`/login`) — split-screen staff portal UI | ✅ |
| Super Admin seed script (`pnpm db:seed-admin`) | ✅ |
| `middleware.ts` route protection | ✅ |
| RBAC helpers (`requireRole`, role → dashboard nav) | ✅ |
| Dashboard layout shell (`/dashboard`) | ✅ |
| User management (`/dashboard/users`) | ✅ |
| Staff Portal link on public header | ✅ |

---

## Phase 3 — Products + Inventory ✅ DONE

**Goal:** Single source of truth for catalog and stock.

| Item | Status |
|------|--------|
| `categories`, `products`, `inventory_movements` tables | ✅ |
| `wholesalePrice`, `featured`, `sortOrder` columns | ✅ |
| Admin product CRUD (`/dashboard/products`) | ✅ |
| Public catalog reads from DB | ✅ |
| Cloudinary image upload (`/api/upload`, `CLOUDINARY_ROOT_FOLDER`, upload preset) | ✅ |
| Record stock movements (purchase, sale, adjustment, waste, transfer) | ✅ |
| Auto-update `stockQty` from ledger | ✅ |
| Low-stock alerts on dashboard + inventory page | ✅ |
| Wholesale / retail price fields | ✅ |
| Produce images in `public/produce/` | ⬜ Use Cloudinary or upload via admin |

---

## Phase 4 — Suppliers + Procurement ✅ DONE (Sprint 5)

**Goal:** Farm-to-shelf traceability.

| Item | Status |
|------|--------|
| `suppliers` table | ✅ |
| `purchase_orders` + `purchase_order_items` tables | ✅ |
| Supplier CRUD (`/dashboard/procurement/suppliers`) | ✅ |
| PO workflow: draft → approved → sent → received | ✅ |
| Receive stock → auto inventory movement | ✅ |

---

## Phase 5 — Customers (CRM) + Sales ✅ DONE (Sprint 3–4)

**Goal:** Quote → order → invoice lifecycle.

| Item | Status |
|------|--------|
| `leads` table (website quote form → CRM) | ✅ |
| Lead pipeline UI (`/dashboard/leads` — kanban + list) | ✅ |
| Manual lead entry + assignment + notes | ✅ |
| Won → auto-create `customers` record | ✅ |
| `customers` table (segments: retail, wholesale, hotel, export…) | ✅ |
| Customer CRUD (`/dashboard/customers`) | ✅ |
| Gmail + Mailjet email (branded templates) | ✅ Primary/fallback via env |
| `quotations` + `quotation_items` | ✅ |
| `orders` + `order_items` + lifecycle statuses | ✅ |
| `invoices` / receipts | ✅ |
| Sales officer dashboard (overview stats) | ✅ |
| Customer portal (browse, order, track) | ✅ `/portal` |

---

## Phase 5B — Customer Experience & Public Marketing ✅ DONE *(before Sprint 6)*

**Goal:** Turn the public site from a single scroll page into a credible, multi-page customer journey — better UI, marketing, and communications — while the admin stack keeps shipping.

**Why now:** Admin/ops (Sprints 1–5) is largely built. Buyers still see one long homepage, product cards with no detail pages, and a bare `/portal` that most visitors cannot use without staff setup. Marketing and trust lag behind the backend.

### Current state (audit)

| Area | What exists today | Customer gap |
|------|-------------------|--------------|
| **Public site** | Single page `/` — hero, pillars, catalog grid, about, quote form | No dedicated URLs; feels like one landing page, not a business site |
| **Catalog** | DB-backed grid, stock badges, prices on cards | No `/produce` browse, filters, or `/produce/[slug]` product detail |
| **Quote / leads** | Form → CRM + optional email | Works; buried at bottom of long scroll; no segment-specific CTAs |
| **Contact** | Footer + phone + WhatsApp FAB | No `/contact` page, map, hours, or FAQ |
| **Customer portal** | `/portal` catalog + place order + track orders | Login-only; account must be linked by staff; UI is functional not premium |
| **Auth for buyers** | `/login` styled as staff portal | No clear “Customer login” or self-serve registration path |
| **Marketing** | One hero, value pillars, about block | No testimonials, case studies, export/wholesale pages, or segment landing pages |
| **Communications** | Gmail/Mailjet on quote + order events | No public-facing “what happens next”, no quote status lookup for guests |
| **SEO / share** | Homepage metadata only | No per-product or per-page titles for Google / WhatsApp link previews |

### Target customer journeys

```text
Visitor (retail / hotel / exporter)
  → Land on segment page or /produce
  → Browse product detail + availability
  → Request quote OR WhatsApp OR (future) quick guest checkout
  → Branded email confirmation + sales follow-up (already wired)

Registered customer (B2B)
  → /login or /portal with clear customer entry
  → Catalog → repeat order → track status + invoices (read-only)
  → Email on every status change (already wired)
```

### Planned slices (Sprint 5B)

#### 5B.1 — Public site architecture & navigation
| Item | Status |
|------|--------|
| Shared marketing layout (header/footer across pages) | ✅ |
| `/produce` — full catalog with category filters & search | ✅ |
| `/produce/[slug]` — product detail (image, grade, unit, stock, CTA) | ✅ |
| `/about` — story, team, farm sourcing (migrate from homepage section) | ✅ |
| `/contact` — form, phones, email, WhatsApp, location | ✅ |
| Homepage refactor — hero + highlights that link out to pages (not one scroll) | ✅ |
| Footer + header nav updated (Produce, Wholesale, Contact, Customer Portal) | ✅ |
| Dual pricing UI — retail + wholesale + “price on request” on cards & detail | ✅ |

#### 5B.2 — Marketing & trust
| Item | Status |
|------|--------|
| `/wholesale` — hotels, restaurants, supermarkets (segment copy + CTA) | ✅ |
| `/export` — export buyers, grades, compliance teaser | ✅ |
| Social proof block — testimonials / client logos / stats | ✅ |
| “How it works” — quote → confirm → deliver (3–4 steps) | ✅ |
| FAQ section (`/faq` + accordion on contact) | ✅ |
| Premium imagery — Cloudinary hero + product photos sitewide | ✅ |
| Real packhouse / operations photos (`visuals/` → Cloudinary + DB) | ✅ |
| Brand hero film (`dofvicFilm.mp4` on Cloudinary) | ✅ |
| Swappable logo sitewide (header, footer, portal, dashboard) | ✅ |
| Admin **Website & brand media** (`/dashboard/website`) — upload + alt text per slot | ✅ |
| Version-busted CDN URLs — admin replace invalidates Cloudinary + Next.js cache instantly | ✅ |
| Portal catalog uses same `ProduceCard` as public site | ✅ |
| Seed script `pnpm db:seed-marketing` (visuals → `public/brand/` + Cloudinary) | ✅ |

#### 5B.3 — Communications & conversion
| Item | Status |
|------|--------|
| Quote form on `/contact` + product detail (“Quote this item”) | ✅ |
| Post-submit page — `/contact/thank-you` + what happens next | ✅ |
| Prominent WhatsApp CTAs per page (not only FAB) | ✅ |
| Customer portal entry — login Staff / Customer tabs | ✅ |
| Customer self-registration request | ⏭️ Deferred *(staff-only provisioning)* |
| Portal UI refresh — match marketing brand, order timeline, invoice view | ✅ |

#### 5B.4 — Portal depth (registered buyers)
| Item | Status |
|------|--------|
| `/portal` dashboard — welcome, recent orders, reorder shortcut | ✅ |
| `/portal/catalog` — branded catalog (moved from root) | ✅ |
| `/portal/orders` — status timeline on detail page | ✅ |
| `/portal/invoices` — read-only list + detail + email sales | ✅ |
| `/portal/account` — profile, delivery location | ✅ |
| Sales onboarding checklist (`userId` link) | ✅ *(see below)* |

#### Customer portal onboarding (sales checklist)

1. Create or convert lead → **Customer** in dashboard (`/dashboard/customers`).
2. Create user with role **customer** (`/dashboard/users`) — share credentials securely.
3. Edit customer → link **userId** to the new user account.
4. Customer signs in via **Customer** tab at `/login` → lands on `/portal` dashboard.
5. Optional: set segment (wholesale, hotel, etc.) and delivery **location** on customer record.

### Success criteria (Phase 5B done when…)

- A new visitor can browse **multiple pages** without scrolling one screen for minutes.
- Every catalog item has a **shareable product URL**.
- **Wholesale / export** buyers see copy aimed at them, not only retail.
- **Customer portal** is discoverable from the public header and feels like part of the same brand.
- Quote → email → CRM path remains intact (no regression).

### Explicitly after Phase 5B

- Phase 5C — Communicating UI (segment-first marketing)
- Sprint 6 (deliveries + admin reports) — internal ops
- Phase 7 — campaigns, WhatsApp API automation
- M-Pesa, PWA, export docs — Phase 8

---

## Phase 5C — Communicating UI ✅ DONE

**Goal:** Visitors immediately understand who DOFVICTO serves, trust the operation, and convert with less friction.

| Slice | Item | Status |
|-------|------|--------|
| **5C.1** | Segment-first homepage — hero chooser (Retail / Wholesale / Export) | ✅ |
| **5C.1** | Shorter homepage (featured → farm media → how it works → ops → trust → CTA) | ✅ |
| **5C.1** | `/retail` page — home buyers & small shops | ✅ |
| **5C.2** | Richer testimonials with segment badges | ✅ |
| **5C.2** | “Trusted by” buyer-type strip | ✅ |
| **5C.2** | Operations gallery proof captions | ✅ |
| **5C.2** | Live trust stats from catalog (product count, in-stock) | ✅ |
| **Fallbacks** | Branded `placeholder-produce.svg` for missing product images | ✅ |
| **5C.3** | Product detail storytelling (ideal for, seasonality, storage) | ✅ |
| **5C.3** | Category intros on catalog filter (fruit / vegetable) | ✅ |
| **5C.4** | Contact upgrade — hours, delivery zones, embedded map | ✅ |
| **5C.5** | Scroll-reveal motion (respects `prefers-reduced-motion`) | ✅ |
| **5C.6** | Quote form buyer-segment field → prefixed in lead message | ✅ |
| **5C.7** | Nav: Retail + FAQ in header; `/retail` in sitemap | ✅ |
| **5C.7** | Removed dead `about-section.tsx`, `produce-catalog.tsx` | ✅ |

**Key files:** `lib/site-contact.ts`, `lib/content/trust.ts`, `lib/product-story.ts`, `components/marketing/segment-chooser.tsx`, `app/(marketing)/retail/page.tsx`

---

## Phase 6 — Books (Finance) ✅ MVP

**Nairobi single branch** — all expenses and payments tagged `Nairobi`.

| Item | Status |
|------|--------|
| F0 — One login, role-based redirect | ✅ |
| F1 — Expenses + payments tables | ✅ |
| F1 — Invoice / PO payments wired to ledger | ✅ |
| F2 — Books overview (cash in/out, AR, AP, margin est.) | ✅ |
| F2 — AR / AP screens | ✅ |
| F3 — CSV exports (expenses, payments, AR, AP) | ✅ |
| Nav — Books section in dashboard | ✅ |
| Migrate — `pnpm db:migrate-books` or `pnpm db:push` | ✅ |

Route: `/dashboard/books` (+ expenses, payments, ar, ap, reports)

---

## Phase 6b — Deliveries + Reports ✅ DONE (MVP)

**Goal:** Fulfillment visibility + management decisions.

| Item | Status |
|------|--------|
| `deliveries` table + driver assignment | ✅ `pnpm db:migrate-deliveries` |
| Delivery status workflow + proof of delivery (photo URL) | ✅ `/dashboard/deliveries` |
| Sales / inventory / procurement / marketing dashboards | ✅ `/dashboard/reports` KPIs |
| Export-ready reports (CSV/PDF) | ✅ `/api/reports/export` (CSV); PDF ⬜ |

---

## Phase 6c — Connected operations ✅ DONE

**Goal:** Order → delivery → stock → invoice on one cash-on-delivery rail (no credit).

| Item | Status |
|------|--------|
| Auto-schedule delivery when order confirmed (+ manual reschedule + emails) | ✅ `lib/delivery-schedule.ts` |
| Stock deduct **after** delivery with staff confirm + reminder email | ✅ `lib/order-stock.ts` · Overview queue |
| One invoice per order + **consolidated** multi-order / LPO | ✅ `/dashboard/invoices/consolidate` |
| Pay on delivery policy on invoices & notes | ✅ `CASH_ONLY_POLICY` |
| Sidebar regroup: Today · Sell · Fulfil · Money · Stock · Manage (section colours, mobile tab bar) | ✅ `lib/dashboard-nav.ts` |
| DB migrate | ✅ `pnpm db:migrate-ops` (`invoice_orders`, stock flags) |
| Lead **won** → customer segment from `buyerSegment` | ✅ |

---

## Phase 7 — Marketing + WhatsApp ✅ MVP

**Goal:** Leads don't die in a notebook.

| Item | Status |
|------|--------|
| Lead pipeline UI (New → Interested → Quoted → Won/Lost) | ✅ `/dashboard/leads` |
| Campaign records + segmentation | ✅ `/dashboard/campaigns` + `pnpm db:migrate-campaigns` |
| WhatsApp deep links (current) | ✅ Lead follow-up + per-contact campaign `wa.me` |
| WhatsApp Business API / automated notifications | ⬜ (deferred) |
| Email on new lead / low stock | ✅ Lead mail + low-stock alert on reorder breach |
| Delivery POD photo upload | ✅ `/api/upload/delivery` → Cloudinary |

---

## Phase 8 — Future (post-MVP) ⬜

- AI demand forecasting
- Price recommendation engine
- Export documentation (phytosanitary, packing lists)
- Mobile app / PWA for delivery officers
- M-Pesa payment integration

---

## Recommended build order (updated)

```
DONE:  Phases 1–5 + 5B + 5C (admin + CRM + public marketing)
DONE:  Phase 6 + 6b + **6c** (deliveries, reports, connected ops)
NEXT:  Phase 7 polish · WhatsApp API · M-Pesa (when ready)
```

**Rationale:** Backend can run orders today, but buyers still experience a single marketing page. Phase 5B closes the gap between operational power and what customers see — without blocking delivery/reporting work afterward.

**Suggested 5B sequence:** 5B.1 (pages + catalog) → 5B.2 (marketing) → 5B.3 (comms + login) → 5B.4 (portal polish).

**Critical path (customer):** Homepage → `/produce` → product detail → quote → email/CRM → (optional) portal account → repeat orders.

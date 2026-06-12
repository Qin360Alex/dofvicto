What DOFVICTO actually needs is a **Fresh Produce Supply Chain Management Platform** that combines:

1. Inventory Management
2. Procurement Management
3. Customer Relationship Management (CRM)
4. Sales & Orders
5. Delivery Tracking
6. Marketing & Lead Generation
7. Financial Reporting
8. Export Management

This makes the business scalable from local deliveries in Kenya to regional and international exports.

---

# DOFVICTO LIMITED

# Fresh Produce Management & Marketing System

## Project Planning Document

---

# 1. PROJECT OVERVIEW

## Project Name

**DOFVICTO Fresh Produce Supply Chain Management System**

## Objective

To develop a centralized web-based platform that enables DOFVICTO Limited to:

- Manage fresh produce inventory
- Track produce from farm to customer
- Handle procurement from trusted farmers
- Process customer orders
- Manage deliveries
- Market products online
- Generate business reports
- Improve customer acquisition and retention

---

# 2. BUSINESS PROBLEM

Currently fresh produce businesses face challenges such as:

### Inventory Challenges

- Unknown stock levels
- Product wastage
- Expired produce
- Poor forecasting

### Procurement Challenges

- Difficulty tracking suppliers
- Lack of supplier performance data
- No purchase history

### Sales Challenges

- Manual order processing
- Poor customer tracking
- Lost sales opportunities

### Marketing Challenges

- No lead management
- No customer segmentation
- No automated promotions

### Delivery Challenges

- No route management
- Poor delivery visibility
- Difficult tracking of completed deliveries

---

# 3. SYSTEM GOALS

The platform should help DOFVICTO:

### Increase Sales

- Online ordering
- Faster quotation generation
- Better customer follow-up

### Reduce Waste

- Expiry tracking
- Stock alerts
- Demand forecasting

### Improve Procurement

- Supplier performance tracking
- Purchase order management

### Improve Customer Experience

- Delivery tracking
- Faster order fulfillment

### Support Growth

- Retail customers
- Wholesale buyers
- Export customers

---

# 4. USER ROLES

## Super Admin

Owner of the business.

Can:

- Manage users
- View reports
- Manage inventory
- Approve purchases
- Approve deliveries
- Manage marketing campaigns

---

## Inventory Officer

Can:

- Add stock
- Update stock
- Record losses
- Track expiry

---

## Procurement Officer

Can:

- Register suppliers
- Create purchase orders
- Receive stock

---

## Sales Officer

Can:

- Create quotations
- Create orders
- Manage customers

---

## Delivery Officer

Can:

- View assigned deliveries
- Update delivery status
- Upload proof of delivery

---

## Customer

Can:

- Browse products
- Place orders
- Track deliveries

---

# 5. CORE SYSTEM MODULES

---

# MODULE 1

## Product Management

### Features

Add products

Examples:

- Strawberries
- Yellow Passion
- Black Passion
- Granadilla
- Tamarillo
- Habanero Chilli
- Cabbage
- Broccoli
- Cauliflower

### Product Fields

```text
Product Name
Category
Description
Unit
Image
Price
Wholesale Price
Stock Quantity
Minimum Stock
Status
```

---

# MODULE 2

## Inventory Management

### Features

Track:

- Available stock
- Reserved stock
- Damaged stock
- Expired stock

### Alerts

- Low stock alerts
- Out of stock alerts
- Expiry alerts

### Stock Movements

```text
Purchase Received
Sale Made
Stock Adjustment
Waste Recorded
Transfer
```

---

# MODULE 3

## Supplier Management

### Supplier Profile

```text
Farmer Name
Farm Name
Location
Phone Number
Email
Products Supplied
Rating
```

### Features

- Supplier registration
- Purchase history
- Supplier performance reports

---

# MODULE 4

## Procurement Management

### Purchase Workflow

```text
Need Stock
↓
Create Purchase Request
↓
Approve Purchase
↓
Send Purchase Order
↓
Receive Produce
↓
Update Inventory
```

### Features

- Purchase orders
- Receiving notes
- Supplier invoices

---

# MODULE 5

## Customer Management (CRM)

### Customer Types

- Retail
- Wholesale
- Hotels
- Restaurants
- Supermarkets
- Export Buyers

### Customer Data

```text
Name
Business Name
Phone
Email
Location
Purchase History
```

### Features

- Customer segmentation
- Follow-up reminders
- Customer lifetime value

---

# MODULE 6

## Sales Management

### Features

- Quotations
- Orders
- Invoices
- Receipts

### Order Lifecycle

```text
Draft
Confirmed
Packed
Dispatched
Delivered
Completed
```

---

# MODULE 7

## Delivery Management

### Features

- Delivery scheduling
- Driver assignment
- Vehicle management
- Route planning

### Delivery Status

```text
Pending
Assigned
In Transit
Delivered
Failed
```

### Delivery Proof

- Photo
- Signature
- GPS Location

---

# MODULE 8

## Marketing Module

This is where most produce companies fail.

### Lead Management

Capture leads from:

- Website
- Facebook
- Instagram
- WhatsApp
- Trade fairs

### Lead Pipeline

```text
New Lead
Interested
Quoted
Negotiating
Won
Lost
```

---

### Campaign Management

Send:

- Product availability alerts
- Weekly offers
- Seasonal promotions

Through:

- WhatsApp
- Email
- SMS

---

### Customer Segmentation

Example:

```text
Hotels
Restaurants
Exporters
Retail Buyers
```

Each group receives targeted promotions.

---

# MODULE 9

## Website Integration

Public website should display:

### Product Catalog

- Images
- Prices
- Availability

### Request Quotation

Customer submits inquiry.

### Contact Forms

Automatically become CRM leads.

### WhatsApp Integration

One-click ordering.

---

# MODULE 10

## Reporting & Analytics

---

### Sales Dashboard

Shows:

```text
Daily Sales
Weekly Sales
Monthly Sales
Top Customers
Top Products
```

---

### Inventory Dashboard

Shows:

```text
Current Stock
Low Stock
Expiring Stock
Damaged Stock
```

---

### Procurement Dashboard

Shows:

```text
Supplier Performance
Purchases by Month
Cost Trends
```

---

### Marketing Dashboard

Shows:

```text
New Leads
Conversion Rate
Campaign Performance
```

---

# 6. FUTURE AI FEATURES

Phase 2 can introduce AI.

---

## Demand Forecasting

Predict:

```text
Expected Strawberry Demand
Expected Passion Fruit Demand
```

Based on:

- Historical sales
- Weather
- Seasons

---

## Price Recommendation Engine

Suggest:

```text
Selling Price
Wholesale Price
Export Price
```

---

## Customer Recommendation Engine

Suggest:

```text
Customers likely to buy
Customers at risk of leaving
```

---

# 7. TECHNOLOGY STACK (as built)

> Updated to match the actual codebase — March 2026.

### Frontend

- **Next.js 16** (App Router, React Server Components, Server Actions)
- **React 19**
- **TypeScript**
- **Tailwind CSS 4**
- **shadcn/ui** + Lucide icons
- **Sonner** (toast notifications)

### Backend (unified in Next.js — no separate Express/NestJS server)

- **Next.js API routes** + **Server Actions** for mutations
- **Drizzle ORM** for type-safe queries
- **pg** (node-postgres) connection pool

### Database

- **PostgreSQL** on **Neon** (serverless, pooled connection)
- Schema + migrations via **drizzle-kit** (`pnpm db:push`, `pnpm db:generate`, `pnpm db:seed`)

### Authentication

- **Better Auth** (email/password, session cookies — not hand-rolled JWT)
- **RBAC** via `user.role` column: `super_admin | inventory | procurement | sales | delivery | customer`
- Env: `BETTER_AUTH_URL`, `BETTER_AUTH_SECRET`, `DATABASE_URL`

### Storage (planned)

- **Cloudinary** for product images and delivery proof photos

### Messaging (planned)

- WhatsApp Business API
- Email (Resend or similar)
- SMS (Africa's Talking or similar — Kenya market)

### Deployment

- **Vercel** for the Next.js app (linked via v0)
- **Neon** for Postgres
- Optional later: Contabo VPS + Docker if self-hosting is preferred

### Dev tooling

- **pnpm** package manager
- Scripts: `dev`, `build`, `db:setup`, `db:studio`

---

# 8. CURRENT IMPLEMENTATION STATUS

See **`org.md`** for the live checklist. Summary:

| Area | Status |
|------|--------|
| Marketing homepage | ✅ Live |
| Design system | ✅ Done |
| DB schema (auth + products + inventory ledger) | ✅ Migrated + seeded |
| Better Auth backend | ✅ Wired |
| Staff login + dashboard shell | ✅ Sprint 1 |
| Product CRUD + inventory ledger | ✅ Sprint 2 |
| DB-backed catalog on public site | ✅ Live from Neon |
| Admin dashboard (leads, orders…) | ⬜ Sprint 3+ |
| Quote form → CRM leads | ⬜ Console log only |
| Procurement, sales, delivery, reports | ⬜ Not started |

**Key gap today:** Foundation is solid, but the operational system (login, dashboards, workflows) does not exist yet.

---

# 9. PHASED IMPLEMENTATION ROADMAP

Aligned with `org.md`. Durations are realistic for focused build sprints.

### Sprint 1 — Auth + Admin Shell (Week 1)

- Login / signup pages
- Super Admin seed
- `middleware.ts` + RBAC guards
- Dashboard layout (sidebar, role-based nav)

### Sprint 2 — Products + Inventory (Weeks 2–3)

- Admin product CRUD + Cloudinary uploads
- Public catalog reads from DB
- Stock movement ledger + low-stock alerts
- Add produce images to `public/produce/` or Cloudinary

### Sprint 3 — Leads + CRM foundation (Week 4) ✅

- `leads` table — wire quote form ✅
- Lead pipeline UI for sales (`/dashboard/leads`) ✅
- `customers` table + basic CRM (`/dashboard/customers`) ✅
- Won leads auto-create customer records ✅
- Gmail + Mailjet branded email (quotes, leads, staff, sales docs) ✅

### Sprint 4 — Sales + Orders (Weeks 5–6) ✅

- Quotations → orders → invoices ✅
- Order lifecycle statuses ✅
- Customer portal (browse + order) ✅ `/portal`
- Email on quotation, order status, invoice ✅

### Sprint 5 — Procurement (Week 7) ✅

- Suppliers + purchase orders ✅
- Receive stock → auto inventory update ✅
- `/dashboard/procurement` — PO pipeline + supplier registry ✅

### Sprint 6 — Deliveries + Reports (Week 8)

- Delivery scheduling + proof of delivery
- Management dashboards (sales, inventory, leads)

### Sprint 7 — Marketing automation (Weeks 9–10)

- Campaigns + segmentation
- Email/WhatsApp notifications on key events

### Future

- AI forecasting, export docs, M-Pesa, mobile PWA

**Total MVP estimate: ~8–10 weeks** to a system DOFVICTO can run daily operations on.

---

# Expected End Result

DOFVICTO will have a complete digital ecosystem where:

```text
Farmers Supply Produce
          ↓
Inventory Receives Stock
          ↓
Marketing Generates Leads
          ↓
Customers Place Orders
          ↓
Sales Creates Invoices
          ↓
Delivery Sends Produce
          ↓
Reports Measure Performance
          ↓
Management Makes Decisions
```

This transforms DOFVICTO from a simple produce supplier into a data-driven agricultural distribution company capable of serving local supermarkets, hotels, restaurants, wholesalers, and export markets from a single platform.

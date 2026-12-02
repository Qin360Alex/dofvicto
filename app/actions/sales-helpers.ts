'use server'

import { revalidatePath } from 'next/cache'
import { and, desc, eq, inArray, ne } from 'drizzle-orm'
import { db } from '@/lib/db'
import { customers, orderItems, orders, purchaseOrderItems, purchaseOrders, suppliers } from '@/lib/db/schema'
import { getBillingProfile } from '@/lib/billing-profiles'
import { DOCUMENT_KIND_INFO } from '@/lib/billing-types'
import { CUSTOMER_SEGMENTS, type CustomerSegment } from '@/lib/customer-types'
import { requireRole } from '@/lib/rbac'

export type PriceMemory = Record<number, { price: string; at: string; ref: string }>

export type RepeatLine = { productId: number | null; description: string; quantity: string; unit: string; unitPrice: string }

export type CustomerSalesContext = {
  lastPrices: PriceMemory
  lastOrder: { id: number; orderNumber: string; createdAt: string; total: string; lines: RepeatLine[] } | null
  location: string | null
  paymentTermsDays: number
  requiredDocs: string[]
  orderCount: number
}

/** What the order/quote form needs the moment a customer is picked. */
export async function getCustomerSalesContext(customerId: number): Promise<CustomerSalesContext | null> {
  await requireRole(['super_admin', 'sales'])
  if (!Number.isFinite(customerId) || customerId <= 0) return null
  const [c] = await db.select({ location: customers.location }).from(customers).where(eq(customers.id, customerId)).limit(1)
  if (!c) return null

  const recentOrders = await db
    .select({ id: orders.id, orderNumber: orders.orderNumber, createdAt: orders.createdAt, total: orders.total })
    .from(orders)
    .where(and(eq(orders.customerId, customerId), ne(orders.status, 'cancelled')))
    .orderBy(desc(orders.createdAt))
    .limit(25)

  const lastPrices: PriceMemory = {}
  let lastOrder: CustomerSalesContext['lastOrder'] = null
  if (recentOrders.length) {
    const lines = await db
      .select()
      .from(orderItems)
      .where(inArray(orderItems.orderId, recentOrders.map((o) => o.id)))
    const byOrder = new Map(recentOrders.map((o) => [o.id, o]))
    // newest order first → first price seen per product wins
    const sorted = [...lines].sort((a, b) => (byOrder.get(b.orderId)!.createdAt.getTime() - byOrder.get(a.orderId)!.createdAt.getTime()) || b.id - a.id)
    for (const l of sorted) {
      if (l.productId == null || lastPrices[l.productId] || !(parseFloat(l.unitPrice) > 0)) continue
      const o = byOrder.get(l.orderId)!
      lastPrices[l.productId] = { price: l.unitPrice, at: o.createdAt.toISOString(), ref: o.orderNumber }
    }
    const first = recentOrders[0]!
    lastOrder = {
      id: first.id,
      orderNumber: first.orderNumber,
      createdAt: first.createdAt.toISOString(),
      total: first.total,
      lines: lines
        .filter((l) => l.orderId === first.id)
        .sort((a, b) => a.id - b.id)
        .map((l) => ({ productId: l.productId, description: l.description, quantity: l.quantity, unit: l.unit, unitPrice: l.unitPrice })),
    }
  }

  const profile = await getBillingProfile(customerId)
  return {
    lastPrices,
    lastOrder,
    location: c.location,
    paymentTermsDays: profile.paymentTermsDays,
    requiredDocs: profile.configured ? profile.requiredDocs.map((k) => DOCUMENT_KIND_INFO[k].short) : [],
    orderCount: recentOrders.length,
  }
}

export type SupplierBuyingContext = {
  lastCosts: PriceMemory
  lastPo: { id: number; poNumber: string; createdAt: string; lines: RepeatLine[] } | null
}

export async function getSupplierBuyingContext(supplierId: number): Promise<SupplierBuyingContext | null> {
  await requireRole(['super_admin', 'procurement'])
  if (!Number.isFinite(supplierId) || supplierId <= 0) return null
  const pos = await db
    .select({ id: purchaseOrders.id, poNumber: purchaseOrders.poNumber, createdAt: purchaseOrders.createdAt })
    .from(purchaseOrders)
    .where(and(eq(purchaseOrders.supplierId, supplierId), ne(purchaseOrders.status, 'cancelled')))
    .orderBy(desc(purchaseOrders.createdAt))
    .limit(20)
  if (!pos.length) return { lastCosts: {}, lastPo: null }
  const lines = await db.select().from(purchaseOrderItems).where(inArray(purchaseOrderItems.purchaseOrderId, pos.map((p) => p.id)))
  const byPo = new Map(pos.map((p) => [p.id, p]))
  const lastCosts: PriceMemory = {}
  const sorted = [...lines].sort((a, b) => byPo.get(b.purchaseOrderId)!.createdAt.getTime() - byPo.get(a.purchaseOrderId)!.createdAt.getTime())
  for (const l of sorted) {
    if (l.productId == null || lastCosts[l.productId] || !(parseFloat(l.unitCost) > 0)) continue
    const p = byPo.get(l.purchaseOrderId)!
    lastCosts[l.productId] = { price: l.unitCost, at: p.createdAt.toISOString(), ref: p.poNumber }
  }
  const first = pos[0]!
  return {
    lastCosts,
    lastPo: {
      id: first.id,
      poNumber: first.poNumber,
      createdAt: first.createdAt.toISOString(),
      lines: lines
        .filter((l) => l.purchaseOrderId === first.id)
        .map((l) => ({ productId: l.productId, description: l.description, quantity: l.quantity, unit: l.unit, unitPrice: l.unitCost })),
    },
  }
}

export type QuickCustomerResult =
  | { ok: true; customer: { id: number; name: string; segment: string; location: string | null } }
  | { ok: false; message: string }

/** Add a buyer without leaving the order form. */
export async function quickCreateCustomer(input: {
  name: string
  businessName?: string
  phone: string
  email?: string
  location?: string
  segment?: string
}): Promise<QuickCustomerResult> {
  await requireRole(['super_admin', 'sales'])
  const name = input.name?.trim().slice(0, 120)
  const phone = input.phone?.trim().slice(0, 40)
  if (!name || !phone) return { ok: false, message: 'Name and phone are required.' }
  const email = input.email?.trim().toLowerCase().slice(0, 120) || null
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, message: 'That email address is not valid.' }
  const segment = (CUSTOMER_SEGMENTS as readonly string[]).includes(input.segment ?? '') ? (input.segment as CustomerSegment) : 'wholesale'
  const dupe = await db.select({ id: customers.id }).from(customers).where(eq(customers.phone, phone)).limit(1)
  if (dupe.length) return { ok: false, message: 'A customer with this phone number already exists — pick them from the list.' }
  const [row] = await db
    .insert(customers)
    .values({
      name,
      businessName: input.businessName?.trim().slice(0, 120) || null,
      phone,
      email,
      location: input.location?.trim().slice(0, 200) || null,
      segment,
    })
    .returning({ id: customers.id, name: customers.name, businessName: customers.businessName, segment: customers.segment, location: customers.location })
  revalidatePath('/dashboard/customers')
  return { ok: true, customer: { id: row!.id, name: row!.businessName ? `${row!.businessName} (${row!.name})` : row!.name, segment: row!.segment, location: row!.location } }
}

export type QuickSupplierResult = { ok: true; supplier: { id: number; name: string } } | { ok: false; message: string }

export async function quickCreateSupplier(input: { name: string; phone: string; farmName?: string; location?: string }): Promise<QuickSupplierResult> {
  await requireRole(['super_admin', 'procurement'])
  const name = input.name?.trim().slice(0, 120)
  const phone = input.phone?.trim().slice(0, 40)
  if (!name || !phone) return { ok: false, message: 'Name and phone are required.' }
  const [row] = await db
    .insert(suppliers)
    .values({ name, phone, farmName: input.farmName?.trim() || null, location: input.location?.trim() || null })
    .returning({ id: suppliers.id, name: suppliers.name })
  revalidatePath('/dashboard/procurement/suppliers')
  return { ok: true, supplier: row! }
}

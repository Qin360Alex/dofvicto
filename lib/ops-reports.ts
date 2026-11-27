import { sql, gte, desc } from 'drizzle-orm'
import { db } from '@/lib/db'
import { leads, orders, products, purchaseOrders } from '@/lib/db/schema'
import { ORDER_STATUS_LABELS } from '@/lib/order-types'
import type { OrderStatus } from '@/lib/order-types'
import { getLeadStats } from '@/lib/leads'
import { getOrderStats } from '@/lib/orders'
import { getDeliveryStats } from '@/lib/deliveries'

export type OpsOverview = {
  periodLabel: string
  orders: Awaited<ReturnType<typeof getOrderStats>>
  deliveries: Awaited<ReturnType<typeof getDeliveryStats>>
  leads: Awaited<ReturnType<typeof getLeadStats>>
  productStats: {
    total: number
    active: number
    lowStock: number
  }
  monthOrderValue: string
  monthOrderCount: number
  openPurchaseOrders: number
}

function monthStart(): Date {
  const d = new Date()
  return new Date(d.getFullYear(), d.getMonth(), 1)
}

export async function getOpsOverview(): Promise<OpsOverview> {
  const start = monthStart()
  const periodLabel = start.toLocaleDateString('en-KE', { month: 'long', year: 'numeric' })

  const [productStats, monthOrders, openPos, orderStats, deliveryStats, leads] = await Promise.all([
    db
      .select({
        total: sql<number>`count(*)::int`,
        active: sql<number>`count(*) filter (where ${products.isActive} = true)::int`,
        lowStock: sql<number>`count(*) filter (where ${products.stockQty}::numeric <= ${products.reorderLevel}::numeric)::int`,
      })
      .from(products),
    db
      .select({
        count: sql<number>`count(*)::int`,
        value: sql<string>`coalesce(sum(${orders.total}::numeric), 0)::text`,
      })
      .from(orders)
      .where(gte(orders.createdAt, start)),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(purchaseOrders)
      .where(sql`${purchaseOrders.status} not in ('received', 'cancelled')`),
    getOrderStats(),
    getDeliveryStats(),
    getLeadStats(),
  ])

  const ps = productStats[0] ?? { total: 0, active: 0, lowStock: 0 }
  const mo = monthOrders[0] ?? { count: 0, value: '0' }
  const openPo = openPos[0]?.count ?? 0

  return {
    periodLabel,
    orders: orderStats,
    deliveries: deliveryStats,
    leads,
    productStats: ps,
    monthOrderValue: mo.value,
    monthOrderCount: mo.count,
    openPurchaseOrders: openPo,
  }
}

export async function getSalesExportRows() {
  const rows = await db
    .select({
      orderNumber: orders.orderNumber,
      customerId: orders.customerId,
      status: orders.status,
      total: orders.total,
      deliveryAddress: orders.deliveryAddress,
      createdAt: orders.createdAt,
    })
    .from(orders)
    .orderBy(desc(orders.createdAt))
    .limit(500)

  return rows.map((r) => ({
    ...r,
    statusLabel: ORDER_STATUS_LABELS[r.status as OrderStatus] ?? r.status,
  }))
}

export async function getInventoryExportRows() {
  return db
    .select({
      name: products.name,
      slug: products.slug,
      unit: products.unit,
      stockQty: products.stockQty,
      reorderLevel: products.reorderLevel,
      unitPrice: products.unitPrice,
      isActive: products.isActive,
    })
    .from(products)
    .orderBy(products.name)
}

export async function getProcurementExportRows() {
  return db
    .select({
      poNumber: purchaseOrders.poNumber,
      status: purchaseOrders.status,
      total: purchaseOrders.total,
      amountPaid: purchaseOrders.amountPaid,
      expectedDate: purchaseOrders.expectedDate,
      createdAt: purchaseOrders.createdAt,
    })
    .from(purchaseOrders)
    .orderBy(desc(purchaseOrders.createdAt))
    .limit(500)
}

export async function getMarketingExportRows() {
  return db
    .select({
      name: leads.name,
      phone: leads.phone,
      productInterest: leads.productInterest,
      status: leads.status,
      source: leads.source,
      createdAt: leads.createdAt,
    })
    .from(leads)
    .orderBy(desc(leads.createdAt))
    .limit(500)
}
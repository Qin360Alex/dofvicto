import { asc, desc, eq, inArray, isNotNull } from 'drizzle-orm'
import { db } from '@/lib/db'
import { customers, invoiceItems, invoiceOrders, invoices, orders } from '@/lib/db/schema'
import { isEtimsStatus, type InvoiceItemRow, type InvoiceRow, type InvoiceStatus } from '@/lib/invoice-types'

async function loadOrderNumbersByInvoice(invoiceIds: number[]): Promise<Map<number, string[]>> {
  if (invoiceIds.length === 0) return new Map()

  const rows = await db
    .select({
      invoiceId: invoiceOrders.invoiceId,
      orderNumber: orders.orderNumber,
    })
    .from(invoiceOrders)
    .innerJoin(orders, eq(invoiceOrders.orderId, orders.id))
    .where(inArray(invoiceOrders.invoiceId, invoiceIds))

  const map = new Map<number, string[]>()
  for (const row of rows) {
    const list = map.get(row.invoiceId) ?? []
    list.push(row.orderNumber)
    map.set(row.invoiceId, list)
  }
  return map
}

function formatOrderNumberLabel(
  row: {
    id: number
    orderId: number | null
    orderNumber: string | null
    isConsolidated: boolean
  },
  linked: Map<number, string[]>,
): { orderNumber: string; orderIds: number[] } {
  if (row.isConsolidated) {
    const numbers = linked.get(row.id) ?? []
    return {
      orderNumber: numbers.length > 0 ? numbers.join(' · ') : 'Multiple orders',
      orderIds: [],
    }
  }
  if (row.orderId != null && row.orderNumber) {
    return { orderNumber: row.orderNumber, orderIds: [row.orderId] }
  }
  const numbers = linked.get(row.id) ?? []
  if (numbers.length > 0) {
    return { orderNumber: numbers[0] ?? '—', orderIds: [] }
  }
  return { orderNumber: '—', orderIds: [] }
}

type BaseInvoiceSelect = {
  id: number
  invoiceNumber: string
  orderId: number | null
  orderNumber: string | null
  isConsolidated: boolean
  lpoReference: string | null
  grnReference: string | null
  customerId: number
  customerName: string
  customerBusinessName: string | null
  customerEmail: string | null
  customerPhone: string | null
  customerLocation: string | null
  customerKraPin: string | null
  status: string
  subtotal: string
  taxTotal: string
  total: string
  amountPaid: string
  dueDate: Date | null
  notes: string | null
  etimsStatus: string
  etimsInvoiceNumber: string | null
  etimsCuSerial: string | null
  etimsDownloadedAt: Date | null
  etimsSignedAt: Date | null
  sentToCustomerAt: Date | null
  sentToCustomerTo: string | null
  createdAt: Date
  updatedAt: Date
}

const invoiceSelect = {
  id: invoices.id,
  invoiceNumber: invoices.invoiceNumber,
  orderId: invoices.orderId,
  orderNumber: orders.orderNumber,
  isConsolidated: invoices.isConsolidated,
  lpoReference: invoices.lpoReference,
  grnReference: invoices.grnReference,
  customerId: invoices.customerId,
  customerName: customers.name,
  customerBusinessName: customers.businessName,
  customerEmail: customers.email,
  customerPhone: customers.phone,
  customerLocation: customers.location,
  customerKraPin: customers.kraPin,
  status: invoices.status,
  subtotal: invoices.subtotal,
  taxTotal: invoices.taxTotal,
  total: invoices.total,
  amountPaid: invoices.amountPaid,
  dueDate: invoices.dueDate,
  notes: invoices.notes,
  etimsStatus: invoices.etimsStatus,
  etimsInvoiceNumber: invoices.etimsInvoiceNumber,
  etimsCuSerial: invoices.etimsCuSerial,
  etimsDownloadedAt: invoices.etimsDownloadedAt,
  etimsSignedAt: invoices.etimsSignedAt,
  sentToCustomerAt: invoices.sentToCustomerAt,
  sentToCustomerTo: invoices.sentToCustomerTo,
  createdAt: invoices.createdAt,
  updatedAt: invoices.updatedAt,
}

async function mapInvoiceRows(rows: BaseInvoiceSelect[]): Promise<InvoiceRow[]> {
  const consolidatedIds = rows.filter((r) => r.isConsolidated || r.orderId == null).map((r) => r.id)
  const linked = await loadOrderNumbersByInvoice(consolidatedIds)

  const junctionIds = rows.filter((r) => !r.isConsolidated && r.orderId == null).map((r) => r.id)
  if (junctionIds.length > 0) {
    const extra = await loadOrderNumbersByInvoice(junctionIds)
    for (const [k, v] of extra) linked.set(k, v)
  }

  return rows.map((r) => {
    const { orderNumber, orderIds } = formatOrderNumberLabel(r, linked)
    return {
      id: r.id,
      invoiceNumber: r.invoiceNumber,
      orderId: r.orderId,
      orderNumber,
      orderIds: r.orderId != null ? [r.orderId] : orderIds,
      isConsolidated: r.isConsolidated,
      lpoReference: r.lpoReference,
      grnReference: r.grnReference,
      customerId: r.customerId,
      customerName: r.customerName,
      customerBusinessName: r.customerBusinessName,
      customerEmail: r.customerEmail,
      customerPhone: r.customerPhone,
      customerLocation: r.customerLocation,
      customerKraPin: r.customerKraPin,
      status: r.status as InvoiceStatus,
      subtotal: r.subtotal,
      taxTotal: r.taxTotal,
      total: r.total,
      amountPaid: r.amountPaid,
      dueDate: r.dueDate,
      notes: r.notes,
      etimsStatus: isEtimsStatus(r.etimsStatus) ? r.etimsStatus : 'pending',
      etimsInvoiceNumber: r.etimsInvoiceNumber,
      etimsCuSerial: r.etimsCuSerial,
      etimsDownloadedAt: r.etimsDownloadedAt,
      etimsSignedAt: r.etimsSignedAt,
      sentToCustomerAt: r.sentToCustomerAt,
      sentToCustomerTo: r.sentToCustomerTo,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
    }
  })
}

export async function getAllInvoices(): Promise<InvoiceRow[]> {
  const rows = await db
    .select(invoiceSelect)
    .from(invoices)
    .leftJoin(orders, eq(invoices.orderId, orders.id))
    .innerJoin(customers, eq(invoices.customerId, customers.id))
    .orderBy(desc(invoices.createdAt))

  return await mapInvoiceRows(rows as BaseInvoiceSelect[])
}

export async function getInvoiceById(id: number): Promise<InvoiceRow | null> {
  const rows = await db
    .select(invoiceSelect)
    .from(invoices)
    .leftJoin(orders, eq(invoices.orderId, orders.id))
    .innerJoin(customers, eq(invoices.customerId, customers.id))
    .where(eq(invoices.id, id))
    .limit(1)

  const row = rows[0]
  if (!row) return null

  const items = await db.select().from(invoiceItems).where(eq(invoiceItems.invoiceId, id)).orderBy(asc(invoiceItems.id))
  const mapped = await mapInvoiceRows([row as BaseInvoiceSelect])
  const base = mapped[0]!
  if (!base.isConsolidated && base.orderId == null) {
    const links = await db
      .select({ orderId: invoiceOrders.orderId })
      .from(invoiceOrders)
      .where(eq(invoiceOrders.invoiceId, id))
    base.orderIds = links.map((l) => l.orderId)
  }

  return {
    ...base,
    items: items as InvoiceItemRow[],
  }
}

export async function getInvoicesForCustomer(customerId: number): Promise<InvoiceRow[]> {
  const rows = await db
    .select(invoiceSelect)
    .from(invoices)
    .leftJoin(orders, eq(invoices.orderId, orders.id))
    .innerJoin(customers, eq(invoices.customerId, customers.id))
    .where(eq(invoices.customerId, customerId))
    .orderBy(desc(invoices.createdAt))

  return await mapInvoiceRows(rows as BaseInvoiceSelect[])
}

export async function getInvoiceByOrderId(orderId: number): Promise<InvoiceRow | null> {
  const [primary] = await db
    .select({ id: invoices.id })
    .from(invoices)
    .where(eq(invoices.orderId, orderId))
    .limit(1)
  if (primary) return getInvoiceById(primary.id)

  const [linked] = await db
    .select({ invoiceId: invoiceOrders.invoiceId })
    .from(invoiceOrders)
    .where(eq(invoiceOrders.orderId, orderId))
    .limit(1)
  if (!linked) return null
  return getInvoiceById(linked.invoiceId)
}

export async function orderIdsAlreadyInvoiced(): Promise<Set<number>> {
  const fromPrimary = await db
    .select({ orderId: invoices.orderId })
    .from(invoices)
    .where(isNotNull(invoices.orderId))
  const fromJunction = await db.select({ orderId: invoiceOrders.orderId }).from(invoiceOrders)
  return new Set([
    ...fromPrimary.map((r) => r.orderId!).filter(Boolean),
    ...fromJunction.map((r) => r.orderId),
  ])
}
/** Several invoices with their line items (bulk PDF / ZIP export). Order follows `ids`. */
export async function getInvoicesWithItems(ids: number[]): Promise<InvoiceRow[]> {
  const unique = [...new Set(ids)].filter((id) => Number.isFinite(id) && id > 0)
  if (unique.length === 0) return []
  const rows = await db
    .select(invoiceSelect)
    .from(invoices)
    .leftJoin(orders, eq(invoices.orderId, orders.id))
    .innerJoin(customers, eq(invoices.customerId, customers.id))
    .where(inArray(invoices.id, unique))
  const mapped = await mapInvoiceRows(rows as BaseInvoiceSelect[])
  const items = await db
    .select()
    .from(invoiceItems)
    .where(inArray(invoiceItems.invoiceId, unique))
    .orderBy(asc(invoiceItems.id))
  const byInvoice = new Map<number, InvoiceItemRow[]>()
  for (const item of items) {
    const list = byInvoice.get(item.invoiceId) ?? []
    list.push(item as InvoiceItemRow)
    byInvoice.set(item.invoiceId, list)
  }
  const byId = new Map<number, InvoiceRow>(mapped.map((m) => [m.id, { ...m, items: byInvoice.get(m.id) ?? [] }]))
  const out: InvoiceRow[] = []
  for (const id of unique) {
    const row = byId.get(id)
    if (row) out.push(row)
  }
  return out
}

/** Order ids linked to an invoice (single or consolidated). */
export async function getInvoiceOrderIds(invoiceId: number): Promise<number[]> {
  const [inv] = await db.select({ orderId: invoices.orderId }).from(invoices).where(eq(invoices.id, invoiceId)).limit(1)
  const links = await db
    .select({ orderId: invoiceOrders.orderId })
    .from(invoiceOrders)
    .where(eq(invoiceOrders.invoiceId, invoiceId))
  return [...new Set([...(inv?.orderId ? [inv.orderId] : []), ...links.map((l) => l.orderId)])]
}

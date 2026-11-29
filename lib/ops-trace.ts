import { desc, eq, inArray } from 'drizzle-orm'
import { db } from '@/lib/db'
import {
  customers,
  deliveries,
  invoiceOrders,
  invoices,
  leads,
  orderItems,
  orders,
  payments,
  quotations,
} from '@/lib/db/schema'
import { getInvoiceById } from '@/lib/invoices'
import { getDeliveryByOrderId } from '@/lib/deliveries'

export type TrailKind =
  | 'lead'
  | 'customer'
  | 'quotation'
  | 'order'
  | 'delivery'
  | 'invoice'
  | 'payment'
  | 'product'

export type TrailNode = {
  kind: TrailKind
  id: number
  label: string
  href: string
  hint?: string
}

export type JourneyStep = {
  key: TrailKind | 'payment'
  label: string
  state: 'done' | 'current' | 'upcoming' | 'na'
  href?: string
  detail?: string
}

export type OpsTrace = {
  context: TrailKind
  contextId: number
  title: string
  subtitle?: string
  journey: JourneyStep[]
  related: TrailNode[]
  products: { id: number; name: string; href: string }[]
}

function step(
  key: JourneyStep['key'],
  label: string,
  state: JourneyStep['state'],
  href?: string,
  detail?: string,
): JourneyStep {
  return { key, label, state, href, detail }
}

function buildSellJourney(opts: {
  current: TrailKind
  lead?: TrailNode
  customer?: TrailNode
  quotation?: TrailNode
  orders: TrailNode[]
  deliveries: TrailNode[]
  invoice?: TrailNode
  payment?: TrailNode
}): JourneyStep[] {
  const order = opts.orders[0]
  const delivery = opts.deliveries[0]

  const rank: Record<TrailKind, number> = {
    lead: 0,
    customer: 1,
    quotation: 2,
    order: 3,
    delivery: 4,
    invoice: 5,
    payment: 6,
    product: -1,
  }
  const cur = rank[opts.current]

  const leadState = ((): JourneyStep['state'] => {
    if (!opts.lead) return 'na'
    if (opts.current === 'lead') return 'current'
    return cur > rank.lead ? 'done' : 'upcoming'
  })()

  const customerState = ((): JourneyStep['state'] => {
    if (!opts.customer) return 'na'
    if (opts.current === 'customer') return 'current'
    return cur > rank.customer ? 'done' : cur === rank.customer ? 'current' : 'upcoming'
  })()

  const quoteState = ((): JourneyStep['state'] => {
    if (!opts.quotation) return 'na'
    if (opts.current === 'quotation') return 'current'
    return cur > rank.quotation ? 'done' : 'upcoming'
  })()

  const orderState = ((): JourneyStep['state'] => {
    if (!order) return opts.current === 'order' ? 'current' : 'upcoming'
    if (opts.current === 'order') return 'current'
    return cur > rank.order ? 'done' : 'upcoming'
  })()

  const deliveryState = ((): JourneyStep['state'] => {
    if (!delivery) return opts.current === 'delivery' ? 'current' : 'upcoming'
    if (opts.current === 'delivery') return 'current'
    return cur > rank.delivery ? 'done' : 'upcoming'
  })()

  const invoiceState = ((): JourneyStep['state'] => {
    if (!opts.invoice) return opts.current === 'invoice' ? 'current' : 'upcoming'
    if (opts.current === 'invoice') return 'current'
    return cur > rank.invoice ? 'done' : 'upcoming'
  })()

  const paymentState = ((): JourneyStep['state'] => {
    if (!opts.payment) return opts.current === 'payment' ? 'current' : 'upcoming'
    if (opts.current === 'payment') return 'current'
    return 'done'
  })()

  return [
    step('lead', 'Lead', leadState, opts.lead?.href, opts.lead?.hint),
    step('customer', 'Customer', customerState, opts.customer?.href, opts.customer?.hint),
    step('quotation', 'Quote', quoteState, opts.quotation?.href, opts.quotation?.hint),
    step('order', 'Order', orderState, order?.href, order?.hint),
    step('delivery', 'Delivery', deliveryState, delivery?.href, delivery?.hint),
    step('invoice', 'Invoice', invoiceState, opts.invoice?.href, opts.invoice?.hint),
    step('payment', 'Payment', paymentState, opts.payment?.href, opts.payment?.hint),
  ]
}

async function orderIdsForInvoice(invoiceId: number, primaryOrderId: number | null): Promise<number[]> {
  const links = await db
    .select({ orderId: invoiceOrders.orderId })
    .from(invoiceOrders)
    .where(eq(invoiceOrders.invoiceId, invoiceId))
  const ids = links.map((l) => l.orderId)
  if (primaryOrderId != null && !ids.includes(primaryOrderId)) ids.unshift(primaryOrderId)
  return ids.length > 0 ? ids : primaryOrderId != null ? [primaryOrderId] : []
}

async function productsForOrders(orderIds: number[]) {
  if (orderIds.length === 0) return []
  const items = await db
    .select({ productId: orderItems.productId, description: orderItems.description })
    .from(orderItems)
    .where(inArray(orderItems.orderId, orderIds))
  const byId = new Map<number, string>()
  for (const item of items) {
    if (item.productId != null) byId.set(item.productId, item.description)
  }
  return [...byId.entries()].map(([id, name]) => ({
    id,
    name,
    href: `/dashboard/products/${id}/edit`,
  }))
}

export async function getTraceForInvoice(invoiceId: number): Promise<OpsTrace | null> {
  const invoice = await getInvoiceById(invoiceId)
  if (!invoice) return null

  const orderIds = await orderIdsForInvoice(invoiceId, invoice.orderId)
  const orderRows =
    orderIds.length > 0
      ? await db
          .select({
            id: orders.id,
            orderNumber: orders.orderNumber,
            quotationId: orders.quotationId,
            status: orders.status,
          })
          .from(orders)
          .where(inArray(orders.id, orderIds))
      : []

  const [customer] = await db
    .select({ id: customers.id, name: customers.name, leadId: customers.leadId })
    .from(customers)
    .where(eq(customers.id, invoice.customerId))
    .limit(1)

  let leadNode: TrailNode | undefined
  if (customer?.leadId) {
    const [lead] = await db
      .select({ id: leads.id, name: leads.name })
      .from(leads)
      .where(eq(leads.id, customer.leadId))
      .limit(1)
    if (lead) {
      leadNode = { kind: 'lead', id: lead.id, label: lead.name, href: `/dashboard/leads/${lead.id}`, hint: 'Original enquiry' }
    }
  }

  const customerNode: TrailNode = {
    kind: 'customer',
    id: customer?.id ?? invoice.customerId,
    label: invoice.customerName,
    href: `/dashboard/customers/${invoice.customerId}`,
    hint: 'Buyer account',
  }

  const quotationIds = [...new Set(orderRows.map((o) => o.quotationId).filter(Boolean))] as number[]
  let quotationNode: TrailNode | undefined
  if (quotationIds.length === 1) {
    const [q] = await db
      .select({ id: quotations.id, quoteNumber: quotations.quoteNumber })
      .from(quotations)
      .where(eq(quotations.id, quotationIds[0]!))
      .limit(1)
    if (q) {
      quotationNode = {
        kind: 'quotation',
        id: q.id,
        label: q.quoteNumber,
        href: `/dashboard/quotations/${q.id}`,
        hint: 'Source quote',
      }
    }
  }

  const orderNodes: TrailNode[] = orderRows.map((o) => ({
    kind: 'order',
    id: o.id,
    label: o.orderNumber,
    href: `/dashboard/orders/${o.id}`,
    hint: o.status,
  }))

  const deliveryNodes: TrailNode[] = []
  for (const o of orderRows) {
    const d = await getDeliveryByOrderId(o.id)
    if (d) {
      deliveryNodes.push({
        kind: 'delivery',
        id: d.id,
        label: d.deliveryNumber,
        href: `/dashboard/deliveries/${d.id}`,
        hint: d.status,
      })
    }
  }

  const invoiceNode: TrailNode = {
    kind: 'invoice',
    id: invoice.id,
    label: invoice.invoiceNumber,
    href: `/dashboard/invoices/${invoice.id}`,
    hint: invoice.status,
  }

  const [payment] = await db
    .select({ id: payments.id, amount: payments.amount })
    .from(payments)
    .where(eq(payments.invoiceId, invoiceId))
    .orderBy(desc(payments.paidAt))
    .limit(1)

  const paymentNode: TrailNode | undefined = payment
    ? {
        kind: 'payment',
        id: payment.id,
        label: `Payment · KES ${payment.amount}`,
        href: `/dashboard/books/payments`,
        hint: 'Recorded in Books',
      }
    : parseFloat(invoice.amountPaid) > 0
      ? {
          kind: 'payment',
          id: invoiceId,
          label: `Paid ${invoice.amountPaid}`,
          href: `/dashboard/books/payments/new?type=invoice&id=${invoiceId}`,
          hint: 'Record or view',
        }
      : {
          kind: 'payment',
          id: invoiceId,
          label: 'Record payment',
          href: `/dashboard/books/payments/new?type=invoice&id=${invoiceId}`,
          hint: 'Cash / M-Pesa on delivery',
        }

  const products = await productsForOrders(orderIds)

  const related: TrailNode[] = [
    ...(leadNode ? [leadNode] : []),
    customerNode,
    ...(quotationNode ? [quotationNode] : []),
    ...orderNodes,
    ...deliveryNodes,
    invoiceNode,
    paymentNode!,
    ...products.map((p) => ({ kind: 'product' as const, id: p.id, label: p.name, href: p.href, hint: 'Catalog' })),
  ]

  return {
    context: 'invoice',
    contextId: invoiceId,
    title: 'Document trail',
    subtitle: 'Trace this invoice back to orders, delivery, and the buyer.',
    journey: buildSellJourney({
      current: 'invoice',
      lead: leadNode,
      customer: customerNode,
      quotation: quotationNode,
      orders: orderNodes,
      deliveries: deliveryNodes,
      invoice: invoiceNode,
      payment: paymentNode,
    }),
    related,
    products,
  }
}

export async function getTraceForOrder(orderId: number): Promise<OpsTrace | null> {
  const [order] = await db
    .select({
      id: orders.id,
      orderNumber: orders.orderNumber,
      customerId: orders.customerId,
      quotationId: orders.quotationId,
      status: orders.status,
    })
    .from(orders)
    .where(eq(orders.id, orderId))
    .limit(1)
  if (!order) return null

  const [customer] = await db
    .select({ id: customers.id, name: customers.name, leadId: customers.leadId })
    .from(customers)
    .where(eq(customers.id, order.customerId))
    .limit(1)

  let leadNode: TrailNode | undefined
  if (customer?.leadId) {
    const [lead] = await db.select({ id: leads.id, name: leads.name }).from(leads).where(eq(leads.id, customer.leadId)).limit(1)
    if (lead) leadNode = { kind: 'lead', id: lead.id, label: lead.name, href: `/dashboard/leads/${lead.id}` }
  }

  const customerNode: TrailNode = {
    kind: 'customer',
    id: customer?.id ?? order.customerId,
    label: customer?.name ?? 'Customer',
    href: `/dashboard/customers/${order.customerId}`,
  }

  let quotationNode: TrailNode | undefined
  if (order.quotationId) {
    const [q] = await db
      .select({ id: quotations.id, quoteNumber: quotations.quoteNumber })
      .from(quotations)
      .where(eq(quotations.id, order.quotationId))
      .limit(1)
    if (q) quotationNode = { kind: 'quotation', id: q.id, label: q.quoteNumber, href: `/dashboard/quotations/${q.id}` }
  }

  const orderNode: TrailNode = {
    kind: 'order',
    id: order.id,
    label: order.orderNumber,
    href: `/dashboard/orders/${order.id}`,
    hint: order.status,
  }

  const delivery = await getDeliveryByOrderId(orderId)
  const deliveryNodes: TrailNode[] = delivery
    ? [
        {
          kind: 'delivery',
          id: delivery.id,
          label: delivery.deliveryNumber,
          href: `/dashboard/deliveries/${delivery.id}`,
          hint: delivery.status,
        },
      ]
    : []

  const inv = await db
    .select({ id: invoices.id, invoiceNumber: invoices.invoiceNumber, status: invoices.status, amountPaid: invoices.amountPaid })
    .from(invoices)
    .where(eq(invoices.orderId, orderId))
    .limit(1)
  let invoiceRow = inv[0]
  if (!invoiceRow) {
    const [link] = await db
      .select({ invoiceId: invoiceOrders.invoiceId })
      .from(invoiceOrders)
      .where(eq(invoiceOrders.orderId, orderId))
      .limit(1)
    if (link) {
      const [row] = await db
        .select({ id: invoices.id, invoiceNumber: invoices.invoiceNumber, status: invoices.status, amountPaid: invoices.amountPaid })
        .from(invoices)
        .where(eq(invoices.id, link.invoiceId))
        .limit(1)
      invoiceRow = row
    }
  }

  const invoiceNode: TrailNode | undefined = invoiceRow
    ? { kind: 'invoice', id: invoiceRow.id, label: invoiceRow.invoiceNumber, href: `/dashboard/invoices/${invoiceRow.id}`, hint: invoiceRow.status }
    : { kind: 'invoice', id: orderId, label: 'Create invoice', href: `/dashboard/orders/${orderId}`, hint: 'From order actions' }

  const paymentNode: TrailNode | undefined = invoiceRow
    ? parseFloat(invoiceRow.amountPaid) > 0
      ? { kind: 'payment', id: invoiceRow.id, label: 'View payments', href: `/dashboard/books/payments` }
      : { kind: 'payment', id: invoiceRow.id, label: 'Record payment', href: `/dashboard/books/payments/new?type=invoice&id=${invoiceRow.id}` }
    : undefined

  const products = await productsForOrders([orderId])

  return {
    context: 'order',
    contextId: orderId,
    title: 'Fulfillment trail',
    subtitle: 'See how this order connects to quotes, delivery, billing, and stock.',
    journey: buildSellJourney({
      current: 'order',
      lead: leadNode,
      customer: customerNode,
      quotation: quotationNode,
      orders: [orderNode],
      deliveries: deliveryNodes,
      invoice: invoiceRow ? invoiceNode : undefined,
      payment: paymentNode,
    }),
    related: [
      ...(leadNode ? [leadNode] : []),
      customerNode,
      ...(quotationNode ? [quotationNode] : []),
      orderNode,
      ...deliveryNodes,
      invoiceNode,
      ...(paymentNode ? [paymentNode] : []),
      ...products.map((p) => ({ kind: 'product' as const, id: p.id, label: p.name, href: p.href })),
    ],
    products,
  }
}

export async function getTraceForQuotation(quotationId: number): Promise<OpsTrace | null> {
  const [quote] = await db
    .select({
      id: quotations.id,
      quoteNumber: quotations.quoteNumber,
      customerId: quotations.customerId,
      leadId: quotations.leadId,
      status: quotations.status,
    })
    .from(quotations)
    .where(eq(quotations.id, quotationId))
    .limit(1)
  if (!quote) return null

  const [customer] = await db
    .select({ id: customers.id, name: customers.name, leadId: customers.leadId })
    .from(customers)
    .where(eq(customers.id, quote.customerId))
    .limit(1)

  let leadNode: TrailNode | undefined
  const leadId = quote.leadId ?? customer?.leadId
  if (leadId) {
    const [lead] = await db.select({ id: leads.id, name: leads.name }).from(leads).where(eq(leads.id, leadId)).limit(1)
    if (lead) leadNode = { kind: 'lead', id: lead.id, label: lead.name, href: `/dashboard/leads/${lead.id}` }
  }

  const customerNode: TrailNode = {
    kind: 'customer',
    id: customer?.id ?? quote.customerId,
    label: customer?.name ?? 'Customer',
    href: `/dashboard/customers/${quote.customerId}`,
  }

  const quotationNode: TrailNode = {
    kind: 'quotation',
    id: quote.id,
    label: quote.quoteNumber,
    href: `/dashboard/quotations/${quote.id}`,
    hint: quote.status,
  }

  const orderRows = await db
    .select({ id: orders.id, orderNumber: orders.orderNumber, status: orders.status })
    .from(orders)
    .where(eq(orders.quotationId, quotationId))

  const orderNodes: TrailNode[] = orderRows.map((o) => ({
    kind: 'order',
    id: o.id,
    label: o.orderNumber,
    href: `/dashboard/orders/${o.id}`,
    hint: o.status,
  }))

  return {
    context: 'quotation',
    contextId: quotationId,
    title: 'Quote trail',
    subtitle: 'Follow the path from enquiry to order.',
    journey: buildSellJourney({
      current: 'quotation',
      lead: leadNode,
      customer: customerNode,
      quotation: quotationNode,
      orders: orderNodes,
      deliveries: [],
      invoice: undefined,
      payment: undefined,
    }),
    related: [ ...(leadNode ? [leadNode] : []), customerNode, quotationNode, ...orderNodes ],
    products: [],
  }
}

export async function getTraceForDelivery(deliveryId: number): Promise<OpsTrace | null> {
  const [row] = await db
    .select({
      id: deliveries.id,
      deliveryNumber: deliveries.deliveryNumber,
      orderId: deliveries.orderId,
      status: deliveries.status,
    })
    .from(deliveries)
    .where(eq(deliveries.id, deliveryId))
    .limit(1)
  if (!row) return null

  const orderTrace = await getTraceForOrder(row.orderId)
  if (!orderTrace) return null

  const deliveryNode: TrailNode = {
    kind: 'delivery',
    id: row.id,
    label: row.deliveryNumber,
    href: `/dashboard/deliveries/${row.id}`,
    hint: row.status,
  }

  return {
    ...orderTrace,
    context: 'delivery',
    contextId: deliveryId,
    title: 'Delivery trail',
    subtitle: 'This run ties back to the order and everything upstream.',
    journey: buildSellJourney({
      current: 'delivery',
      lead: orderTrace.related.find((n) => n.kind === 'lead'),
      customer: orderTrace.related.find((n) => n.kind === 'customer'),
      quotation: orderTrace.related.find((n) => n.kind === 'quotation'),
      orders: orderTrace.related.filter((n) => n.kind === 'order'),
      deliveries: [deliveryNode],
      invoice: orderTrace.related.find((n) => n.kind === 'invoice'),
      payment: orderTrace.related.find((n) => n.kind === 'payment'),
    }),
    related: [deliveryNode, ...orderTrace.related.filter((n) => n.kind !== 'delivery')],
  }
}

export async function getTraceForLead(leadId: number): Promise<OpsTrace | null> {
  const [lead] = await db
    .select({ id: leads.id, name: leads.name, customerId: leads.customerId, status: leads.status })
    .from(leads)
    .where(eq(leads.id, leadId))
    .limit(1)
  if (!lead) return null

  const leadNode: TrailNode = { kind: 'lead', id: lead.id, label: lead.name, href: `/dashboard/leads/${lead.id}`, hint: lead.status }

  let customerNode: TrailNode | undefined
  if (lead.customerId) {
    const [c] = await db.select({ id: customers.id, name: customers.name }).from(customers).where(eq(customers.id, lead.customerId)).limit(1)
    if (c) customerNode = { kind: 'customer', id: c.id, label: c.name, href: `/dashboard/customers/${c.id}` }
  }

  const quoteRows = customerNode
    ? await db
        .select({ id: quotations.id, quoteNumber: quotations.quoteNumber })
        .from(quotations)
        .where(eq(quotations.customerId, customerNode.id))
        .orderBy(desc(quotations.createdAt))
        .limit(5)
    : []

  return {
    context: 'lead',
    contextId: leadId,
    title: 'Pipeline trail',
    subtitle: 'Track what happened after this enquiry.',
    journey: buildSellJourney({
      current: 'lead',
      lead: leadNode,
      customer: customerNode,
      quotation: quoteRows[0]
        ? { kind: 'quotation', id: quoteRows[0].id, label: quoteRows[0].quoteNumber, href: `/dashboard/quotations/${quoteRows[0].id}` }
        : undefined,
      orders: [],
      deliveries: [],
    }),
    related: [
      leadNode,
      ...(customerNode ? [customerNode] : []),
      ...quoteRows.map((q) => ({ kind: 'quotation' as const, id: q.id, label: q.quoteNumber, href: `/dashboard/quotations/${q.id}` })),
    ],
    products: [],
  }
}

export async function getTraceForCustomer(customerId: number): Promise<OpsTrace | null> {
  const [customer] = await db
    .select({ id: customers.id, name: customers.name, leadId: customers.leadId })
    .from(customers)
    .where(eq(customers.id, customerId))
    .limit(1)
  if (!customer) return null

  let leadNode: TrailNode | undefined
  if (customer.leadId) {
    const [lead] = await db.select({ id: leads.id, name: leads.name }).from(leads).where(eq(leads.id, customer.leadId)).limit(1)
    if (lead) leadNode = { kind: 'lead', id: lead.id, label: lead.name, href: `/dashboard/leads/${lead.id}` }
  }

  const customerNode: TrailNode = {
    kind: 'customer',
    id: customer.id,
    label: customer.name,
    href: `/dashboard/customers/${customer.id}`,
  }

  const recentOrders = await db
    .select({ id: orders.id, orderNumber: orders.orderNumber, status: orders.status })
    .from(orders)
    .where(eq(orders.customerId, customerId))
    .orderBy(desc(orders.createdAt))
    .limit(6)

  return {
    context: 'customer',
    contextId: customerId,
    title: 'Buyer trail',
    subtitle: 'Everything tied to this customer in one place.',
    journey: buildSellJourney({
      current: 'customer',
      lead: leadNode,
      customer: customerNode,
      orders: recentOrders.map((o) => ({
        kind: 'order',
        id: o.id,
        label: o.orderNumber,
        href: `/dashboard/orders/${o.id}`,
        hint: o.status,
      })),
      deliveries: [],
    }),
    related: [
      ...(leadNode ? [leadNode] : []),
      customerNode,
      ...recentOrders.map((o) => ({
        kind: 'order' as const,
        id: o.id,
        label: o.orderNumber,
        href: `/dashboard/orders/${o.id}`,
        hint: o.status,
      })),
    ],
    products: [],
  }
}
'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { eq, inArray } from 'drizzle-orm'
import { db } from '@/lib/db'
import {
  customers,
  orderItems,
  orders,
  products,
  quotationItems,
  quotations,
} from '@/lib/db/schema'
import { saveLearnedPrices } from '@/lib/learned-prices'
import { nextOrderNumber } from '@/lib/document-numbers'
import {
  sendOrderStaffNotification,
  sendOrderStatusToCustomer,
} from '@/lib/email'
import { getOrderById, isOrderAssignedToDriver } from '@/lib/orders'
import { requireRole } from '@/lib/rbac'
import { parseLineItemsFromForm, sumLineItems, toEmailLineItems } from '@/lib/sales-parse'
import { ORDER_STATUSES, type OrderStatus } from '@/lib/order-types'
import { site } from '@/lib/site'
import { scheduleDeliveryForOrder } from '@/lib/delivery-schedule'
import { markOrderAwaitingStockConfirm } from '@/lib/order-stock'

export type OrderActionState = { success: boolean; message: string }



export async function createOrder(
  _prev: OrderActionState,
  formData: FormData,
): Promise<OrderActionState> {
  const session = await requireRole(['super_admin', 'sales'])

  const customerId = Number(formData.get('customerId'))
  const notes = String(formData.get('notes') ?? '').trim() || null
  const deliveryAddress = String(formData.get('deliveryAddress') ?? '').trim() || null
  const lpoReference = String(formData.get('lpoReference') ?? '').trim().slice(0, 80) || null
  const confirmNow = formData.get('confirmNow') === 'on'
  const items = parseLineItemsFromForm(formData)

  if (!Number.isFinite(customerId) || items.length === 0) {
    return { success: false, message: 'Select a customer and add at least one line item.' }
  }

  const { subtotal, total } = sumLineItems(items)
  const orderNumber = await nextOrderNumber()

  const [order] = await db
    .insert(orders)
    .values({
      orderNumber,
      customerId,
      status: 'draft',
      subtotal,
      total,
      notes,
      deliveryAddress,
      lpoReference,
      createdBy: session.user.id,
    })
    .returning({ id: orders.id })

  if (!order) return { success: false, message: 'Could not create order.' }

  await db.insert(orderItems).values(
    items.map((item) => ({
      orderId: order.id,
      productId: item.productId,
      description: item.description,
      quantity: item.quantity,
      unit: item.unit,
      unitPrice: item.unitPrice,
      lineTotal: item.lineTotal,
    })),
  )

  await saveLearnedPrices(formData)

  if (confirmNow) {
    // Same path as changing the status on the list: notifies, schedules the delivery.
    await updateOrderStatus(order.id, 'confirmed')
  }

  revalidatePath('/dashboard/orders')
  redirect(`/dashboard/orders/${order.id}`)
}

export async function createOrderFromQuotation(quotationId: number): Promise<OrderActionState> {
  const session = await requireRole(['super_admin', 'sales'])

  const [quote] = await db.select().from(quotations).where(eq(quotations.id, quotationId)).limit(1)
  if (!quote) return { success: false, message: 'Quotation not found.' }

  const items = await db
    .select()
    .from(quotationItems)
    .where(eq(quotationItems.quotationId, quotationId))

  if (items.length === 0) return { success: false, message: 'Quotation has no items.' }

  const orderNumber = await nextOrderNumber()

  const [order] = await db
    .insert(orders)
    .values({
      orderNumber,
      customerId: quote.customerId,
      quotationId,
      status: 'confirmed',
      subtotal: quote.subtotal,
      total: quote.total,
      notes: quote.notes,
      createdBy: session.user.id,
    })
    .returning({ id: orders.id })

  if (!order) return { success: false, message: 'Could not create order.' }

  await db.insert(orderItems).values(
    items.map((item) => ({
      orderId: order.id,
      productId: item.productId,
      description: item.description,
      quantity: item.quantity,
      unit: item.unit,
      unitPrice: item.unitPrice,
      lineTotal: item.lineTotal,
    })),
  )

  await db
    .update(quotations)
    .set({ status: 'accepted', updatedAt: new Date() })
    .where(eq(quotations.id, quotationId))

  const full = await getOrderById(order.id)
  if (full?.customerEmail) {
    notifyOrderCustomer(full, 'confirmed')
  }
  notifyOrderStaff(full!)

  await scheduleDeliveryForOrder({
    orderId: order.id,
    createdBy: session.user.id,
    notify: true,
    source: 'auto',
  })

  revalidatePath('/dashboard/orders')
  revalidatePath('/dashboard/deliveries')
  revalidatePath('/dashboard/quotations')
  revalidatePath(`/dashboard/quotations/${quotationId}`)
  revalidatePath(`/dashboard/orders/${order.id}`)

  return { success: true, message: `Order ${orderNumber} created from quotation.` }
}

export async function updateOrderStatus(
  orderId: number,
  status: OrderStatus,
  options?: { skipAutoDelivery?: boolean },
): Promise<OrderActionState> {
  const session = await requireRole(['super_admin', 'sales', 'delivery'])

  if (!(ORDER_STATUSES as readonly string[]).includes(status)) {
    return { success: false, message: 'Invalid status.' }
  }

  const [existing] = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1)
  if (!existing) return { success: false, message: 'Order not found.' }

  // Drivers only move their own orders, and only through the delivery steps.
  if (session.user.role === 'delivery') {
    if (status !== 'dispatched' && status !== 'delivered') {
      return { success: false, message: 'Drivers can only mark orders dispatched or delivered.' }
    }
    if (!(await isOrderAssignedToDriver(orderId, session.user.id))) {
      return { success: false, message: 'This order is not assigned to you.' }
    }
  }

  await db
    .update(orders)
    .set({ status, updatedAt: new Date() })
    .where(eq(orders.id, orderId))

  if (status === 'confirmed' && !options?.skipAutoDelivery) {
    await scheduleDeliveryForOrder({
      orderId,
      createdBy: session.user.id,
      notify: true,
      source: 'auto',
    })
    revalidatePath('/dashboard/deliveries')
  }

  if (status === 'delivered') {
    await markOrderAwaitingStockConfirm(orderId)
  }

  const full = await getOrderById(orderId)
  if (full) {
    if (full.customerEmail && status !== 'draft' && status !== 'cancelled') {
      notifyOrderCustomer(full, status)
    }
    if (['confirmed', 'dispatched', 'delivered', 'completed'].includes(status)) {
      notifyOrderStaff(full)
    }
  }

  revalidatePath('/dashboard/orders')
  revalidatePath(`/dashboard/orders/${orderId}`)
  revalidatePath('/portal/orders')

  return { success: true, message: 'Order status updated.' }
}

export async function createCustomerOrder(
  _prev: OrderActionState,
  formData: FormData,
): Promise<OrderActionState> {
  const session = await requireRole(['customer'])

  const [customer] = await db
    .select()
    .from(customers)
    .where(eq(customers.userId, session.user.id))
    .limit(1)

  if (!customer) {
    return {
      success: false,
      message: `Your account is not linked to a customer profile. Contact ${site.contact.email}.`,
    }
  }

  const notes = String(formData.get('notes') ?? '').trim() || null
  const deliveryAddress = String(formData.get('deliveryAddress') ?? '').trim() || customer.location
  const submitted = parseLineItemsFromForm(formData)

  if (submitted.length === 0) {
    return { success: false, message: 'Add at least one product to your order.' }
  }

  // Never trust prices from the browser: re-price catalogue lines from the database at the
  // customer's tier. Free-text lines go in at 0 for sales to price before confirming delivery.
  const ids = [...new Set(submitted.map((i) => i.productId).filter((x): x is number => x != null))]
  const catalog = ids.length
    ? await db
        .select({ id: products.id, name: products.name, unit: products.unit, unitPrice: products.unitPrice, wholesalePrice: products.wholesalePrice })
        .from(products)
        .where(inArray(products.id, ids))
    : []
  const byId = new Map(catalog.map((c) => [c.id, c]))
  const wholesale = customer.segment !== 'retail'
  const items = submitted.map((item) => {
    const prod = item.productId != null ? byId.get(item.productId) : undefined
    if (!prod) return { ...item, productId: null, unitPrice: '0.00', lineTotal: '0.00' }
    const w = parseFloat(prod.wholesalePrice) || 0
    const r = parseFloat(prod.unitPrice) || 0
    const price = wholesale ? w || r : r || w
    return {
      ...item,
      description: prod.name,
      unit: prod.unit,
      unitPrice: price.toFixed(2),
      lineTotal: (parseFloat(item.quantity) * price).toFixed(2),
    }
  })

  const { subtotal, total } = sumLineItems(items)
  const orderNumber = await nextOrderNumber()

  const [order] = await db
    .insert(orders)
    .values({
      orderNumber,
      customerId: customer.id,
      status: 'confirmed',
      subtotal,
      total,
      notes,
      deliveryAddress: deliveryAddress || null,
      createdBy: session.user.id,
    })
    .returning({ id: orders.id })

  if (!order) return { success: false, message: 'Could not place order.' }

  await db.insert(orderItems).values(
    items.map((item) => ({
      orderId: order.id,
      productId: item.productId,
      description: item.description,
      quantity: item.quantity,
      unit: item.unit,
      unitPrice: item.unitPrice,
      lineTotal: item.lineTotal,
    })),
  )

  await scheduleDeliveryForOrder({
    orderId: order.id,
    createdBy: session.user.id,
    notify: true,
    source: 'auto',
  })

  const full = await getOrderById(order.id)
  if (full) {
    notifyOrderStaff(full)
    if (customer.email) notifyOrderCustomer(full, 'confirmed')
  }

  revalidatePath('/portal/orders')
  revalidatePath('/dashboard/orders')
  revalidatePath('/dashboard/deliveries')
  redirect('/portal/orders')
}

function notifyOrderCustomer(
  order: NonNullable<Awaited<ReturnType<typeof getOrderById>>>,
  status: OrderStatus,
) {
  if (!order.customerEmail) return
  const items = order.items ?? []
  sendOrderStatusToCustomer({
    to: order.customerEmail,
    customerName: order.customerName,
    orderNumber: order.orderNumber,
    status,
    items: toEmailLineItems(
      items.map((i) => ({
        productId: i.productId,
        description: i.description,
        quantity: i.quantity,
        unit: i.unit,
        unitPrice: i.unitPrice,
        lineTotal: i.lineTotal,
      })),
    ),
    total: order.total,
  })
}

function notifyOrderStaff(order: NonNullable<Awaited<ReturnType<typeof getOrderById>>>) {
  sendOrderStaffNotification({
    orderNumber: order.orderNumber,
    customerName: order.customerName,
    status: order.status,
    total: order.total,
  })
}

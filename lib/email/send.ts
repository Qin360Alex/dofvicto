import { getInventoryNotificationEmail, getSalesNotificationEmail } from '@/lib/email/config'
import { queueEmail } from '@/lib/email/outbox'
import * as templates from '@/lib/email/templates/messages'
import type { LeadStatus } from '@/lib/lead-types'
import type { OrderStatus } from '@/lib/order-types'
import type { LineItemEmail } from '@/lib/email/templates/messages'

export { isEmailConfigured } from '@/lib/email/config'

export function sendNewLeadNotification(payload: {
  leadId: number
  name: string
  phone: string
  email?: string
  productInterest?: string
  message?: string
}): void {
  const msg = templates.newLeadStaffEmail(payload)
  queueEmail({
    to: getSalesNotificationEmail(),
    subject: msg.subject,
    html: msg.html,
    text: msg.text,
    replyTo: payload.email,
  }, { kind: 'lead_staff', relatedType: 'lead', relatedId: payload.leadId })
}

export function sendQuoteConfirmationToCustomer(payload: {
  to: string
  name: string
  productInterest?: string
  message?: string
}): void {
  const msg = templates.quoteConfirmationCustomerEmail(payload)
  queueEmail({
    to: payload.to,
    subject: msg.subject,
    html: msg.html,
    text: msg.text,
  }, { kind: 'lead_customer' })
}

export function sendLeadAssignedNotification(payload: {
  to: string
  assigneeName: string
  leadId: number
  leadName: string
  phone: string
  productInterest?: string
}): void {
  const msg = templates.leadAssignedStaffEmail(payload)
  queueEmail({
    to: payload.to,
    subject: msg.subject,
    html: msg.html,
    text: msg.text,
  }, { kind: 'lead_assigned', relatedType: 'lead', relatedId: payload.leadId })
}

export function sendLeadStatusToCustomer(payload: {
  to: string
  name: string
  status: LeadStatus
  productInterest?: string
  notes?: string
}): void {
  if (!['quoted', 'won', 'interested'].includes(payload.status)) return
  const msg = templates.leadStatusCustomerEmail(payload)
  queueEmail({
    to: payload.to,
    subject: msg.subject,
    html: msg.html,
    text: msg.text,
  }, { kind: 'lead_status' })
}

export function sendQuotationToCustomer(payload: {
  to: string
  customerName: string
  quoteNumber: string
  validUntil?: string
  items: LineItemEmail[]
  subtotal: string
  total: string
  notes?: string
}): void {
  const msg = templates.quotationCustomerEmail(payload)
  queueEmail({
    to: payload.to,
    subject: msg.subject,
    html: msg.html,
    text: msg.text,
  }, { kind: 'quotation' })
}

export function sendOrderStatusToCustomer(payload: {
  to: string
  customerName: string
  orderNumber: string
  status: OrderStatus
  items?: LineItemEmail[]
  total?: string
}): void {
  const msg = templates.orderStatusCustomerEmail(payload)
  queueEmail({
    to: payload.to,
    subject: msg.subject,
    html: msg.html,
    text: msg.text,
  }, { kind: 'order_status' })
}

export function sendOrderStaffNotification(payload: {
  orderNumber: string
  customerName: string
  status: OrderStatus
  total: string
}): void {
  const msg = templates.orderStaffNotificationEmail(payload)
  queueEmail({
    to: getSalesNotificationEmail(),
    subject: msg.subject,
    html: msg.html,
    text: msg.text,
  }, { kind: 'order_staff' })
}

export function sendDeliveryScheduledToStaff(payload: {
  orderNumber: string
  deliveryNumber: string
  customerName: string
  deliveryAddress?: string
  scheduledDate?: Date
  source: 'auto' | 'manual'
}): void {
  const msg = templates.deliveryScheduledStaffEmail(payload)
  queueEmail({
    to: getSalesNotificationEmail(),
    subject: msg.subject,
    html: msg.html,
    text: msg.text,
  }, { kind: 'delivery_staff' })
}

export function sendDeliveryScheduledToCustomer(payload: {
  to: string
  orderNumber: string
  deliveryNumber: string
  customerName: string
  deliveryAddress?: string
  scheduledDate?: Date
}): void {
  const msg = templates.deliveryScheduledCustomerEmail(payload)
  queueEmail({
    to: payload.to,
    subject: msg.subject,
    html: msg.html,
    text: msg.text,
  }, { kind: 'delivery_customer' })
}

export function sendStockConfirmReminderToStaff(payload: {
  orderId: number
  orderNumber: string
  customerName: string
  total: string
}): void {
  const msg = templates.stockConfirmStaffEmail(payload)
  queueEmail({
    to: getInventoryNotificationEmail(),
    subject: msg.subject,
    html: msg.html,
    text: msg.text,
  }, { kind: 'stock_confirm', relatedType: 'order', relatedId: payload.orderId })
}

export function sendLowStockNotification(payload: {
  productId: number
  productName: string
  stockQty: string
  reorderLevel: string
  unit: string
}): void {
  const msg = templates.lowStockStaffEmail(payload)
  queueEmail({
    to: getInventoryNotificationEmail(),
    subject: msg.subject,
    html: msg.html,
    text: msg.text,
  }, { kind: 'low_stock', relatedType: 'product', relatedId: payload.productId })
}

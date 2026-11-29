import { getInventoryNotificationEmail, getSalesNotificationEmail } from '@/lib/email/config'
import { sendEmailAsync } from '@/lib/email/transport'
import * as templates from '@/lib/email/templates/messages'
import type { LeadStatus } from '@/lib/lead-types'
import type { OrderStatus } from '@/lib/order-types'
import type { Role } from '@/lib/roles'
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
  sendEmailAsync({
    to: getSalesNotificationEmail(),
    subject: msg.subject,
    html: msg.html,
    text: msg.text,
    replyTo: payload.email,
  })
}

export function sendQuoteConfirmationToCustomer(payload: {
  to: string
  name: string
  productInterest?: string
  message?: string
}): void {
  const msg = templates.quoteConfirmationCustomerEmail(payload)
  sendEmailAsync({
    to: payload.to,
    subject: msg.subject,
    html: msg.html,
    text: msg.text,
  })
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
  sendEmailAsync({
    to: payload.to,
    subject: msg.subject,
    html: msg.html,
    text: msg.text,
  })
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
  sendEmailAsync({
    to: payload.to,
    subject: msg.subject,
    html: msg.html,
    text: msg.text,
  })
}

export function sendStaffWelcomeEmail(payload: {
  to: string
  name: string
  email: string
  role: Role
}): void {
  const msg = templates.staffWelcomeEmail(payload)
  sendEmailAsync({
    to: payload.to,
    subject: msg.subject,
    html: msg.html,
    text: msg.text,
  })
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
  sendEmailAsync({
    to: payload.to,
    subject: msg.subject,
    html: msg.html,
    text: msg.text,
  })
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
  sendEmailAsync({
    to: payload.to,
    subject: msg.subject,
    html: msg.html,
    text: msg.text,
  })
}

export function sendInvoiceToCustomer(payload: {
  to: string
  customerName: string
  invoiceNumber: string
  orderNumber: string
  items: LineItemEmail[]
  total: string
  dueDate?: string
  amountPaid?: string
}): void {
  const msg = templates.invoiceCustomerEmail(payload)
  sendEmailAsync({
    to: payload.to,
    subject: msg.subject,
    html: msg.html,
    text: msg.text,
  })
}

export function sendOrderStaffNotification(payload: {
  orderNumber: string
  customerName: string
  status: OrderStatus
  total: string
}): void {
  const msg = templates.orderStaffNotificationEmail(payload)
  sendEmailAsync({
    to: getSalesNotificationEmail(),
    subject: msg.subject,
    html: msg.html,
    text: msg.text,
  })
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
  sendEmailAsync({
    to: getSalesNotificationEmail(),
    subject: msg.subject,
    html: msg.html,
    text: msg.text,
  })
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
  sendEmailAsync({
    to: payload.to,
    subject: msg.subject,
    html: msg.html,
    text: msg.text,
  })
}

export function sendStockConfirmReminderToStaff(payload: {
  orderId: number
  orderNumber: string
  customerName: string
  total: string
}): void {
  const msg = templates.stockConfirmStaffEmail(payload)
  sendEmailAsync({
    to: getInventoryNotificationEmail(),
    subject: msg.subject,
    html: msg.html,
    text: msg.text,
  })
}

export function sendLowStockNotification(payload: {
  productId: number
  productName: string
  stockQty: string
  reorderLevel: string
  unit: string
}): void {
  const msg = templates.lowStockStaffEmail(payload)
  sendEmailAsync({
    to: getInventoryNotificationEmail(),
    subject: msg.subject,
    html: msg.html,
    text: msg.text,
  })
}

import { getAppUrl } from '@/lib/email/config'
import { escapeHtml, nl2br } from '@/lib/email/escape'
import {
  detailRow,
  detailsTable,
  lineItemsTable,
  renderEmailLayout,
} from '@/lib/email/templates/layout'
import { LEAD_STATUS_LABELS, type LeadStatus } from '@/lib/lead-types'
import { ORDER_STATUS_LABELS, type OrderStatus } from '@/lib/order-types'
import { ROLE_LABELS, type Role } from '@/lib/roles'

export type LineItemEmail = {
  description: string
  quantity: string
  unit: string
  unitPrice: string
  lineTotal: string
}

function formatKes(amount: string | number): string {
  const n = typeof amount === 'string' ? parseFloat(amount) : amount
  return `KES ${n.toLocaleString('en-KE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export function newLeadStaffEmail(payload: {
  leadId: number
  name: string
  phone: string
  email?: string
  productInterest?: string
  message?: string
}) {
  const rows = [
    detailRow('Name', escapeHtml(payload.name)),
    detailRow('Phone', escapeHtml(payload.phone)),
    ...(payload.email ? [detailRow('Email', escapeHtml(payload.email))] : []),
    ...(payload.productInterest
      ? [detailRow('Produce', escapeHtml(payload.productInterest))]
      : []),
    ...(payload.message ? [detailRow('Message', nl2br(payload.message))] : []),
    detailRow('Lead ID', `#${payload.leadId}`),
  ].join('')

  const html = renderEmailLayout({
    preheader: `New inquiry from ${payload.name}`,
    title: 'New quotation request',
    bodyHtml: `
      <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#3d5248;">
        A new lead has arrived on the website. Follow up promptly to keep the conversation warm.
      </p>
      ${detailsTable(rows)}`,
    cta: {
      label: 'Open in pipeline',
      href: `${getAppUrl()}/dashboard/leads/${payload.leadId}`,
    },
    footerNote: 'Internal notification for the sales team.',
  })

  return {
    subject: `New lead: ${payload.name} — ${payload.productInterest || 'General inquiry'}`,
    html,
    text: `New lead #${payload.leadId}\nName: ${payload.name}\nPhone: ${payload.phone}`,
  }
}

export function quoteConfirmationCustomerEmail(payload: {
  name: string
  productInterest?: string
  message?: string
}) {
  const rows = [
    ...(payload.productInterest
      ? [detailRow('Produce interest', escapeHtml(payload.productInterest))]
      : []),
    ...(payload.message ? [detailRow('Your message', nl2br(payload.message))] : []),
  ].join('')

  const html = renderEmailLayout({
    preheader: 'We received your request — our team will be in touch shortly.',
    title: `Thanks, ${escapeHtml(payload.name.split(' ')[0])}!`,
    bodyHtml: `
      <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#3d5248;">
        We've received your quotation request at <strong>DOFVICTO</strong>. A member of our sales team will review your needs and contact you shortly with pricing and availability.
      </p>
      ${rows ? detailsTable(rows) : ''}
      <p style="margin:16px 0 0;font-size:14px;line-height:1.6;color:#3d5248;">
        Need something urgently? Call us or message on WhatsApp — we're happy to help with wholesale, retail, and export orders.
      </p>`,
    footerNote: 'This confirms we received your request. It is not a formal quotation.',
  })

  return {
    subject: 'We received your quotation request — DOFVICTO',
    html,
    text: `Hi ${payload.name}, we received your quotation request. Our team will be in touch soon.`,
  }
}

export function leadAssignedStaffEmail(payload: {
  assigneeName: string
  leadId: number
  leadName: string
  phone: string
  productInterest?: string
}) {
  const html = renderEmailLayout({
    preheader: `Lead assigned: ${payload.leadName}`,
    title: 'Lead assigned to you',
    bodyHtml: `
      <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#3d5248;">
        Hi ${escapeHtml(payload.assigneeName.split(' ')[0])}, a lead has been assigned to you for follow-up.
      </p>
      ${detailsTable(
        [
          detailRow('Contact', escapeHtml(payload.leadName)),
          detailRow('Phone', escapeHtml(payload.phone)),
          ...(payload.productInterest
            ? [detailRow('Interest', escapeHtml(payload.productInterest))]
            : []),
        ].join(''),
      )}`,
    cta: {
      label: 'View lead',
      href: `${getAppUrl()}/dashboard/leads/${payload.leadId}`,
    },
    footerNote: 'Staff notification — DOFVICTO sales pipeline.',
  })

  return {
    subject: `Lead assigned: ${payload.leadName}`,
    html,
    text: `Lead ${payload.leadName} assigned to you. Phone: ${payload.phone}`,
  }
}

export function leadStatusCustomerEmail(payload: {
  name: string
  status: LeadStatus
  productInterest?: string
  notes?: string
}) {
  const statusLabel = LEAD_STATUS_LABELS[payload.status]
  const intro =
    payload.status === 'quoted'
      ? 'Great news — we have prepared pricing for your request.'
      : payload.status === 'won'
        ? 'Welcome aboard! We are delighted to confirm you as a DOFVICTO customer.'
        : `Your inquiry status has been updated to: ${statusLabel}.`

  const html = renderEmailLayout({
    preheader: intro,
    title: `Update on your inquiry`,
    bodyHtml: `
      <p style="margin:0 0 8px;font-size:15px;line-height:1.6;color:#3d5248;">
        Hi ${escapeHtml(payload.name.split(' ')[0])},
      </p>
      <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#3d5248;">
        ${escapeHtml(intro)}
      </p>
      ${detailsTable(
        [
          detailRow('Status', escapeHtml(statusLabel)),
          ...(payload.productInterest
            ? [detailRow('Produce', escapeHtml(payload.productInterest))]
            : []),
          ...(payload.notes ? [detailRow('Note', nl2br(payload.notes))] : []),
        ].join(''),
      )}
      <p style="margin:16px 0 0;font-size:14px;color:#3d5248;">
        Questions? Reply to this email or reach us on WhatsApp anytime.
      </p>`,
  })

  return {
    subject: `Your DOFVICTO inquiry — ${statusLabel}`,
    html,
    text: `Hi ${payload.name}, ${intro}`,
  }
}

export function staffCredentialsEmail(payload: {
  name: string
  email: string
  role: Role
  temporaryPassword: string
  mode: 'invite' | 'reset'
  invitedBy?: string
  loginUrl?: string
}) {
  const login = payload.loginUrl ?? `${getAppUrl()}/login`
  const first = escapeHtml(payload.name.split(' ')[0] || payload.name)
  const isInvite = payload.mode === 'invite'
  const intro = isInvite
    ? `${payload.invitedBy ? `${escapeHtml(payload.invitedBy)} has added you` : 'You have been added'} to the DOFVICTO operations portal as <strong>${escapeHtml(ROLE_LABELS[payload.role])}</strong>. Here are your sign-in details.`
    : 'An administrator has reset your DOFVICTO portal password. Use the temporary password below to sign in.'

  const html = renderEmailLayout({
    preheader: isInvite ? 'Your DOFVICTO staff account is ready — sign-in details inside.' : 'Your temporary DOFVICTO password.',
    title: isInvite ? 'Welcome to the team' : 'Your password was reset',
    bodyHtml: `
      <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#3d5248;">Hi ${first}, ${intro}</p>
      ${detailsTable(
        [
          detailRow('Sign-in page', `<a href="${escapeHtml(login)}" style="color:#1e4d3a;">${escapeHtml(login.replace(/^https?:\/\//, ''))}</a>`),
          detailRow('Email', escapeHtml(payload.email)),
          detailRow(
            'Temporary password',
            `<span style="display:inline-block;font-family:SFMono-Regular,Consolas,'Liberation Mono',Menlo,monospace;font-size:16px;font-weight:700;letter-spacing:0.04em;background:#eef5ef;border:1px dashed #9cc5a6;border-radius:8px;padding:6px 10px;color:#1e4d3a;">${escapeHtml(payload.temporaryPassword)}</span>`,
          ),
          detailRow('Role', escapeHtml(ROLE_LABELS[payload.role])),
        ].join(''),
      )}
      <p style="margin:16px 0 0;font-size:14px;line-height:1.6;color:#3d5248;">
        <strong>You will be asked to choose your own password the first time you sign in.</strong>
        The temporary password stops working once you change it.
      </p>
      <p style="margin:12px 0 0;font-size:13px;line-height:1.6;color:#5c6b63;">
        Tip: after signing in, open <strong>Help</strong> in the menu for step-by-step guides to every page.
      </p>`,
    cta: { label: 'Sign in now', href: login },
    footerNote: 'Confidential — do not forward this email. If you were not expecting it, tell your administrator.',
  })

  return {
    subject: isInvite ? 'Your DOFVICTO staff account — sign-in details' : 'Your DOFVICTO password was reset',
    html,
    text: [
      `Hi ${payload.name},`,
      isInvite
        ? `You have been added to the DOFVICTO operations portal as ${ROLE_LABELS[payload.role]}.`
        : 'Your DOFVICTO portal password was reset.',
      `Sign in: ${login}`,
      `Email: ${payload.email}`,
      `Temporary password: ${payload.temporaryPassword}`,
      'You will be asked to choose your own password the first time you sign in.',
    ].join('\n'),
  }
}

export function quotationCustomerEmail(payload: {
  customerName: string
  quoteNumber: string
  validUntil?: string
  items: LineItemEmail[]
  subtotal: string
  total: string
  notes?: string
}) {
  const itemRows = payload.items.map((item) => ({
    cols: [item.description, `${item.quantity} ${item.unit}`, item.unitPrice, item.lineTotal] as [
      string,
      string,
      string,
      string,
    ],
  }))

  const html = renderEmailLayout({
    preheader: `Quotation ${payload.quoteNumber} from DOFVICTO`,
    title: `Quotation ${escapeHtml(payload.quoteNumber)}`,
    bodyHtml: `
      <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#3d5248;">
        Dear ${escapeHtml(payload.customerName)}, please find your quotation below. Prices are in Kenyan Shillings (KES).
      </p>
      ${payload.validUntil ? `<p style="margin:0 0 12px;font-size:13px;color:#5c6b63;">Valid until: <strong>${escapeHtml(payload.validUntil)}</strong></p>` : ''}
      ${lineItemsTable(['Item', 'Qty', 'Unit price', 'Total'], itemRows, 'Total', formatKes(payload.total))}
      ${payload.notes ? `<p style="margin:12px 0 0;font-size:13px;color:#5c6b63;"><strong>Notes:</strong> ${nl2br(payload.notes)}</p>` : ''}
      <p style="margin:16px 0 0;font-size:14px;color:#3d5248;">To accept or discuss this quote, reply to this email or contact our sales team.</p>`,
    cta: { label: 'View our produce', href: getAppUrl() },
  })

  return {
    subject: `Quotation ${payload.quoteNumber} — DOFVICTO Fresh Produce`,
    html,
    text: `Quotation ${payload.quoteNumber} for ${payload.customerName}. Total: ${formatKes(payload.total)}`,
  }
}

export function orderStatusCustomerEmail(payload: {
  customerName: string
  orderNumber: string
  status: OrderStatus
  items?: LineItemEmail[]
  total?: string
}) {
  const statusLabel = ORDER_STATUS_LABELS[payload.status]
  const html = renderEmailLayout({
    preheader: `Order ${payload.orderNumber} — ${statusLabel}`,
    title: `Order ${escapeHtml(payload.orderNumber)}`,
    bodyHtml: `
      <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#3d5248;">
        Hi ${escapeHtml(payload.customerName.split(' ')[0])}, your order status is now <strong>${escapeHtml(statusLabel)}</strong>.
      </p>
      ${
        payload.items && payload.items.length > 0 && payload.total
          ? lineItemsTable(
              ['Item', 'Qty', 'Unit price', 'Total'],
              payload.items.map((item) => ({
                cols: [
                  item.description,
                  `${item.quantity} ${item.unit}`,
                  item.unitPrice,
                  item.lineTotal,
                ] as [string, string, string, string],
              })),
              'Total',
              formatKes(payload.total),
            )
          : ''
      }
      <p style="margin:16px 0 0;font-size:14px;color:#3d5248;">Thank you for choosing DOFVICTO fresh produce.</p>`,
    cta: { label: 'My orders', href: `${getAppUrl()}/portal/orders` },
  })

  return {
    subject: `Order ${payload.orderNumber} — ${statusLabel}`,
    html,
    text: `Order ${payload.orderNumber} is now ${statusLabel}.`,
  }
}

export function invoiceCustomerEmail(payload: {
  customerName: string
  invoiceNumber: string
  orderNumber: string
  items: LineItemEmail[]
  total: string
  dueDate?: string
  amountPaid?: string
}) {
  const balance =
    payload.amountPaid != null
      ? parseFloat(payload.total) - parseFloat(payload.amountPaid)
      : parseFloat(payload.total)

  const html = renderEmailLayout({
    preheader: `Invoice ${payload.invoiceNumber}`,
    title: `Invoice ${escapeHtml(payload.invoiceNumber)}`,
    bodyHtml: `
      <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#3d5248;">
        Dear ${escapeHtml(payload.customerName)}, please find your invoice for order <strong>${escapeHtml(payload.orderNumber)}</strong>.
      </p>
      ${payload.dueDate ? `<p style="margin:0 0 12px;font-size:13px;color:#5c6b63;">Due date: <strong>${escapeHtml(payload.dueDate)}</strong></p>` : ''}
      ${lineItemsTable(
        ['Item', 'Qty', 'Unit price', 'Total'],
        payload.items.map((item) => ({
          cols: [item.description, `${item.quantity} ${item.unit}`, item.unitPrice, item.lineTotal] as [
            string,
            string,
            string,
            string,
          ],
        })),
        'Amount due',
        formatKes(balance),
      )}
      <p style="margin:16px 0 0;font-size:14px;color:#3d5248;">For payment instructions or queries, contact our accounts team.</p>`,
    footerNote: 'Official invoice from DOFVICTO.',
  })

  return {
    subject: `Invoice ${payload.invoiceNumber} — DOFVICTO`,
    html,
    text: `Invoice ${payload.invoiceNumber} for order ${payload.orderNumber}. Amount due: ${formatKes(balance)}`,
  }
}

export function orderStaffNotificationEmail(payload: {
  orderNumber: string
  customerName: string
  status: OrderStatus
  total: string
}) {
  const html = renderEmailLayout({
    preheader: `Order ${payload.orderNumber} updated`,
    title: 'Order update',
    bodyHtml: `
      <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#3d5248;">
        Order <strong>${escapeHtml(payload.orderNumber)}</strong> for ${escapeHtml(payload.customerName)} is now <strong>${escapeHtml(ORDER_STATUS_LABELS[payload.status])}</strong>.
      </p>
      ${detailsTable(
        [
          detailRow('Customer', escapeHtml(payload.customerName)),
          detailRow('Total', escapeHtml(formatKes(payload.total))),
          detailRow('Status', escapeHtml(ORDER_STATUS_LABELS[payload.status])),
        ].join(''),
      )}`,
    cta: {
      label: 'View order',
      href: `${getAppUrl()}/dashboard/orders`,
    },
    footerNote: 'Internal operations notification.',
  })

  return {
    subject: `Order ${payload.orderNumber} — ${ORDER_STATUS_LABELS[payload.status]}`,
    html,
    text: `Order ${payload.orderNumber} (${payload.customerName}) — ${ORDER_STATUS_LABELS[payload.status]}`,
  }
}

export function lowStockStaffEmail(payload: {
  productId: number
  productName: string
  stockQty: string
  reorderLevel: string
  unit: string
}) {
  const rows = [
    detailRow('Product', escapeHtml(payload.productName)),
    detailRow('On hand', `${escapeHtml(payload.stockQty)} ${escapeHtml(payload.unit)}`),
    detailRow('Reorder at', `${escapeHtml(payload.reorderLevel)} ${escapeHtml(payload.unit)}`),
    detailRow('Product ID', `#${payload.productId}`),
  ].join('')

  const html = renderEmailLayout({
    preheader: `Low stock: ${payload.productName}`,
    title: 'Low stock alert',
    bodyHtml: `
      <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#3d5248;">
        Stock has dropped to or below the reorder level. Plan procurement or a stock-in movement.
      </p>
      ${detailsTable(rows)}`,
    cta: {
      label: 'Open inventory',
      href: `${getAppUrl()}/dashboard/inventory`,
    },
    footerNote: 'Inventory notification.',
  })

  return {
    subject: `Low stock: ${payload.productName}`,
    html,
    text: `Low stock: ${payload.productName}\nOn hand: ${payload.stockQty} ${payload.unit}\nReorder: ${payload.reorderLevel}`,
  }
}

const CASH_ON_DELIVERY_NOTE =
  'Payment is due on delivery (cash or M-Pesa). We do not offer credit terms at this time.'

export function deliveryScheduledStaffEmail(payload: {
  orderNumber: string
  deliveryNumber: string
  customerName: string
  deliveryAddress?: string
  source: 'auto' | 'manual'
}) {
  const rows = [
    detailRow('Order', escapeHtml(payload.orderNumber)),
    detailRow('Delivery', escapeHtml(payload.deliveryNumber)),
    detailRow('Customer', escapeHtml(payload.customerName)),
    ...(payload.deliveryAddress ? [detailRow('Drop-off', escapeHtml(payload.deliveryAddress))] : []),
    detailRow('Scheduled via', payload.source === 'auto' ? 'Auto (order confirmed)' : 'Manual'),
  ].join('')

  const html = renderEmailLayout({
    preheader: `Delivery scheduled for ${payload.orderNumber}`,
    title: 'Delivery scheduled',
    bodyHtml: `
      <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#3d5248;">
        A delivery run is on the board. ${CASH_ON_DELIVERY_NOTE}
      </p>
      ${detailsTable(rows)}`,
    cta: {
      label: 'Open deliveries',
      href: `${getAppUrl()}/dashboard/deliveries`,
    },
    footerNote: 'Operations notification.',
  })

  return {
    subject: `Delivery scheduled: ${payload.deliveryNumber}`,
    html,
    text: `Delivery ${payload.deliveryNumber} for order ${payload.orderNumber}`,
  }
}

export function deliveryScheduledCustomerEmail(payload: {
  orderNumber: string
  deliveryNumber: string
  customerName: string
  deliveryAddress?: string
}) {
  const rows = [
    detailRow('Order', escapeHtml(payload.orderNumber)),
    detailRow('Reference', escapeHtml(payload.deliveryNumber)),
    ...(payload.deliveryAddress ? [detailRow('Deliver to', escapeHtml(payload.deliveryAddress))] : []),
  ].join('')

  const html = renderEmailLayout({
    preheader: 'Your DOFVICTO delivery is scheduled',
    title: `Hi ${escapeHtml(payload.customerName.split(' ')[0] || payload.customerName)}`,
    bodyHtml: `
      <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#3d5248;">
        Your fresh produce order is scheduled for delivery. ${CASH_ON_DELIVERY_NOTE}
      </p>
      ${detailsTable(rows)}`,
    footerNote: 'Questions? Reply on WhatsApp or call our team.',
  })

  return {
    subject: `Delivery scheduled — order ${payload.orderNumber}`,
    html,
    text: `Delivery scheduled for order ${payload.orderNumber}. ${CASH_ON_DELIVERY_NOTE}`,
  }
}

export function stockConfirmStaffEmail(payload: {
  orderId: number
  orderNumber: string
  customerName: string
  total: string
}) {
  const html = renderEmailLayout({
    preheader: 'Confirm delivery & deduct stock',
    title: 'Confirm stock deduction',
    bodyHtml: `
      <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#3d5248;">
        Order <strong>${escapeHtml(payload.orderNumber)}</strong> is marked <strong>delivered</strong>.
        Please confirm in the dashboard that goods were delivered to <strong>${escapeHtml(payload.customerName)}</strong>
        before we deduct inventory.
      </p>
      <p style="margin:0 0 16px;font-size:14px;color:#5c6b63;">
        Total: ${escapeHtml(formatKes(payload.total))} · ${CASH_ON_DELIVERY_NOTE}
      </p>`,
    cta: {
      label: 'Confirm stock deduction',
      href: `${getAppUrl()}/dashboard/orders/${payload.orderId}`,
    },
    footerNote: 'Inventory is only reduced after you confirm.',
  })

  return {
    subject: `Action needed: confirm stock for ${payload.orderNumber}`,
    html,
    text: `Confirm stock deduction for delivered order ${payload.orderNumber}`,
  }
}

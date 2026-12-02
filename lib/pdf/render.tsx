import { renderToBuffer } from '@react-pdf/renderer'
import { eq, inArray } from 'drizzle-orm'
import { db } from '@/lib/db'
import { customers, deliveries } from '@/lib/db/schema'
import { getDeliveryById } from '@/lib/deliveries'
import { getInvoiceByOrderId, getInvoicesWithItems } from '@/lib/invoices'
import { invoiceBuyerName, type InvoiceRow } from '@/lib/invoice-types'
import { getOrderById } from '@/lib/orders'
import { getSettings } from '@/lib/settings'
import { DeliveryNotePdf } from '@/lib/pdf/delivery-note-pdf'
import { InvoicePdf } from '@/lib/pdf/invoice-pdf'

export type RenderedPdf = { buffer: Buffer; filename: string }

export function safeFilename(name: string): string {
  return name.replace(/[^\w.\- ]+/g, '').replace(/\s+/g, '-').slice(0, 120) || 'document'
}

async function deliveryNumbersFor(invoice: InvoiceRow): Promise<string[]> {
  if (invoice.orderIds.length === 0) return []
  const rows = await db
    .select({ n: deliveries.deliveryNumber })
    .from(deliveries)
    .where(inArray(deliveries.orderId, invoice.orderIds))
  return rows.map((r) => r.n).sort()
}

export function invoicePdfFilename(invoice: Pick<InvoiceRow, 'invoiceNumber' | 'customerName' | 'customerBusinessName'>): string {
  return `${safeFilename(`${invoice.invoiceNumber} ${invoiceBuyerName(invoice)}`)}.pdf`
}

export async function renderInvoicePdf(invoice: InvoiceRow): Promise<RenderedPdf> {
  const [settings, deliveryNumbers] = await Promise.all([getSettings(), deliveryNumbersFor(invoice)])
  const buffer = await renderToBuffer(
    <InvoicePdf invoice={invoice} settings={settings} deliveryNumbers={deliveryNumbers} generatedAt={new Date()} />,
  )
  return { buffer: Buffer.from(buffer), filename: invoicePdfFilename(invoice) }
}

export async function renderInvoicePdfById(invoiceId: number): Promise<RenderedPdf | null> {
  const [invoice] = await getInvoicesWithItems([invoiceId])
  if (!invoice) return null
  return renderInvoicePdf(invoice)
}

export async function renderDeliveryNotePdf(deliveryId: number): Promise<RenderedPdf | null> {
  const delivery = await getDeliveryById(deliveryId)
  if (!delivery) return null
  const [order, settings, invoice] = await Promise.all([
    getOrderById(delivery.orderId),
    getSettings(),
    getInvoiceByOrderId(delivery.orderId),
  ])
  if (!order) return null
  const [customer] = await db.select().from(customers).where(eq(customers.id, order.customerId)).limit(1)

  const buyerName = customer?.businessName?.trim() || customer?.name || order.customerName
  const buffer = await renderToBuffer(
    <DeliveryNotePdf
      settings={settings}
      deliveryNumber={delivery.deliveryNumber}
      orderNumber={order.orderNumber}
      date={delivery.scheduledDate ?? delivery.createdAt}
      buyerName={buyerName}
      contactName={customer?.name ?? null}
      buyerPhone={delivery.recipientPhone || customer?.phone || null}
      buyerKraPin={customer?.kraPin ?? null}
      deliveryAddress={delivery.deliveryAddress || order.deliveryAddress || customer?.location || null}
      lpoReference={invoice?.lpoReference ?? null}
      invoiceNumber={invoice?.invoiceNumber ?? null}
      driverName={delivery.assignedToName}
      items={(order.items ?? []).map((i) => ({ description: i.description, quantity: i.quantity, unit: i.unit }))}
      generatedAt={new Date()}
    />,
  )
  return { buffer: Buffer.from(buffer), filename: `${safeFilename(`${delivery.deliveryNumber} ${buyerName}`)}.pdf` }
}

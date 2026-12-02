import { getAllCustomers } from '@/lib/customers'
import { getOrderById } from '@/lib/orders'
import { getAllProductsAdmin } from '@/lib/products'
import { getQuotationById } from '@/lib/quotations'
import type { CustomerOption } from '@/components/dashboard/sales-document-form'
import type { LineItemDraft, ProductOption } from '@/components/dashboard/line-items-editor'

/** Shared loader for the new order / new quotation pages. */
export async function loadSalesFormData(opts: { repeatOrderId?: number; fromQuoteId?: number } = {}) {
  const [customers, products] = await Promise.all([getAllCustomers(), getAllProductsAdmin()])
  const customerOptions: CustomerOption[] = customers.map((c) => ({
    id: c.id,
    name: c.name,
    businessName: c.businessName,
    phone: c.phone,
    email: c.email,
    segment: c.segment,
    location: c.location,
  }))
  const productOptions: ProductOption[] = products
    .filter((p) => p.isActive !== false)
    .map((p) => ({ id: p.id, name: p.name, unit: p.unit, unitPrice: p.unitPrice, wholesalePrice: p.wholesalePrice, stockQty: p.stockQty }))

  let initialLines: LineItemDraft[] | undefined
  let customerId: number | undefined
  let k = 0
  const toLine = (l: { productId: number | null; description: string; quantity: string; unit: string; unitPrice: string }): LineItemDraft => ({
    key: `seed-${k++}`,
    productId: l.productId,
    description: l.description,
    quantity: String(parseFloat(l.quantity)),
    unit: l.unit,
    unitPrice: String(parseFloat(l.unitPrice)),
  })
  if (opts.repeatOrderId) {
    const o = await getOrderById(opts.repeatOrderId)
    if (o) {
      customerId = o.customerId
      initialLines = (o.items ?? []).map(toLine)
    }
  } else if (opts.fromQuoteId) {
    const q = await getQuotationById(opts.fromQuoteId)
    if (q) {
      customerId = q.customerId
      initialLines = (q.items ?? []).map(toLine)
    }
  }
  return { customerOptions, productOptions, initialLines, customerId }
}

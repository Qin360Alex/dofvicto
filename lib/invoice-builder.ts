import { inArray } from 'drizzle-orm'
import { db } from '@/lib/db'
import { products } from '@/lib/db/schema'
import type { AppSettings } from '@/lib/settings-types'
import { isTaxCode, lineTax, round2, TAX_CODE_INFO, type TaxCode } from '@/lib/tax'

type SourceLine = {
  productId: number | null
  description: string
  quantity: string
  unit: string
  unitPrice: string
  lineTotal: string
}

export type BuiltInvoiceLine = SourceLine & {
  taxCode: TaxCode
  taxRate: string
  taxAmount: string
}

export type BuiltInvoice = {
  lines: BuiltInvoiceLine[]
  subtotal: string
  taxTotal: string
  total: string
}

/**
 * Freeze each line's eTIMS tax type + VAT at invoice time (product's code, else the business
 * default) and compute net / VAT / gross. Line totals are never changed, so the invoice always
 * matches the order the customer agreed to.
 */
export async function buildInvoiceLines(source: SourceLine[], settings: AppSettings): Promise<BuiltInvoice> {
  const productIds = [...new Set(source.map((l) => l.productId).filter((id): id is number => id != null))]
  const codes = new Map<number, string | null>()
  if (productIds.length) {
    const rows = await db.select({ id: products.id, taxCode: products.taxCode }).from(products).where(inArray(products.id, productIds))
    for (const r of rows) codes.set(r.id, r.taxCode)
  }

  const inclusive = settings.tax.pricesIncludeVat
  let sum = 0
  let tax = 0
  const lines = source.map((l) => {
    const raw = l.productId != null ? codes.get(l.productId) : null
    const taxCode: TaxCode = isTaxCode(raw) ? raw : settings.tax.defaultTaxCode
    const rate = TAX_CODE_INFO[taxCode].rate
    const lt = parseFloat(l.lineTotal) || 0
    const t = lineTax(lt, rate, inclusive)
    sum += lt
    tax += t
    // Explicit fields only — callers pass whole order_item rows (with id/orderId) that must not leak into inserts.
    return {
      productId: l.productId,
      description: l.description,
      quantity: l.quantity,
      unit: l.unit,
      unitPrice: l.unitPrice,
      lineTotal: l.lineTotal,
      taxCode,
      taxRate: rate.toFixed(2),
      taxAmount: t.toFixed(2),
    }
  })

  sum = round2(sum)
  tax = round2(tax)
  const total = inclusive ? sum : round2(sum + tax)
  return {
    lines,
    subtotal: round2(total - tax).toFixed(2),
    taxTotal: tax.toFixed(2),
    total: total.toFixed(2),
  }
}

/** Due date + note from the customer's payment terms (0 = pay on delivery). */
export function paymentTerms(termsDays: number, cashPolicy: string): { dueDate: Date; note: string } {
  const due = new Date()
  if (termsDays > 0) {
    due.setDate(due.getDate() + termsDays)
    return { dueDate: due, note: `Payment due within ${termsDays} days of invoice date.` }
  }
  return { dueDate: due, note: cashPolicy }
}

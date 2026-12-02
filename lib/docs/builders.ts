import { and, asc, eq, inArray, lte } from 'drizzle-orm'
import { db } from '@/lib/db'
import { customers, invoices, payments } from '@/lib/db/schema'
import { getDeliveryById } from '@/lib/deliveries'
import { getInvoiceByOrderId, getInvoicesWithItems } from '@/lib/invoices'
import { invoiceBuyerName } from '@/lib/invoice-types'
import { getOrderById } from '@/lib/orders'
import { getPurchaseOrderById } from '@/lib/purchase-orders'
import { getQuotationById } from '@/lib/quotations'
import { getSettings } from '@/lib/settings'
import { getSupplierById } from '@/lib/suppliers'
import { isTaxCode, summariseTax, TAX_CODE_INFO, type TaxCode } from '@/lib/tax'
import { companyFromSettings, docDate, money, paymentLines, safeFileBase, type BizDoc, type DocColumn, type DocKind } from '@/lib/docs/model'

const MONEY = '#,##0.00'
const QTY = '#,##0.##'

const ITEM_COLUMNS: DocColumn[] = [
  { key: '#', label: '#', width: 0.5 },
  { key: 'description', label: 'Description', width: 5 },
  { key: 'quantity', label: 'Qty', width: 1, align: 'right', numFmt: QTY },
  { key: 'unit', label: 'Unit', width: 0.9, align: 'center' },
  { key: 'unitPrice', label: 'Unit price', width: 1.5, align: 'right', numFmt: MONEY },
  { key: 'lineTotal', label: 'Amount (KES)', width: 1.7, align: 'right', numFmt: MONEY },
]

async function customerLines(customerId: number) {
  const [c] = await db.select().from(customers).where(eq(customers.id, customerId)).limit(1)
  if (!c) return { name: 'Customer', lines: [] as string[] }
  const name = c.businessName?.trim() || c.name
  return {
    name,
    lines: [
      c.businessName && c.name !== c.businessName ? `Attn: ${c.name}` : '',
      c.location ?? '',
      [c.phone, c.email].filter(Boolean).join('  ·  '),
      c.kraPin ? `KRA PIN: ${c.kraPin}` : '',
    ].filter(Boolean),
  }
}

export async function buildInvoiceDoc(id: number): Promise<BizDoc | null> {
  const [inv] = await getInvoicesWithItems([id])
  if (!inv) return null
  const settings = await getSettings()
  const items = inv.items ?? []
  const summary = summariseTax(
    items.map((i) => ({ lineTotal: parseFloat(i.lineTotal) || 0, taxCode: (isTaxCode(i.taxCode) ? i.taxCode : settings.tax.defaultTaxCode) as TaxCode })),
    settings.tax.pricesIncludeVat,
  )
  const total = parseFloat(inv.total) || 0
  const vat = parseFloat(inv.taxTotal) || 0
  const paid = parseFloat(inv.amountPaid) || 0
  const party = await customerLines(inv.customerId)
  return {
    kind: 'invoice',
    title: settings.business.kraPin ? 'TAX INVOICE' : 'INVOICE',
    number: inv.invoiceNumber,
    filenameBase: safeFileBase(`${inv.invoiceNumber} ${invoiceBuyerName(inv)}`),
    company: companyFromSettings(settings),
    meta: [
      { label: 'Invoice no.', value: inv.invoiceNumber },
      { label: 'Invoice date', value: docDate(inv.createdAt) },
      { label: 'Due date', value: docDate(inv.dueDate) },
      ...(inv.etimsInvoiceNumber ? [{ label: 'eTIMS no.', value: inv.etimsInvoiceNumber }] : []),
    ],
    party: { title: 'Bill to', ...party },
    side: {
      title: 'References',
      rows: [
        ...(inv.lpoReference ? [{ label: 'LPO no.', value: inv.lpoReference }] : []),
        ...(inv.grnReference ? [{ label: 'GRN no.', value: inv.grnReference }] : []),
        ...(inv.orderNumber && inv.orderNumber !== '—' ? [{ label: inv.orderIds.length > 1 ? 'Orders' : 'Order', value: inv.orderNumber }] : []),
      ],
    },
    columns: [...ITEM_COLUMNS.slice(0, 5), { key: 'tax', label: 'Tax', width: 0.9, align: 'center' }, ITEM_COLUMNS[5]!],
    rows: items.map((i, idx) => {
      const code = (isTaxCode(i.taxCode) ? i.taxCode : settings.tax.defaultTaxCode) as TaxCode
      return {
        '#': idx + 1,
        description: i.description,
        quantity: parseFloat(i.quantity),
        unit: i.unit,
        unitPrice: parseFloat(i.unitPrice),
        tax: `${code}${TAX_CODE_INFO[code].rate ? ` ${TAX_CODE_INFO[code].rate}%` : ''}`,
        lineTotal: parseFloat(i.lineTotal),
      }
    }),
    totals: [
      { label: 'Net amount', value: `KES ${money(total - vat)}` },
      { label: 'VAT', value: `KES ${money(vat)}` },
      { label: 'Total', value: `KES ${money(total)}`, strong: true },
      ...(paid > 0 ? [{ label: 'Paid', value: `KES ${money(paid)}` }, { label: 'Balance due', value: `KES ${money(Math.max(0, total - paid))}` }] : []),
    ],
    boxes: [
      { title: 'Tax summary (KRA eTIMS)', lines: summary.byCode.map((b) => `${TAX_CODE_INFO[b.code].label}: taxable ${money(b.taxable)} · VAT ${money(b.tax)}`) },
      { title: 'How to pay', lines: [...paymentLines(settings), `Quote ${inv.invoiceNumber} as your reference.`] },
    ],
    notes: inv.notes ?? undefined,
    footer: `${settings.invoice.footerNote ? `${settings.invoice.footerNote} · ` : ''}${inv.invoiceNumber} · Generated ${docDate(new Date())}`,
  }
}

export async function buildQuotationDoc(id: number): Promise<BizDoc | null> {
  const q = await getQuotationById(id)
  if (!q) return null
  const settings = await getSettings()
  const party = await customerLines(q.customerId)
  return {
    kind: 'quotation',
    title: 'QUOTATION',
    number: q.quoteNumber,
    filenameBase: safeFileBase(`${q.quoteNumber} ${party.name}`),
    company: companyFromSettings(settings),
    meta: [
      { label: 'Quote no.', value: q.quoteNumber },
      { label: 'Date', value: docDate(q.createdAt) },
      { label: 'Valid until', value: q.validUntil ? docDate(q.validUntil) : '14 days' },
    ],
    party: { title: 'Prepared for', ...party },
    side: { title: 'Prepared by', rows: [{ label: 'Contact', value: q.createdByName ?? settings.business.tradingName }, { label: 'Phone', value: settings.business.phone }, { label: 'Email', value: settings.business.email }] },
    columns: ITEM_COLUMNS,
    rows: (q.items ?? []).map((i, idx) => ({
      '#': idx + 1,
      description: i.description,
      quantity: parseFloat(i.quantity),
      unit: i.unit,
      unitPrice: parseFloat(i.unitPrice),
      lineTotal: parseFloat(i.lineTotal),
    })),
    totals: [{ label: 'Total', value: `KES ${money(q.total)}`, strong: true }],
    boxes: [
      {
        title: 'Terms',
        lines: [
          `Prices ${settings.tax.pricesIncludeVat ? 'include' : 'exclude'} VAT where applicable.`,
          'Subject to availability at the time of order.',
          'Delivery within Nairobi on the agreed date.',
        ],
      },
      { title: 'To accept', lines: [`Reply to this quotation or call ${settings.business.phone}.`, `Quote ${q.quoteNumber} on your LPO.`] },
    ],
    notes: q.notes ?? undefined,
    footer: `${q.quoteNumber} · ${party.name} · Generated ${docDate(new Date())}`,
  }
}

export async function buildPurchaseOrderDoc(id: number): Promise<BizDoc | null> {
  const po = await getPurchaseOrderById(id)
  if (!po) return null
  const [settings, supplier] = await Promise.all([getSettings(), getSupplierById(po.supplierId)])
  return {
    kind: 'purchase_order',
    title: 'PURCHASE ORDER',
    number: po.poNumber,
    filenameBase: safeFileBase(`${po.poNumber} ${po.supplierName}`),
    company: companyFromSettings(settings),
    meta: [
      { label: 'PO no.', value: po.poNumber },
      { label: 'Date', value: docDate(po.createdAt) },
      { label: 'Expected', value: po.expectedDate ? docDate(po.expectedDate) : 'As agreed' },
      { label: 'Status', value: po.status.charAt(0).toUpperCase() + po.status.slice(1) },
    ],
    party: {
      title: 'Supplier',
      name: po.supplierName,
      lines: [supplier?.farmName ?? '', supplier?.location ?? '', [supplier?.phone, supplier?.email].filter(Boolean).join('  ·  ')].filter(Boolean),
    },
    side: { title: 'Deliver to', rows: [{ label: 'Site', value: settings.business.physicalAddress || 'Nairobi packhouse' }, { label: 'Contact', value: settings.business.phone }] },
    columns: ITEM_COLUMNS.map((c) => (c.key === 'unitPrice' ? { ...c, label: 'Unit cost' } : c)),
    rows: (po.items ?? []).map((i, idx) => ({
      '#': idx + 1,
      description: i.description,
      quantity: parseFloat(i.quantity),
      unit: i.unit,
      unitPrice: parseFloat(i.unitCost),
      lineTotal: parseFloat(i.lineTotal),
    })),
    totals: [
      { label: 'Total', value: `KES ${money(po.total)}`, strong: true },
      ...(parseFloat(po.amountPaid) > 0 ? [{ label: 'Paid', value: `KES ${money(po.amountPaid)}` }] : []),
    ],
    boxes: [{ title: 'Instructions', lines: ['Quote this PO number on your delivery note and invoice.', 'Produce must meet the agreed grade; rejects are returned.'] }],
    notes: po.notes ?? undefined,
    signatures: [{ title: 'Authorised by (DOFVICTO)', name: po.createdByName ?? undefined }, { title: 'Accepted by (supplier)' }],
    footer: `${po.poNumber} · ${po.supplierName} · Generated ${docDate(new Date())}`,
  }
}

export async function buildDeliveryNoteDoc(deliveryId: number): Promise<BizDoc | null> {
  const delivery = await getDeliveryById(deliveryId)
  if (!delivery) return null
  const [order, settings, invoice] = await Promise.all([getOrderById(delivery.orderId), getSettings(), getInvoiceByOrderId(delivery.orderId)])
  if (!order) return null
  const party = await customerLines(order.customerId)
  return {
    kind: 'delivery_note',
    title: 'DELIVERY NOTE',
    number: delivery.deliveryNumber,
    filenameBase: safeFileBase(`${delivery.deliveryNumber} ${party.name}`),
    company: companyFromSettings(settings),
    meta: [
      { label: 'Delivery note', value: delivery.deliveryNumber },
      { label: 'Date', value: docDate(delivery.scheduledDate ?? delivery.createdAt) },
      { label: 'Order', value: order.orderNumber },
      ...(order.lpoReference || invoice?.lpoReference ? [{ label: 'LPO no.', value: (order.lpoReference || invoice?.lpoReference)! }] : []),
      ...(invoice ? [{ label: 'Invoice', value: invoice.invoiceNumber }] : []),
    ],
    party: { title: 'Deliver to', name: party.name, lines: [delivery.deliveryAddress || order.deliveryAddress || '', ...party.lines].filter(Boolean) },
    columns: [
      { key: '#', label: '#', width: 0.5 },
      { key: 'description', label: 'Item', width: 5 },
      { key: 'quantity', label: 'Qty sent', width: 1.2, align: 'right', numFmt: QTY },
      { key: 'unit', label: 'Unit', width: 1, align: 'center' },
      { key: 'received', label: 'Qty received', width: 1.5, align: 'center' },
      { key: 'remarks', label: 'Remarks', width: 2.2 },
    ],
    rows: (order.items ?? []).map((i, idx) => ({ '#': idx + 1, description: i.description, quantity: parseFloat(i.quantity), unit: i.unit, received: '', remarks: '' })),
    totals: [],
    boxes: [{ title: 'Instructions to receiver', lines: ['Check quantities and quality on arrival, note what was received, then sign and stamp.', 'Return one signed copy to the driver.'] }],
    signatures: [{ title: 'Delivered by (DOFVICTO)', name: delivery.assignedToName ?? undefined }, { title: 'Received by (customer)' }],
    footer: `${delivery.deliveryNumber} · ${party.name} · Generated ${docDate(new Date())}`,
  }
}

/** Statement of account: invoices (debits) and payments (credits) with a running balance. */
export async function buildStatementDoc(customerId: number, from?: Date, to?: Date): Promise<BizDoc | null> {
  const [c] = await db.select().from(customers).where(eq(customers.id, customerId)).limit(1)
  if (!c) return null
  const settings = await getSettings()
  const end = to ?? new Date()
  const start = from ?? new Date(end.getFullYear(), end.getMonth() - 2, 1)

  const invAll = await db
    .select({ id: invoices.id, number: invoices.invoiceNumber, total: invoices.total, createdAt: invoices.createdAt, status: invoices.status, lpo: invoices.lpoReference, due: invoices.dueDate })
    .from(invoices)
    .where(and(eq(invoices.customerId, customerId), lte(invoices.createdAt, end)))
    .orderBy(asc(invoices.createdAt))
  const live = invAll.filter((i) => i.status !== 'cancelled')
  const invIds = live.map((i) => i.id)
  const payAll = invIds.length
    ? await db
        .select({ amount: payments.amount, paidAt: payments.paidAt, method: payments.method, invoiceId: payments.invoiceId, notes: payments.notes })
        .from(payments)
        .where(and(eq(payments.direction, 'in'), inArray(payments.invoiceId, invIds), lte(payments.paidAt, end)))
        .orderBy(asc(payments.paidAt))
    : []
  const numberOf = new Map(live.map((i) => [i.id, i.number]))

  let opening = 0
  for (const i of live) if (i.createdAt < start) opening += parseFloat(i.total)
  for (const p of payAll) if (p.paidAt < start) opening -= parseFloat(p.amount)

  type Entry = { date: Date; ref: string; description: string; debit: number; credit: number }
  const entries: Entry[] = [
    ...live
      .filter((i) => i.createdAt >= start)
      .map((i) => ({ date: i.createdAt, ref: i.number, description: `Invoice${i.lpo ? ` · LPO ${i.lpo}` : ''}`, debit: parseFloat(i.total), credit: 0 })),
    ...payAll
      .filter((p) => p.paidAt >= start)
      .map((p) => ({
        date: p.paidAt,
        ref: p.invoiceId ? numberOf.get(p.invoiceId) ?? '' : '',
        description: `Payment received · ${p.method === 'mpesa' ? 'M-Pesa' : p.method.charAt(0).toUpperCase() + p.method.slice(1)}`,
        debit: 0,
        credit: parseFloat(p.amount),
      })),
  ].sort((a, b) => a.date.getTime() - b.date.getTime())

  let balance = opening
  const rows: BizDoc['rows'] = [{ date: docDate(start), ref: '', description: 'Opening balance', debit: '', credit: '', balance: Math.round(opening * 100) / 100 }]
  let debits = 0
  let credits = 0
  for (const e of entries) {
    balance += e.debit - e.credit
    debits += e.debit
    credits += e.credit
    rows.push({ date: docDate(e.date), ref: e.ref, description: e.description, debit: e.debit || '', credit: e.credit || '', balance: Math.round(balance * 100) / 100 })
  }

  // Ageing of what is still open at the end date
  const paidBy = new Map<number, number>()
  for (const p of payAll) if (p.invoiceId) paidBy.set(p.invoiceId, (paidBy.get(p.invoiceId) ?? 0) + parseFloat(p.amount))
  const buckets = { current: 0, d30: 0, d60: 0, d90: 0 }
  for (const i of live) {
    const open = parseFloat(i.total) - (paidBy.get(i.id) ?? 0)
    if (open <= 0.005) continue
    const days = Math.floor((end.getTime() - (i.due ?? i.createdAt).getTime()) / 864e5)
    if (days <= 0) buckets.current += open
    else if (days <= 30) buckets.d30 += open
    else if (days <= 60) buckets.d60 += open
    else buckets.d90 += open
  }

  const name = c.businessName?.trim() || c.name
  return {
    kind: 'statement',
    title: 'STATEMENT',
    number: `${name} ${docDate(end)}`,
    filenameBase: safeFileBase(`Statement ${name} ${end.toISOString().slice(0, 10)}`),
    company: companyFromSettings(settings),
    meta: [
      { label: 'Period', value: `${docDate(start)} – ${docDate(end)}` },
      { label: 'Statement date', value: docDate(new Date()) },
      { label: 'Balance due', value: `KES ${money(balance)}` },
    ],
    party: { title: 'Customer', ...(await customerLines(customerId)) },
    side: {
      title: 'Ageing (unpaid)',
      rows: [
        { label: 'Not yet due', value: `KES ${money(buckets.current)}` },
        { label: '1–30 days', value: `KES ${money(buckets.d30)}` },
        { label: '31–60 days', value: `KES ${money(buckets.d60)}` },
        { label: 'Over 60 days', value: `KES ${money(buckets.d90)}` },
      ],
    },
    columns: [
      { key: 'date', label: 'Date', width: 1.4 },
      { key: 'ref', label: 'Reference', width: 1.6 },
      { key: 'description', label: 'Description', width: 3.2 },
      { key: 'debit', label: 'Invoiced', width: 1.4, align: 'right', numFmt: MONEY },
      { key: 'credit', label: 'Paid', width: 1.4, align: 'right', numFmt: MONEY },
      { key: 'balance', label: 'Balance', width: 1.5, align: 'right', numFmt: MONEY },
    ],
    rows,
    totals: [
      { label: 'Invoiced this period', value: `KES ${money(debits)}` },
      { label: 'Paid this period', value: `KES ${money(credits)}` },
      { label: 'Balance due', value: `KES ${money(balance)}`, strong: true },
    ],
    boxes: [{ title: 'How to pay', lines: paymentLines(settings).length ? paymentLines(settings) : [`Contact ${settings.business.phone}`] }],
    footer: `Statement · ${name} · Generated ${docDate(new Date())}`,
  }
}

export async function buildDoc(kind: DocKind, id: number, opts: { from?: Date; to?: Date } = {}): Promise<BizDoc | null> {
  switch (kind) {
    case 'invoice':
      return buildInvoiceDoc(id)
    case 'quotation':
      return buildQuotationDoc(id)
    case 'purchase_order':
      return buildPurchaseOrderDoc(id)
    case 'delivery_note':
      return buildDeliveryNoteDoc(id)
    case 'statement':
      return buildStatementDoc(id, opts.from, opts.to)
  }
}


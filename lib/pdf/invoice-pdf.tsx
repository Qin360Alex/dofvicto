import { Document, Page, Text, View } from '@react-pdf/renderer'
import type { InvoiceRow } from '@/lib/invoice-types'
import { invoiceBuyerName } from '@/lib/invoice-types'
import type { AppSettings } from '@/lib/settings-types'
import { isTaxCode, summariseTax, TAX_CODE_INFO, type TaxCode } from '@/lib/tax'
import { PDF_COLORS, pdfDate, pdfMoney, pdfQty, pdfStyles as s } from '@/lib/pdf/theme'

export type InvoicePdfData = {
  invoice: InvoiceRow
  settings: AppSettings
  deliveryNumbers: string[]
  generatedAt: Date
}

function KV({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null
  return (
    <View style={s.kvRow}>
      <Text style={s.kvLabel}>{label}</Text>
      <Text style={s.kvValue}>{value}</Text>
    </View>
  )
}

const COL = { no: 18, desc: 0, qty: 46, unit: 38, price: 62, tax: 44, amount: 74 }

export function InvoicePdf({ invoice, settings, deliveryNumbers, generatedAt }: InvoicePdfData) {
  const biz = settings.business
  const pay = settings.payment
  const items = invoice.items ?? []
  const lines = items.map((i) => ({
    lineTotal: parseFloat(i.lineTotal) || 0,
    taxCode: (isTaxCode(i.taxCode) ? i.taxCode : settings.tax.defaultTaxCode) as TaxCode,
  }))
  const summary = summariseTax(lines, settings.tax.pricesIncludeVat)
  // Stored totals win (they were frozen at invoice time); summary only explains the split.
  const total = parseFloat(invoice.total) || summary.gross
  const taxTotal = parseFloat(invoice.taxTotal) || 0
  const net = total - taxTotal
  const paid = parseFloat(invoice.amountPaid) || 0
  const balance = Math.max(0, total - paid)
  const hasVat = taxTotal > 0 || summary.byCode.some((b) => b.code === 'B' || b.code === 'E')
  const title = hasVat || biz.kraPin ? 'TAX INVOICE' : 'INVOICE'
  const mpesa = [pay.mpesaPaybill && `Paybill ${pay.mpesaPaybill}${pay.mpesaAccount ? ` · Acc ${pay.mpesaAccount}` : ''}`, pay.mpesaTill && `Till ${pay.mpesaTill}`]
    .filter(Boolean)
    .join('   ')
  const bank = [pay.bankName, pay.bankBranch && `${pay.bankBranch} branch`, pay.bankAccountName, pay.bankAccountNumber && `A/C ${pay.bankAccountNumber}`]
    .filter(Boolean)
    .join(' · ')

  return (
    <Document
      title={`${invoice.invoiceNumber} — ${invoiceBuyerName(invoice)}`}
      author={biz.legalName}
      subject={`Invoice ${invoice.invoiceNumber}`}
      creator="DOFVICTO operations"
      producer="DOFVICTO operations"
    >
      <Page size="A4" style={s.page} wrap>
        <View style={s.topBar} fixed />
        <View style={s.topBarAccent} fixed />

        {/* Header */}
        <View style={s.headerRow}>
          <View style={{ maxWidth: 300 }}>
            <Text style={s.brand}>{(biz.tradingName || biz.legalName).toUpperCase()}</Text>
            {biz.tradingName && biz.legalName && biz.tradingName !== biz.legalName ? (
              <Text style={s.brandSub}>{biz.legalName}</Text>
            ) : null}
            <View style={{ marginTop: 6 }}>
              {biz.physicalAddress ? <Text style={s.companyLine}>{biz.physicalAddress}</Text> : null}
              {biz.postalAddress ? <Text style={s.companyLine}>{biz.postalAddress}</Text> : null}
              <Text style={s.companyLine}>{[biz.phone, biz.email].filter(Boolean).join('  ·  ')}</Text>
              {biz.website ? <Text style={s.companyLine}>{biz.website}</Text> : null}
              {biz.kraPin ? (
                <Text style={[s.companyLine, { marginTop: 3, color: PDF_COLORS.ink }]}>
                  KRA PIN: <Text style={s.strong}>{biz.kraPin}</Text>
                </Text>
              ) : null}
            </View>
          </View>
          <View>
            <Text style={s.docTitle}>{title}</Text>
            <View style={s.metaTable}>
              <View style={s.metaRow}>
                <Text style={s.metaLabel}>Invoice no.</Text>
                <Text style={s.metaValue}>{invoice.invoiceNumber}</Text>
              </View>
              <View style={s.metaRow}>
                <Text style={s.metaLabel}>Invoice date</Text>
                <Text style={s.metaValue}>{pdfDate(invoice.createdAt)}</Text>
              </View>
              <View style={s.metaRow}>
                <Text style={s.metaLabel}>Due date</Text>
                <Text style={s.metaValue}>{pdfDate(invoice.dueDate)}</Text>
              </View>
              {invoice.etimsInvoiceNumber ? (
                <View style={s.metaRow}>
                  <Text style={s.metaLabel}>eTIMS no.</Text>
                  <Text style={s.metaValue}>{invoice.etimsInvoiceNumber}</Text>
                </View>
              ) : null}
            </View>
          </View>
        </View>

        <View style={s.divider} />

        {/* Bill to / references */}
        <View style={s.boxes}>
          <View style={s.box}>
            <Text style={s.boxTitle}>Bill to</Text>
            <Text style={[s.strong, { fontSize: 10.5 }]}>{invoiceBuyerName(invoice)}</Text>
            {invoice.customerBusinessName && invoice.customerName !== invoice.customerBusinessName ? (
              <Text style={s.muted}>Attn: {invoice.customerName}</Text>
            ) : null}
            {invoice.customerLocation ? <Text style={s.muted}>{invoice.customerLocation}</Text> : null}
            <Text style={s.muted}>{[invoice.customerPhone, invoice.customerEmail].filter(Boolean).join('  ·  ')}</Text>
            {invoice.customerKraPin ? (
              <Text style={{ marginTop: 3 }}>
                KRA PIN: <Text style={s.strong}>{invoice.customerKraPin}</Text>
              </Text>
            ) : null}
          </View>
          <View style={s.box}>
            <Text style={s.boxTitle}>References</Text>
            <KV label="LPO no." value={invoice.lpoReference} />
            <KV label="GRN no." value={invoice.grnReference} />
            <KV label={invoice.orderIds.length > 1 || invoice.isConsolidated ? 'Orders' : 'Order'} value={invoice.orderNumber} />
            <KV label={deliveryNumbers.length > 1 ? 'Delivery notes' : 'Delivery note'} value={deliveryNumbers.join(', ')} />
            {!invoice.lpoReference && !invoice.grnReference && deliveryNumbers.length === 0 && !invoice.orderNumber ? (
              <Text style={s.muted}>—</Text>
            ) : null}
          </View>
        </View>

        {/* Items */}
        <View style={s.table}>
          <View style={s.th} fixed>
            <Text style={{ width: COL.no }}>#</Text>
            <Text style={{ flex: 1 }}>Description</Text>
            <Text style={[{ width: COL.qty }, s.right]}>Qty</Text>
            <Text style={[{ width: COL.unit }, s.center]}>Unit</Text>
            <Text style={[{ width: COL.price }, s.right]}>Unit price</Text>
            <Text style={[{ width: COL.tax }, s.center]}>Tax</Text>
            <Text style={[{ width: COL.amount }, s.right]}>Amount</Text>
          </View>
          {items.map((item, idx) => {
            const code = (isTaxCode(item.taxCode) ? item.taxCode : settings.tax.defaultTaxCode) as TaxCode
            return (
              <View key={item.id} style={[s.tr, idx % 2 === 1 ? s.trZebra : {}]} wrap={false}>
                <Text style={[{ width: COL.no }, s.muted]}>{idx + 1}</Text>
                <Text style={{ flex: 1, paddingRight: 6 }}>{item.description}</Text>
                <Text style={[{ width: COL.qty }, s.right]}>{pdfQty(item.quantity)}</Text>
                <Text style={[{ width: COL.unit }, s.center, s.muted]}>{item.unit}</Text>
                <Text style={[{ width: COL.price }, s.right]}>{pdfMoney(item.unitPrice)}</Text>
                <Text style={[{ width: COL.tax }, s.center, s.muted]}>
                  {code}
                  {TAX_CODE_INFO[code].rate ? ` ${TAX_CODE_INFO[code].rate}%` : ''}
                </Text>
                <Text style={[{ width: COL.amount }, s.right, s.strong]}>{pdfMoney(item.lineTotal)}</Text>
              </View>
            )
          })}
          {items.length === 0 ? (
            <View style={s.tr}>
              <Text style={s.muted}>No line items.</Text>
            </View>
          ) : null}
        </View>

        {/* Tax summary + totals */}
        <View style={s.totalsWrap} wrap={false}>
          <View style={{ flex: 1 }}>
            <View style={s.panel}>
              <Text style={s.boxTitle}>Tax summary (KRA eTIMS)</Text>
              <View style={[s.kvRow, { marginBottom: 2 }]}>
                <Text style={[s.muted, { width: 92 }]}>Tax type</Text>
                <Text style={[s.muted, { width: 80, textAlign: 'right' }]}>Taxable</Text>
                <Text style={[s.muted, { width: 70, textAlign: 'right' }]}>VAT</Text>
              </View>
              {summary.byCode.map((b) => (
                <View key={b.code} style={s.kvRow}>
                  <Text style={{ width: 92 }}>{TAX_CODE_INFO[b.code].label}</Text>
                  <Text style={{ width: 80, textAlign: 'right' }}>{pdfMoney(b.taxable)}</Text>
                  <Text style={{ width: 70, textAlign: 'right' }}>{pdfMoney(b.tax)}</Text>
                </View>
              ))}
              <Text style={s.note}>
                Prices are {settings.tax.pricesIncludeVat ? 'inclusive' : 'exclusive'} of VAT where applicable.
              </Text>
            </View>
          </View>
          <View style={s.totals}>
            <View style={s.totalRow}>
              <Text style={s.muted}>Net amount</Text>
              <Text>KES {pdfMoney(net)}</Text>
            </View>
            <View style={s.totalRow}>
              <Text style={s.muted}>VAT</Text>
              <Text>KES {pdfMoney(taxTotal)}</Text>
            </View>
            <View style={s.grandRow}>
              <Text style={s.strong}>Total</Text>
              <Text style={s.strong}>KES {pdfMoney(total)}</Text>
            </View>
            {paid > 0 ? (
              <>
                <View style={[s.totalRow, { marginTop: 4 }]}>
                  <Text style={s.muted}>Paid</Text>
                  <Text>KES {pdfMoney(paid)}</Text>
                </View>
                <View style={s.totalRow}>
                  <Text style={s.strong}>Balance due</Text>
                  <Text style={s.strong}>KES {pdfMoney(balance)}</Text>
                </View>
              </>
            ) : null}
          </View>
        </View>

        {/* Payment + eTIMS */}
        <View style={[s.boxes, { marginTop: 14 }]} wrap={false}>
          <View style={s.box}>
            <Text style={s.boxTitle}>How to pay</Text>
            {mpesa ? (
              <Text>
                M-Pesa: <Text style={s.strong}>{mpesa}</Text>
              </Text>
            ) : null}
            {bank ? (
              <Text style={{ marginTop: 2 }}>
                Bank: <Text style={s.strong}>{bank}</Text>
              </Text>
            ) : null}
            {!mpesa && !bank ? <Text style={s.muted}>Contact {biz.phone || biz.email} for payment details.</Text> : null}
            <Text style={s.note}>Please quote {invoice.invoiceNumber} as your payment reference.</Text>
          </View>
          <View style={s.box}>
            <Text style={s.boxTitle}>KRA eTIMS</Text>
            {invoice.etimsInvoiceNumber ? (
              <>
                <KV label="Invoice no." value={invoice.etimsInvoiceNumber} />
                <KV label="CU serial" value={invoice.etimsCuSerial} />
                <Text style={s.note}>Validated on KRA eTIMS. The signed eTIMS copy is the tax document.</Text>
              </>
            ) : (
              <Text style={s.muted}>
                This invoice is transmitted to KRA through eTIMS. The eTIMS-signed copy (with KRA QR code) is the official
                tax invoice.
              </Text>
            )}
          </View>
        </View>

        {invoice.notes ? (
          <View style={{ marginTop: 12 }} wrap={false}>
            <Text style={s.boxTitle}>Notes</Text>
            <Text style={s.muted}>{invoice.notes}</Text>
          </View>
        ) : null}

        <View style={s.footer} fixed>
          <Text style={{ maxWidth: 420 }}>
            {settings.invoice.footerNote ? `${settings.invoice.footerNote}  ·  ` : ''}
            {invoice.invoiceNumber} · Generated {pdfDate(generatedAt)}
          </Text>
          <Text render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />
        </View>
      </Page>
    </Document>
  )
}

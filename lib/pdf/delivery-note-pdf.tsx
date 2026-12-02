import { Document, Page, Text, View } from '@react-pdf/renderer'
import type { AppSettings } from '@/lib/settings-types'
import { PDF_COLORS, pdfDate, pdfQty, pdfStyles as s } from '@/lib/pdf/theme'

export type DeliveryNotePdfData = {
  settings: AppSettings
  deliveryNumber: string
  orderNumber: string
  date: Date
  buyerName: string
  contactName: string | null
  buyerPhone: string | null
  buyerKraPin: string | null
  deliveryAddress: string | null
  lpoReference: string | null
  invoiceNumber: string | null
  driverName: string | null
  items: { description: string; quantity: string; unit: string }[]
  generatedAt: Date
}

function SignBlock({ title, name }: { title: string; name?: string | null }) {
  const line = { borderBottomWidth: 1, borderBottomColor: PDF_COLORS.ink, height: 18, marginBottom: 2 }
  return (
    <View style={[s.box, { minHeight: 132 }]}>
      <Text style={s.boxTitle}>{title}</Text>
      <View style={{ marginTop: 4 }}>
        <Text style={[line, { paddingTop: 5, fontFamily: 'Helvetica-Bold' }]}>{name || ' '}</Text>
        <Text style={s.muted}>Name</Text>
      </View>
      <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
        <View style={{ flex: 1 }}>
          <View style={line} />
          <Text style={s.muted}>Signature</Text>
        </View>
        <View style={{ width: 62 }}>
          <View style={line} />
          <Text style={s.muted}>Date & time</Text>
        </View>
      </View>
    </View>
  )
}

export function DeliveryNotePdf(d: DeliveryNotePdfData) {
  const biz = d.settings.business
  return (
    <Document title={`${d.deliveryNumber} — Delivery note`} author={biz.legalName} creator="DOFVICTO operations">
      <Page size="A4" style={s.page}>
        <View style={s.topBar} fixed />
        <View style={s.topBarAccent} fixed />

        <View style={s.headerRow}>
          <View style={{ maxWidth: 300 }}>
            <Text style={s.brand}>{(biz.tradingName || biz.legalName).toUpperCase()}</Text>
            <View style={{ marginTop: 6 }}>
              {biz.physicalAddress ? <Text style={s.companyLine}>{biz.physicalAddress}</Text> : null}
              <Text style={s.companyLine}>{[biz.phone, biz.email].filter(Boolean).join('  ·  ')}</Text>
              {biz.kraPin ? <Text style={s.companyLine}>KRA PIN: {biz.kraPin}</Text> : null}
            </View>
          </View>
          <View>
            <Text style={s.docTitle}>DELIVERY NOTE</Text>
            <View style={s.metaTable}>
              <View style={s.metaRow}>
                <Text style={s.metaLabel}>Delivery note</Text>
                <Text style={s.metaValue}>{d.deliveryNumber}</Text>
              </View>
              <View style={s.metaRow}>
                <Text style={s.metaLabel}>Date</Text>
                <Text style={s.metaValue}>{pdfDate(d.date)}</Text>
              </View>
              <View style={s.metaRow}>
                <Text style={s.metaLabel}>Order</Text>
                <Text style={s.metaValue}>{d.orderNumber}</Text>
              </View>
              {d.lpoReference ? (
                <View style={s.metaRow}>
                  <Text style={s.metaLabel}>LPO no.</Text>
                  <Text style={s.metaValue}>{d.lpoReference}</Text>
                </View>
              ) : null}
              {d.invoiceNumber ? (
                <View style={s.metaRow}>
                  <Text style={s.metaLabel}>Invoice</Text>
                  <Text style={s.metaValue}>{d.invoiceNumber}</Text>
                </View>
              ) : null}
            </View>
          </View>
        </View>

        <View style={s.divider} />

        <View style={s.boxes}>
          <View style={s.box}>
            <Text style={s.boxTitle}>Deliver to</Text>
            <Text style={[s.strong, { fontSize: 10.5 }]}>{d.buyerName}</Text>
            {d.contactName && d.contactName !== d.buyerName ? <Text style={s.muted}>Attn: {d.contactName}</Text> : null}
            {d.deliveryAddress ? <Text>{d.deliveryAddress}</Text> : null}
            {d.buyerPhone ? <Text style={s.muted}>{d.buyerPhone}</Text> : null}
            {d.buyerKraPin ? <Text style={s.muted}>KRA PIN: {d.buyerKraPin}</Text> : null}
          </View>
          <View style={s.box}>
            <Text style={s.boxTitle}>Instructions to receiver</Text>
            <Text style={s.muted}>
              Please check quantities and quality on arrival, record what was received below, then sign and stamp. Return
              one signed copy to the driver.
            </Text>
          </View>
        </View>

        <View style={s.table}>
          <View style={s.th} fixed>
            <Text style={{ width: 18 }}>#</Text>
            <Text style={{ flex: 1 }}>Item</Text>
            <Text style={{ width: 60, textAlign: 'right' }}>Qty sent</Text>
            <Text style={{ width: 44, textAlign: 'center' }}>Unit</Text>
            <Text style={{ width: 70, textAlign: 'center' }}>Qty received</Text>
            <Text style={{ width: 110 }}>Remarks</Text>
          </View>
          {d.items.map((item, idx) => (
            <View key={idx} style={[s.tr, { minHeight: 24 }, idx % 2 === 1 ? s.trZebra : {}]} wrap={false}>
              <Text style={[{ width: 18 }, s.muted]}>{idx + 1}</Text>
              <Text style={{ flex: 1, paddingRight: 6 }}>{item.description}</Text>
              <Text style={[{ width: 60, textAlign: 'right' }, s.strong]}>{pdfQty(item.quantity)}</Text>
              <Text style={[{ width: 44, textAlign: 'center' }, s.muted]}>{item.unit}</Text>
              <View style={{ width: 70, alignItems: 'center' }}>
                <View style={{ width: 52, height: 14, borderBottomWidth: 1, borderBottomColor: PDF_COLORS.line }} />
              </View>
              <View style={{ width: 110 }}>
                <View style={{ height: 14, borderBottomWidth: 1, borderBottomColor: PDF_COLORS.line }} />
              </View>
            </View>
          ))}
        </View>
        <Text style={s.note}>
          {d.items.length} line{d.items.length === 1 ? '' : 's'} · Prices are shown on the invoice, not on this note.
        </Text>

        <View style={[s.boxes, { marginTop: 18 }]} wrap={false}>
          <SignBlock title="Delivered by (DOFVICTO)" name={d.driverName} />
          <SignBlock title="Received by (customer)" />
          <View style={[s.box, { minHeight: 132, alignItems: 'center', justifyContent: 'center' }]}>
            <Text style={[s.boxTitle, { position: 'absolute', top: 10, left: 10 }]}>Store stamp</Text>
            <View
              style={{
                width: 96,
                height: 96,
                borderRadius: 48,
                borderWidth: 1,
                borderStyle: 'dashed',
                borderColor: PDF_COLORS.line,
                marginTop: 12,
              }}
            />
          </View>
        </View>

        <View style={s.footer} fixed>
          <Text>
            {d.deliveryNumber} · {d.buyerName} · Generated {pdfDate(d.generatedAt)}
          </Text>
          <Text render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />
        </View>
      </Page>
    </Document>
  )
}

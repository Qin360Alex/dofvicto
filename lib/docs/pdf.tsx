import { Document, Image, Page, Text, View, renderToBuffer } from '@react-pdf/renderer'
import { LOGO_MARK_JPEG_BASE64 } from '@/lib/brand/logo-mark'
import { PDF_COLORS, pdfStyles as s } from '@/lib/pdf/theme'
import { cellText, type BizDoc } from '@/lib/docs/model'

export const LOGO_DATA_URI = `data:image/jpeg;base64,${LOGO_MARK_JPEG_BASE64}`

/** Logo + company block used by every DOFVICTO PDF. */
export function PdfBrandHeader({ company, title, meta }: { company: BizDoc['company']; title: string; meta: BizDoc['meta'] }) {
  return (
    <View style={s.headerRow}>
      <View style={{ flexDirection: 'row', width: 300 }}>
        {/* eslint-disable-next-line jsx-a11y/alt-text */}
        <Image src={LOGO_DATA_URI} style={{ width: 58, height: 47, borderRadius: 8, marginRight: 10 }} />
        <View style={{ width: 232 }}>
          <Text style={s.brand}>{company.name.toUpperCase()}</Text>
          {company.legalName && company.legalName !== company.name ? <Text style={s.brandSub}>{company.legalName}</Text> : null}
          <View style={{ marginTop: 4 }}>
            {company.lines.map((l) => (
              <Text key={l} style={s.companyLine}>
                {l}
              </Text>
            ))}
            {company.kraPin ? (
              <Text style={[s.companyLine, { marginTop: 2, color: PDF_COLORS.ink }]}>
                KRA PIN: <Text style={s.strong}>{company.kraPin}</Text>
              </Text>
            ) : null}
          </View>
        </View>
      </View>
      <View>
        <Text style={s.docTitle}>{title}</Text>
        <View style={s.metaTable}>
          {meta.map((m) => (
            <View key={m.label} style={s.metaRow}>
              <Text style={s.metaLabel}>{m.label}</Text>
              <Text style={s.metaValue}>{m.value}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  )
}

function Sign({ title, name }: { title: string; name?: string }) {
  const line = { borderBottomWidth: 1, borderBottomColor: PDF_COLORS.ink, height: 18, marginBottom: 2 }
  return (
    <View style={[s.box, { minHeight: 110 }]}>
      <Text style={s.boxTitle}>{title}</Text>
      <Text style={[line, { paddingTop: 5, fontFamily: 'Helvetica-Bold' }]}>{name || ' '}</Text>
      <Text style={s.muted}>Name</Text>
      <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
        <View style={{ flex: 1 }}>
          <View style={line} />
          <Text style={s.muted}>Signature</Text>
        </View>
        <View style={{ width: 62 }}>
          <View style={line} />
          <Text style={s.muted}>Date</Text>
        </View>
      </View>
    </View>
  )
}

export function BizDocPdf({ doc }: { doc: BizDoc }) {
  const totalWidth = doc.columns.reduce((a, c) => a + c.width, 0)
  return (
    <Document title={`${doc.number} — ${doc.party.name}`} author={doc.company.legalName} creator="DOFVICTO operations" producer="DOFVICTO operations">
      <Page size="A4" style={s.page} wrap>
        <View style={s.topBar} fixed />
        <View style={s.topBarAccent} fixed />

        <PdfBrandHeader company={doc.company} title={doc.title} meta={doc.meta} />
        <View style={s.divider} />

        <View style={s.boxes}>
          <View style={s.box}>
            <Text style={s.boxTitle}>{doc.party.title}</Text>
            <Text style={[s.strong, { fontSize: 10.5 }]}>{doc.party.name}</Text>
            {doc.party.lines.map((l) => (
              <Text key={l} style={s.muted}>
                {l}
              </Text>
            ))}
          </View>
          {doc.side ? (
            <View style={s.box}>
              <Text style={s.boxTitle}>{doc.side.title}</Text>
              {doc.side.rows.map((r) => (
                <View key={r.label} style={s.kvRow}>
                  <Text style={s.kvLabel}>{r.label}</Text>
                  <Text style={s.kvValue}>{r.value}</Text>
                </View>
              ))}
            </View>
          ) : null}
        </View>

        <View style={s.table}>
          <View style={s.th} fixed>
            {doc.columns.map((c) => (
              <Text key={c.key} style={{ width: `${(c.width / totalWidth) * 100}%`, textAlign: c.align ?? 'left', paddingRight: 4 }}>
                {c.label}
              </Text>
            ))}
          </View>
          {doc.rows.map((row, i) => (
            <View key={i} style={[s.tr, i % 2 === 1 ? s.trZebra : {}]} wrap={false}>
              {doc.columns.map((c, ci) => (
                <Text
                  key={c.key}
                  style={[
                    { width: `${(c.width / totalWidth) * 100}%`, textAlign: c.align ?? 'left', paddingRight: 4 },
                    ci === doc.columns.length - 1 ? s.strong : {},
                    c.key === '#' ? s.muted : {},
                  ]}
                >
                  {cellText(c, row[c.key])}
                </Text>
              ))}
            </View>
          ))}
          {doc.rows.length === 0 ? (
            <View style={s.tr}>
              <Text style={s.muted}>{doc.emptyText ?? 'No lines.'}</Text>
            </View>
          ) : null}
        </View>

        {doc.totals.length > 0 ? (
          <View style={[s.totalsWrap, { justifyContent: 'flex-end' }]} wrap={false}>
            <View style={s.totals}>
              {doc.totals.map((t) =>
                t.strong ? (
                  <View key={t.label} style={s.grandRow}>
                    <Text style={s.strong}>{t.label}</Text>
                    <Text style={s.strong}>{t.value}</Text>
                  </View>
                ) : (
                  <View key={t.label} style={s.totalRow}>
                    <Text style={s.muted}>{t.label}</Text>
                    <Text>{t.value}</Text>
                  </View>
                ),
              )}
            </View>
          </View>
        ) : null}

        {doc.boxes.length > 0 ? (
          <View style={[s.boxes, { marginTop: 14 }]} wrap={false}>
            {doc.boxes.map((b) => (
              <View key={b.title} style={s.box}>
                <Text style={s.boxTitle}>{b.title}</Text>
                {b.lines.map((l, i) => (
                  <Text key={i} style={i === 0 ? {} : { marginTop: 2 }}>
                    {l}
                  </Text>
                ))}
              </View>
            ))}
          </View>
        ) : null}

        {doc.notes ? (
          <View style={{ marginTop: 12 }} wrap={false}>
            <Text style={s.boxTitle}>Notes</Text>
            <Text style={s.muted}>{doc.notes}</Text>
          </View>
        ) : null}

        {doc.signatures?.length ? (
          <View style={[s.boxes, { marginTop: 18 }]} wrap={false}>
            {doc.signatures.map((sg) => (
              <Sign key={sg.title} title={sg.title} name={sg.name} />
            ))}
          </View>
        ) : null}

        <View style={s.footer} fixed>
          <Text style={{ maxWidth: 420 }}>{doc.footer}</Text>
          <Text render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />
        </View>
      </Page>
    </Document>
  )
}

export async function renderBizDocPdf(doc: BizDoc): Promise<Buffer> {
  return Buffer.from(await renderToBuffer(<BizDocPdf doc={doc} />))
}

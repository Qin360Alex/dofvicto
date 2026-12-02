import { Font, StyleSheet } from '@react-pdf/renderer'

// Never hyphenate (react-pdf splits long words like "PRODUCE" into "PRO-DUCE" by default).
Font.registerHyphenationCallback((word) => [word])

export const PDF_COLORS = {
  primary: '#1e4d3a',
  primarySoft: '#e9f2ec',
  accent: '#6bbf44',
  ink: '#18261f',
  muted: '#5c6b63',
  faint: '#8a978f',
  line: '#dce6df',
  zebra: '#f6f9f7',
  warn: '#8a5a00',
  warnSoft: '#fff6e0',
}

export const pdfStyles = StyleSheet.create({
  page: {
    paddingTop: 34,
    paddingBottom: 56,
    paddingHorizontal: 36,
    fontFamily: 'Helvetica',
    fontSize: 9,
    color: PDF_COLORS.ink,
    lineHeight: 1.35,
  },
  topBar: { position: 'absolute', top: 0, left: 0, right: 0, height: 6, backgroundColor: PDF_COLORS.primary },
  topBarAccent: { position: 'absolute', top: 0, right: 0, width: 120, height: 6, backgroundColor: PDF_COLORS.accent },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  brand: { fontFamily: 'Helvetica-Bold', fontSize: 16, color: PDF_COLORS.primary, letterSpacing: 0.8, lineHeight: 1.15 },
  brandSub: { fontSize: 8.5, color: PDF_COLORS.muted, marginTop: 2 },
  companyLine: { fontSize: 8.5, color: PDF_COLORS.muted },
  docTitle: { fontFamily: 'Helvetica-Bold', fontSize: 17, color: PDF_COLORS.ink, textAlign: 'right', letterSpacing: 0.6 },
  metaTable: { marginTop: 6, alignSelf: 'flex-end' },
  metaRow: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 1.5 },
  metaLabel: { color: PDF_COLORS.muted, width: 78, textAlign: 'right', marginRight: 8 },
  metaValue: { fontFamily: 'Helvetica-Bold', minWidth: 96, textAlign: 'right' },
  divider: { height: 1, backgroundColor: PDF_COLORS.line, marginVertical: 14 },
  boxes: { flexDirection: 'row', gap: 10 },
  box: { flex: 1, borderWidth: 1, borderColor: PDF_COLORS.line, borderRadius: 6, padding: 10 },
  panel: { borderWidth: 1, borderColor: PDF_COLORS.line, borderRadius: 6, padding: 10 },
  boxTitle: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 7.5,
    color: PDF_COLORS.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 5,
  },
  strong: { fontFamily: 'Helvetica-Bold' },
  muted: { color: PDF_COLORS.muted },
  kvRow: { flexDirection: 'row', marginTop: 1.5 },
  kvLabel: { color: PDF_COLORS.muted, width: 70 },
  kvValue: { flex: 1, fontFamily: 'Helvetica-Bold' },
  table: { marginTop: 14, borderWidth: 1, borderColor: PDF_COLORS.line, borderRadius: 6, overflow: 'hidden' },
  th: {
    flexDirection: 'row',
    backgroundColor: PDF_COLORS.primary,
    color: '#ffffff',
    fontFamily: 'Helvetica-Bold',
    fontSize: 7.5,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  tr: { flexDirection: 'row', paddingVertical: 5.5, paddingHorizontal: 8, borderTopWidth: 1, borderTopColor: PDF_COLORS.line },
  trZebra: { backgroundColor: PDF_COLORS.zebra },
  right: { textAlign: 'right' },
  center: { textAlign: 'center' },
  totalsWrap: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12, gap: 14 },
  totals: { width: 220 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3 },
  grandRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 7,
    paddingHorizontal: 8,
    marginTop: 4,
    borderRadius: 5,
    backgroundColor: PDF_COLORS.primary,
    color: '#ffffff',
  },
  // Anchored from the top: react-pdf mis-places `bottom` on wrapped pages. A4 = 841.89pt tall.
  footer: {
    position: 'absolute',
    top: 806,
    left: 36,
    right: 36,
    flexDirection: 'row',
    justifyContent: 'space-between',
    fontSize: 7.5,
    color: PDF_COLORS.faint,
    borderTopWidth: 1,
    borderTopColor: PDF_COLORS.line,
    paddingTop: 6,
  },
  note: { fontSize: 8, color: PDF_COLORS.muted, marginTop: 4 },
})

export function pdfMoney(n: number | string): string {
  const v = typeof n === 'string' ? parseFloat(n) : n
  return (Number.isFinite(v) ? v : 0).toLocaleString('en-KE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export function pdfQty(n: number | string): string {
  const v = typeof n === 'string' ? parseFloat(n) : n
  if (!Number.isFinite(v)) return '0'
  return Number.isInteger(v) ? String(v) : v.toLocaleString('en-KE', { maximumFractionDigits: 2 })
}

export function pdfDate(d: Date | string | null | undefined): string {
  if (!d) return '—'
  const date = typeof d === 'string' ? new Date(d) : d
  return new Intl.DateTimeFormat('en-KE', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Africa/Nairobi' }).format(date)
}

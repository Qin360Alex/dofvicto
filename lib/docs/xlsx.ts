import ExcelJS from 'exceljs'
import { LOGO_MARK_JPEG_BASE64 } from '@/lib/brand/logo-mark'
import type { BizDoc, DocCompany, DocColumn } from '@/lib/docs/model'

const GREEN = 'FF1E4D3A'
const MUTED = 'FF5C6B63'
const LINE = 'FFDCE6DF'
const ZEBRA = 'FFF6F9F7'
const thin = { style: 'thin' as const, color: { argb: LINE } }
const BORDER = { top: thin, left: thin, bottom: thin, right: thin }

function colLetter(n: number): string {
  let s = ''
  while (n > 0) {
    const m = (n - 1) % 26
    s = String.fromCharCode(65 + m) + s
    n = Math.floor((n - 1) / 26)
  }
  return s
}

/**
 * Logo + company name + details in the top-left. When `titleRight` is set the document title
 * goes in the last column (wide documents); otherwise the caller places its own title.
 */
function brandBlock(wb: ExcelJS.Workbook, ws: ExcelJS.Worksheet, company: DocCompany, lastCol: number, titleRight?: string): number {
  const imageId = wb.addImage({ base64: `data:image/jpeg;base64,${LOGO_MARK_JPEG_BASE64}`, extension: 'jpeg' })
  ws.addImage(imageId, { tl: { col: 0.1, row: 0.15 }, ext: { width: 78, height: 64 } })
  for (const r of [1, 2, 3, 4]) ws.getRow(r).height = r === 1 ? 22 : 15

  // Text starts in column B; if column A is narrower than the logo, indent past it
  // (one Excel indent level is roughly 3 characters ≈ 21px).
  const colAPx = (ws.getColumn(1).width ?? 9) * 7 + 5
  const textCol = 2
  const indent = colAPx >= 92 ? 0 : Math.ceil((112 - colAPx) / 21)
  const nameCell = ws.getCell(1, textCol)
  nameCell.value = company.name.toUpperCase()
  nameCell.font = { bold: true, size: 15, color: { argb: GREEN } }
  nameCell.alignment = { indent }
  const details = [...company.lines, company.kraPin ? `KRA PIN: ${company.kraPin}` : ''].filter(Boolean).slice(0, 3)
  details.forEach((d, i) => {
    const c = ws.getCell(2 + i, textCol)
    c.value = d
    c.font = { size: 9, color: { argb: MUTED } }
    c.alignment = { indent }
  })

  if (titleRight) {
    const t = ws.getCell(1, lastCol)
    t.value = titleRight
    t.font = { bold: true, size: 16 }
    t.alignment = { horizontal: 'right' }
  }
  return 6
}

function excelValue(col: DocColumn, v: string | number | undefined) {
  if (v == null) return ''
  if (col.numFmt && typeof v === 'number') return v
  return v
}

/** Excel has no "hide trailing dot" format: whole quantities get #,##0, others two decimals. */
function cellFormat(col: DocColumn, v: unknown): string | undefined {
  if (!col.numFmt) return undefined
  if (col.numFmt.includes('0.##')) return typeof v === 'number' && Number.isInteger(v) ? '#,##0' : '#,##0.00'
  return col.numFmt
}

export async function renderBizDocXlsx(doc: BizDoc): Promise<Buffer> {
  const wb = new ExcelJS.Workbook()
  wb.creator = doc.company.legalName
  wb.created = new Date()
  const ws = wb.addWorksheet(doc.number.slice(0, 31), {
    pageSetup: { paperSize: 9, orientation: 'portrait', fitToPage: true, fitToWidth: 1, fitToHeight: 0, margins: { left: 0.5, right: 0.5, top: 0.6, bottom: 0.6, header: 0.3, footer: 0.3 } },
    headerFooter: { oddFooter: `&L${doc.footer.replace(/&/g, '&&')}&RPage &P of &N` },
    views: [{ showGridLines: false }],
  })
  const n = doc.columns.length
  const totalWidth = doc.columns.reduce((a, c) => a + c.width, 0)
  ws.columns = doc.columns.map((c) => ({ key: c.key, width: Math.max(8, Math.round((c.width / totalWidth) * 95)) }))

  let r = brandBlock(wb, ws, doc.company, n, doc.title)
  doc.meta.forEach((m, i) => {
    const lc = ws.getCell(2 + i, Math.max(1, n - 1))
    lc.value = m.label
    lc.font = { size: 9, color: { argb: MUTED } }
    lc.alignment = { horizontal: 'right' }
    const vc = ws.getCell(2 + i, n)
    vc.value = m.value
    vc.font = { bold: true, size: 10 }
    vc.alignment = { horizontal: 'right' }
  })
  r = Math.max(r, 2 + doc.meta.length + 1)

  // Party + side info
  const partyStart = r
  const half = Math.max(1, Math.floor(n / 2))
  const put = (row: number, col: number, value: string, font: Partial<ExcelJS.Font>) => {
    const c = ws.getCell(row, col)
    c.value = value
    c.font = font
  }
  put(r, 1, doc.party.title.toUpperCase(), { bold: true, size: 8, color: { argb: GREEN } })
  put(r + 1, 1, doc.party.name, { bold: true, size: 11 })
  doc.party.lines.forEach((l, i) => put(r + 2 + i, 1, l, { size: 9, color: { argb: MUTED } }))
  let partyEnd = r + 2 + doc.party.lines.length
  if (doc.side) {
    put(r, half + 1, doc.side.title.toUpperCase(), { bold: true, size: 8, color: { argb: GREEN } })
    doc.side.rows.forEach((row, i) => {
      put(r + 1 + i, half + 1, `${row.label}: ${row.value}`, { size: 9 })
    })
    partyEnd = Math.max(partyEnd, r + 1 + doc.side.rows.length)
  }
  r = Math.max(partyStart + 4, partyEnd) + 1

  // Items table
  const head = ws.getRow(r)
  doc.columns.forEach((c, i) => {
    const cell = head.getCell(i + 1)
    cell.value = c.label.toUpperCase()
    cell.font = { bold: true, size: 9, color: { argb: 'FFFFFFFF' } }
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: GREEN } }
    cell.alignment = { horizontal: c.align ?? 'left', vertical: 'middle' }
    cell.border = BORDER
  })
  head.height = 20
  const firstDataRow = r + 1
  doc.rows.forEach((row, ri) => {
    const xr = ws.getRow(firstDataRow + ri)
    doc.columns.forEach((c, ci) => {
      const cell = xr.getCell(ci + 1)
      cell.value = excelValue(c, row[c.key])
      const nf = cellFormat(c, row[c.key])
      if (nf) cell.numFmt = nf
      cell.alignment = { horizontal: c.align ?? 'left', vertical: 'middle', wrapText: c.width >= 3 }
      cell.border = BORDER
      cell.font = { size: 10, bold: ci === n - 1, color: c.key === '#' ? { argb: MUTED } : undefined }
      if (ri % 2 === 1) cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: ZEBRA } }
    })
  })
  r = firstDataRow + Math.max(doc.rows.length, 0) + 1

  // Totals
  for (const t of doc.totals) {
    const lc = ws.getCell(r, Math.max(1, n - 1))
    lc.value = t.label
    lc.alignment = { horizontal: 'right' }
    lc.font = { bold: t.strong, size: 10, color: t.strong ? { argb: 'FFFFFFFF' } : { argb: MUTED } }
    const vc = ws.getCell(r, n)
    vc.value = t.value
    vc.alignment = { horizontal: 'right' }
    vc.font = { bold: t.strong, size: 10, color: t.strong ? { argb: 'FFFFFFFF' } : undefined }
    if (t.strong) {
      lc.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: GREEN } }
      vc.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: GREEN } }
    }
    r++
  }
  r++

  for (const b of doc.boxes) {
    put(r, 1, b.title.toUpperCase(), { bold: true, size: 8, color: { argb: GREEN } })
    b.lines.forEach((l, i) => put(r + 1 + i, 1, l, { size: 9 }))
    r += b.lines.length + 2
  }
  if (doc.notes) {
    put(r, 1, 'NOTES', { bold: true, size: 8, color: { argb: GREEN } })
    put(r + 1, 1, doc.notes, { size: 9, color: { argb: MUTED } })
    r += 3
  }
  if (doc.signatures?.length) {
    doc.signatures.forEach((sg, i) => {
      const col = 1 + i * Math.max(1, Math.floor(n / doc.signatures!.length))
      put(r, col, sg.title.toUpperCase(), { bold: true, size: 8, color: { argb: GREEN } })
      put(r + 1, col, `Name: ${sg.name ?? '____________'}`, { size: 9 })
      put(r + 2, col, 'Signature: ____________', { size: 9 })
      put(r + 3, col, 'Date: ________', { size: 9 })
    })
  }

  return Buffer.from(await wb.xlsx.writeBuffer())
}

export type TableColumn = { key: string; label: string; width?: number; numFmt?: string; align?: 'left' | 'right' | 'center' }

/**
 * Branded report workbook (logo, title, filters line, frozen header, autofilter, totals row).
 * Used for Ops reports, Books exports and the eTIMS keying sheet.
 */
export async function renderTableXlsx(input: {
  company: DocCompany
  title: string
  subtitle?: string
  sheetName?: string
  columns: TableColumn[]
  rows: Record<string, string | number | Date | null>[]
  /** Column keys to sum in a totals row. */
  sumKeys?: string[]
}): Promise<Buffer> {
  const wb = new ExcelJS.Workbook()
  wb.creator = input.company.legalName
  wb.created = new Date()
  const ws = wb.addWorksheet((input.sheetName ?? input.title).replace(/[\\/?*[\]:]/g, '').slice(0, 31), {
    views: [{ showGridLines: false }],
    pageSetup: { paperSize: 9, orientation: input.columns.length > 7 ? 'landscape' : 'portrait', fitToPage: true, fitToWidth: 1, fitToHeight: 0 },
  })
  const n = Math.max(2, input.columns.length)
  ws.columns = input.columns.map((c) => ({ key: c.key, width: c.width ?? Math.min(48, Math.max(12, c.label.length + 4)) }))
  brandBlock(wb, ws, input.company, n)
  const title = ws.getCell(6, 1)
  title.value = input.title
  title.font = { bold: true, size: 14 }
  ws.getRow(6).height = 20
  const sub = ws.getCell(7, 1)
  sub.value = [input.subtitle, `Generated ${new Date().toLocaleString('en-KE', { timeZone: 'Africa/Nairobi' })}`, `${input.rows.length} row${input.rows.length === 1 ? '' : 's'}`]
    .filter(Boolean)
    .join('  ·  ')
  sub.font = { size: 9, color: { argb: MUTED } }

  const headerRow = 9
  input.columns.forEach((c, i) => {
    const cell = ws.getCell(headerRow, i + 1)
    cell.value = c.label
    cell.font = { bold: true, size: 10, color: { argb: 'FFFFFFFF' } }
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: GREEN } }
    cell.alignment = { horizontal: c.align ?? (c.numFmt ? 'right' : 'left'), vertical: 'middle' }
    cell.border = BORDER
  })
  ws.getRow(headerRow).height = 22
  input.rows.forEach((row, ri) => {
    input.columns.forEach((c, ci) => {
      const cell = ws.getCell(headerRow + 1 + ri, ci + 1)
      const v = row[c.key]
      cell.value = v == null ? '' : (v as ExcelJS.CellValue)
      if (c.numFmt) cell.numFmt = c.numFmt
      if (v instanceof Date) cell.numFmt = 'dd mmm yyyy'
      cell.border = BORDER
      cell.font = { size: 10 }
      cell.alignment = { horizontal: c.align ?? (c.numFmt ? 'right' : 'left'), vertical: 'top', wrapText: (c.width ?? 0) > 30 }
      if (ri % 2 === 1) cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: ZEBRA } }
    })
  })
  const lastData = headerRow + input.rows.length
  if (input.rows.length) {
    ws.autoFilter = { from: { row: headerRow, column: 1 }, to: { row: lastData, column: input.columns.length } }
  }
  ws.views = [{ state: 'frozen', ySplit: headerRow, showGridLines: false }]

  if (input.sumKeys?.length && input.rows.length) {
    const tr = lastData + 1
    const label = ws.getCell(tr, 1)
    label.value = 'Total'
    label.font = { bold: true }
    input.columns.forEach((c, ci) => {
      if (!input.sumKeys!.includes(c.key)) return
      const L = colLetter(ci + 1)
      const cell = ws.getCell(tr, ci + 1)
      cell.value = { formula: `SUBTOTAL(9,${L}${headerRow + 1}:${L}${lastData})` }
      cell.numFmt = c.numFmt ?? '#,##0.00'
      cell.font = { bold: true }
      cell.border = { top: { style: 'double', color: { argb: GREEN } } }
    })
  }
  if (input.rows.length === 0) {
    const c = ws.getCell(headerRow + 1, 1)
    c.value = 'No records for this selection.'
    c.font = { italic: true, color: { argb: MUTED } }
  }
  return Buffer.from(await wb.xlsx.writeBuffer())
}

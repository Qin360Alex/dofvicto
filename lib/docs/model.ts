import type { AppSettings } from '@/lib/settings-types'

/**
 * One description of a business document that every renderer understands
 * (PDF via react-pdf, Word via docx, Excel via exceljs). Builders in ./builders.ts
 * turn database rows into a BizDoc; renderers never touch the database.
 */
export type DocKind = 'invoice' | 'quotation' | 'purchase_order' | 'delivery_note' | 'statement'
export type DocFormat = 'pdf' | 'docx' | 'xlsx'

export const DOC_FORMAT_INFO: Record<DocFormat, { label: string; ext: string; mime: string }> = {
  pdf: { label: 'PDF', ext: 'pdf', mime: 'application/pdf' },
  docx: { label: 'Word', ext: 'docx', mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
  xlsx: { label: 'Excel', ext: 'xlsx', mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
}

export type KV = { label: string; value: string }

export type DocColumn = {
  key: string
  label: string
  align?: 'left' | 'right' | 'center'
  /** Relative width (flex) — description columns use larger numbers. */
  width: number
  /** Numeric column: Excel stores it as a number with this format. */
  numFmt?: string
}

export type DocCompany = {
  name: string
  legalName: string
  lines: string[]
  kraPin: string
}

export type BizDoc = {
  kind: DocKind
  /** Big title, e.g. "TAX INVOICE". */
  title: string
  number: string
  filenameBase: string
  company: DocCompany
  /** Top-right summary: number, dates, status… */
  meta: KV[]
  party: { title: string; name: string; lines: string[] }
  /** Second header box (references, delivery details…). */
  side?: { title: string; rows: KV[] }
  columns: DocColumn[]
  rows: Record<string, string | number>[]
  emptyText?: string
  totals: (KV & { strong?: boolean })[]
  boxes: { title: string; lines: string[] }[]
  notes?: string
  /** Signature blocks (delivery notes, POs). */
  signatures?: { title: string; name?: string }[]
  footer: string
}

export function companyFromSettings(settings: AppSettings): DocCompany {
  const b = settings.business
  return {
    name: (b.tradingName || b.legalName).trim(),
    legalName: b.legalName.trim(),
    lines: [b.physicalAddress, b.postalAddress, [b.phone, b.email].filter(Boolean).join('  ·  '), b.website].filter(Boolean) as string[],
    kraPin: b.kraPin,
  }
}

export function paymentLines(settings: AppSettings): string[] {
  const p = settings.payment
  const lines: string[] = []
  if (p.mpesaPaybill) lines.push(`M-Pesa Paybill ${p.mpesaPaybill}${p.mpesaAccount ? ` · Account ${p.mpesaAccount}` : ''}`)
  if (p.mpesaTill) lines.push(`M-Pesa Till ${p.mpesaTill}`)
  if (p.bankAccountNumber) {
    lines.push(`Bank: ${[p.bankName, p.bankBranch && `${p.bankBranch} branch`, p.bankAccountName, `A/C ${p.bankAccountNumber}`].filter(Boolean).join(' · ')}`)
  }
  return lines
}

export function money(n: number | string): string {
  const v = typeof n === 'string' ? parseFloat(n) : n
  return (Number.isFinite(v) ? v : 0).toLocaleString('en-KE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export function qty(n: number | string): string {
  const v = typeof n === 'string' ? parseFloat(n) : n
  if (!Number.isFinite(v)) return '0'
  return Number.isInteger(v) ? String(v) : v.toLocaleString('en-KE', { maximumFractionDigits: 2 })
}

export function docDate(d: Date | string | null | undefined): string {
  if (!d) return '—'
  return new Intl.DateTimeFormat('en-KE', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Africa/Nairobi' }).format(
    typeof d === 'string' ? new Date(d) : d,
  )
}

export function safeFileBase(name: string): string {
  return name.replace(/[^\w.\- ]+/g, '').trim().replace(/\s+/g, '-').slice(0, 120) || 'document'
}

/** Display text for a cell: numbers are formatted per the column (money or quantity). */
export function cellText(col: DocColumn, v: string | number | undefined): string {
  if (v == null || v === '') return ''
  if (typeof v === 'number') return col.numFmt?.includes('0.00') ? money(v) : qty(v)
  return v
}

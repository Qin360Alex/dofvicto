import { NextResponse } from 'next/server'
import { fileResponse } from '@/lib/api-auth'
import { companyFromSettings } from '@/lib/docs/model'
import { renderTableXlsx, type TableColumn } from '@/lib/docs/xlsx'
import { getSettings } from '@/lib/settings'

export type ExportTable = {
  title: string
  subtitle?: string
  filenameBase: string
  columns: TableColumn[]
  rows: Record<string, string | number | Date | null>[]
  sumKeys?: string[]
}

export const MONEY_FMT = '#,##0.00'

function csvCell(v: string | number | Date | null | undefined): string {
  if (v == null) return ''
  const s = v instanceof Date ? v.toISOString().slice(0, 10) : String(v)
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

/** Serve a table as Excel (branded, default) or CSV (`format=csv`). */
export async function tableResponse(table: ExportTable, format: string | null): Promise<NextResponse> {
  const stamp = new Date().toISOString().slice(0, 10)
  if (format === 'csv') {
    const lines = [table.columns.map((c) => csvCell(c.label)).join(','), ...table.rows.map((r) => table.columns.map((c) => csvCell(r[c.key])).join(','))]
    return fileResponse(Buffer.from('\uFEFF' + lines.join('\r\n'), 'utf8'), `${table.filenameBase}-${stamp}.csv`, 'text/csv; charset=utf-8')
  }
  const settings = await getSettings()
  const buffer = await renderTableXlsx({
    company: companyFromSettings(settings),
    title: table.title,
    subtitle: table.subtitle,
    columns: table.columns,
    rows: table.rows,
    sumKeys: table.sumKeys,
  })
  return fileResponse(buffer, `${table.filenameBase}-${stamp}.xlsx`, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
}

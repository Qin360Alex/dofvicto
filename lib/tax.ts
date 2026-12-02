/**
 * KRA eTIMS tax types. Every invoice line carries one of these so the owner can key the
 * invoice into the eTIMS client exactly as printed.
 *
 *   A  Exempt          — most unprocessed fresh produce
 *   B  16% standard    — general goods and services
 *   C  0% zero-rated   — exports and zero-rated supplies
 *   D  Non-VAT         — outside the scope of VAT
 *   E  8%              — reduced rate (e.g. petroleum products)
 */
export const TAX_CODES = ['A', 'B', 'C', 'D', 'E'] as const
export type TaxCode = (typeof TAX_CODES)[number]

export const TAX_CODE_INFO: Record<TaxCode, { label: string; short: string; rate: number }> = {
  A: { label: 'A · Exempt', short: 'Exempt', rate: 0 },
  B: { label: 'B · VAT 16%', short: 'VAT 16%', rate: 16 },
  C: { label: 'C · Zero-rated 0%', short: 'Zero-rated', rate: 0 },
  D: { label: 'D · Non-VAT', short: 'Non-VAT', rate: 0 },
  E: { label: 'E · VAT 8%', short: 'VAT 8%', rate: 8 },
}

export function isTaxCode(value: unknown): value is TaxCode {
  return typeof value === 'string' && (TAX_CODES as readonly string[]).includes(value)
}

export function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100
}

/**
 * Tax on one line. With VAT-inclusive pricing (Kenyan norm) the tax is carved out of the
 * line total; otherwise it is added on top.
 */
export function lineTax(lineTotal: number, rate: number, pricesIncludeVat: boolean): number {
  if (!rate) return 0
  return pricesIncludeVat ? round2((lineTotal * rate) / (100 + rate)) : round2((lineTotal * rate) / 100)
}

export type TaxableLine = { lineTotal: number; taxCode: TaxCode }

export type TaxSummary = {
  /** Net of VAT. */
  net: number
  tax: number
  gross: number
  byCode: { code: TaxCode; taxable: number; tax: number }[]
}

export function summariseTax(lines: TaxableLine[], pricesIncludeVat: boolean): TaxSummary {
  const map = new Map<TaxCode, { taxable: number; tax: number }>()
  let sumLines = 0
  let tax = 0
  for (const l of lines) {
    const t = lineTax(l.lineTotal, TAX_CODE_INFO[l.taxCode].rate, pricesIncludeVat)
    sumLines += l.lineTotal
    tax += t
    const prev = map.get(l.taxCode) ?? { taxable: 0, tax: 0 }
    prev.taxable += pricesIncludeVat ? l.lineTotal - t : l.lineTotal
    prev.tax += t
    map.set(l.taxCode, prev)
  }
  sumLines = round2(sumLines)
  tax = round2(tax)
  const gross = pricesIncludeVat ? sumLines : round2(sumLines + tax)
  return {
    net: round2(gross - tax),
    tax,
    gross,
    byCode: TAX_CODES.filter((c) => map.has(c)).map((code) => ({
      code,
      taxable: round2(map.get(code)!.taxable),
      tax: round2(map.get(code)!.tax),
    })),
  }
}

/** Kenyan KRA PIN: letter, 9 digits, letter (e.g. P051234567X). */
export const KRA_PIN_PATTERN = /^[AP]\d{9}[A-Z]$/

export function normaliseKraPin(raw: string): string {
  return raw.replace(/\s+/g, '').toUpperCase()
}

export function isValidKraPin(raw: string): boolean {
  return KRA_PIN_PATTERN.test(normaliseKraPin(raw))
}

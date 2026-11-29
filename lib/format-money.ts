export function formatKes(value: string | number): string {
  const n = typeof value === 'string' ? parseFloat(value) : value
  if (!Number.isFinite(n)) return 'KES 0.00'
  return `KES ${n.toLocaleString('en-KE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export function parseMoney(value: string): number {
  const n = parseFloat(value)
  return Number.isFinite(n) ? n : 0
}
/** Short form for KPI tiles on small screens: KES 950, KES 24.5K, KES 1.25M. */
export function formatKesCompact(value: string | number): string {
  const n = typeof value === 'string' ? parseFloat(value) : value
  if (!Number.isFinite(n)) return 'KES 0'
  const abs = Math.abs(n)
  const sign = n < 0 ? '−' : ''
  const trim = (x: number, digits: number) => String(Number(x.toFixed(digits)))
  if (abs >= 999_950) return `${sign}KES ${trim(abs / 1_000_000, 2)}M`
  if (abs >= 10_000) return `${sign}KES ${trim(abs / 1_000, 1)}K`
  return `${sign}KES ${Math.round(abs).toLocaleString('en-KE')}`
}

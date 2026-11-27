export function formatKes(value: string | number): string {
  const n = typeof value === 'string' ? parseFloat(value) : value
  if (!Number.isFinite(n)) return 'KES 0.00'
  return `KES ${n.toLocaleString('en-KE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export function parseMoney(value: string): number {
  const n = parseFloat(value)
  return Number.isFinite(n) ? n : 0
}
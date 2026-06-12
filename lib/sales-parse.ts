export type ParsedLineItem = {
  productId: number | null
  description: string
  quantity: string
  unit: string
  unitPrice: string
  lineTotal: string
}

export function parseLineItemsFromForm(formData: FormData): ParsedLineItem[] {
  const raw = String(formData.get('lineItems') ?? '[]')
  try {
    const items = JSON.parse(raw) as Array<{
      productId?: number | null
      description?: string
      quantity?: string | number
      unit?: string
      unitPrice?: string | number
    }>
    return items
      .map((item) => {
        const qty = String(item.quantity ?? '0')
        const price = String(item.unitPrice ?? '0')
        const q = parseFloat(qty) || 0
        const p = parseFloat(price) || 0
        const description = String(item.description ?? '').trim()
        if (!description || q <= 0) return null
        return {
          productId: item.productId ?? null,
          description,
          quantity: q.toFixed(2),
          unit: String(item.unit ?? 'kg'),
          unitPrice: p.toFixed(2),
          lineTotal: (q * p).toFixed(2),
        }
      })
      .filter((x): x is ParsedLineItem => x !== null)
  } catch {
    return []
  }
}

export function sumLineItems(items: ParsedLineItem[]): { subtotal: string; total: string } {
  const subtotal = items.reduce((acc, item) => acc + parseFloat(item.lineTotal), 0)
  return { subtotal: subtotal.toFixed(2), total: subtotal.toFixed(2) }
}

export function toEmailLineItems(items: ParsedLineItem[]) {
  return items.map((item) => ({
    description: item.description,
    quantity: item.quantity,
    unit: item.unit,
    unitPrice: `KES ${parseFloat(item.unitPrice).toLocaleString('en-KE', { minimumFractionDigits: 2 })}`,
    lineTotal: `KES ${parseFloat(item.lineTotal).toLocaleString('en-KE', { minimumFractionDigits: 2 })}`,
  }))
}

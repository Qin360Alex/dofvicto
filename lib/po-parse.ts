export type ParsedPOItem = {
  productId: number | null
  description: string
  quantity: string
  unit: string
  unitCost: string
  lineTotal: string
}

export function parsePOItemsFromForm(formData: FormData): ParsedPOItem[] {
  const raw = String(formData.get('lineItems') ?? '[]')
  try {
    const items = JSON.parse(raw) as Array<{
      productId?: number | null
      description?: string
      quantity?: string | number
      unit?: string
      unitCost?: string | number
    }>
    return items
      .map((item) => {
        const qty = String(item.quantity ?? '0')
        const cost = String(item.unitCost ?? '0')
        const q = parseFloat(qty) || 0
        const c = parseFloat(cost) || 0
        const description = String(item.description ?? '').trim()
        if (!description || q <= 0) return null
        return {
          productId: item.productId ?? null,
          description,
          quantity: q.toFixed(2),
          unit: String(item.unit ?? 'kg'),
          unitCost: c.toFixed(2),
          lineTotal: (q * c).toFixed(2),
        }
      })
      .filter((x): x is ParsedPOItem => x !== null)
  } catch {
    return []
  }
}

export function sumPOItems(items: ParsedPOItem[]) {
  const total = items.reduce((acc, i) => acc + parseFloat(i.lineTotal), 0)
  return { subtotal: total.toFixed(2), total: total.toFixed(2) }
}

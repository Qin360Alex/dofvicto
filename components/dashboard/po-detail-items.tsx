import type { POItemRow } from '@/lib/purchase-order-types'

function formatKes(v: string) {
  return `KES ${parseFloat(v).toLocaleString('en-KE', { minimumFractionDigits: 2 })}`
}

export function PODetailItems({ items, total }: { items: POItemRow[]; total: string }) {
  return (
    <div className="overflow-hidden rounded-xl border border-border">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-muted/40 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <th className="px-4 py-2">Item</th>
            <th className="px-4 py-2 text-right">Ordered</th>
            <th className="px-4 py-2 text-right">Received</th>
            <th className="px-4 py-2 text-right">Unit cost</th>
            <th className="px-4 py-2 text-right">Line total</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {items.map((item) => (
            <tr key={item.id}>
              <td className="px-4 py-2">
                {item.description}
                {!item.productId && (
                  <span className="ml-2 text-xs text-amber-600">(no product link — stock skipped)</span>
                )}
              </td>
              <td className="px-4 py-2 text-right tabular-nums">
                {item.quantity} {item.unit}
              </td>
              <td className="px-4 py-2 text-right tabular-nums">{item.quantityReceived}</td>
              <td className="px-4 py-2 text-right tabular-nums">{formatKes(item.unitCost)}</td>
              <td className="px-4 py-2 text-right tabular-nums font-medium">{formatKes(item.lineTotal)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="bg-primary/5">
            <td colSpan={4} className="px-4 py-3 text-right font-semibold text-primary">
              Total
            </td>
            <td className="px-4 py-3 text-right font-bold text-primary tabular-nums">{formatKes(total)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  )
}

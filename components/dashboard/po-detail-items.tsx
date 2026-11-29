import type { POItemRow } from '@/lib/purchase-order-types'

function formatKes(v: string) {
  return `KES ${parseFloat(v).toLocaleString('en-KE', { minimumFractionDigits: 2 })}`
}

function NoLink() {
  return <span className="text-xs text-amber-700">No product link — stock skipped</span>
}

export function PODetailItems({ items, total }: { items: POItemRow[]; total: string }) {
  return (
    <div className="overflow-hidden rounded-xl border border-border">
      <ul className="divide-y divide-border sm:hidden">
        {items.map((item) => (
          <li key={item.id} className="flex items-start justify-between gap-3 px-3 py-3 text-sm">
            <div className="min-w-0">
              <p className="font-medium break-words">{item.description}</p>
              <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                {item.quantity} {item.unit} × {formatKes(item.unitCost)} · received {item.quantityReceived}
              </p>
              {!item.productId && <NoLink />}
            </div>
            <p className="shrink-0 font-medium tabular-nums">{formatKes(item.lineTotal)}</p>
          </li>
        ))}
        <li className="flex items-center justify-between bg-primary/5 px-3 py-3 text-sm">
          <span className="font-semibold text-primary">Total</span>
          <span className="font-bold text-primary tabular-nums">{formatKes(total)}</span>
        </li>
      </ul>

      <table className="hidden w-full text-sm sm:table">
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
                <span className="block">{item.description}</span>
                {!item.productId && <NoLink />}
              </td>
              <td className="px-4 py-2 text-right tabular-nums">
                {item.quantity} {item.unit}
              </td>
              <td className="px-4 py-2 text-right tabular-nums">{item.quantityReceived}</td>
              <td className="px-4 py-2 text-right tabular-nums">{formatKes(item.unitCost)}</td>
              <td className="px-4 py-2 text-right font-medium tabular-nums">{formatKes(item.lineTotal)}</td>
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

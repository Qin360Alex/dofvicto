import Link from 'next/link'
import type { QuotationItemRow } from '@/lib/quotation-types'
import type { OrderItemRow } from '@/lib/order-types'
import type { InvoiceItemRow } from '@/lib/invoice-types'

type Item = QuotationItemRow | OrderItemRow | InvoiceItemRow

type ProductLinkable = Item & { productId?: number | null }

function formatKes(v: string) {
  return `KES ${parseFloat(v).toLocaleString('en-KE', { minimumFractionDigits: 2 })}`
}

export function DocumentLineItems({
  items,
  total,
  linkProducts = false,
}: {
  items: Item[]
  total: string
  linkProducts?: boolean
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-border">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-muted/40 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <th className="px-4 py-2">Item</th>
            <th className="px-4 py-2 text-right">Qty</th>
            <th className="px-4 py-2 text-right">Unit price</th>
            <th className="px-4 py-2 text-right">Line total</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {items.map((item) => (
            <tr key={item.id}>
              <td className="px-4 py-2">
                {linkProducts && (item as ProductLinkable).productId ? (
                  <Link
                    href={`/dashboard/products/${(item as ProductLinkable).productId}/edit`}
                    className="text-accent underline-offset-2 hover:underline"
                  >
                    {item.description}
                  </Link>
                ) : (
                  item.description
                )}
              </td>
              <td className="px-4 py-2 text-right tabular-nums">
                {item.quantity} {item.unit}
              </td>
              <td className="px-4 py-2 text-right tabular-nums">{formatKes(item.unitPrice)}</td>
              <td className="px-4 py-2 text-right tabular-nums font-medium">{formatKes(item.lineTotal)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="bg-primary/5">
            <td colSpan={3} className="px-4 py-3 text-right font-semibold text-primary">
              Total
            </td>
            <td className="px-4 py-3 text-right font-bold text-primary tabular-nums">
              {formatKes(total)}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  )
}

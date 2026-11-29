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
  function name(item: Item) {
    const productId = (item as ProductLinkable).productId
    if (linkProducts && productId) {
      return (
        <Link
          href={`/dashboard/products/${productId}/edit`}
          className="font-medium text-leaf underline-offset-2 hover:underline"
        >
          {item.description}
        </Link>
      )
    }
    return <span className="font-medium text-foreground">{item.description}</span>
  }

  if (items.length === 0) {
    return <p className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">No line items.</p>
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border">
      {/* Phones: stacked rows */}
      <ul className="divide-y divide-border sm:hidden">
        {items.map((item) => (
          <li key={item.id} className="flex items-start justify-between gap-3 px-3 py-3 text-sm">
            <div className="min-w-0">
              <p className="break-words">{name(item)}</p>
              <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                {item.quantity} {item.unit} × {formatKes(item.unitPrice)}
              </p>
            </div>
            <p className="shrink-0 font-medium tabular-nums">{formatKes(item.lineTotal)}</p>
          </li>
        ))}
        <li className="flex items-center justify-between bg-primary/5 px-3 py-3 text-sm">
          <span className="font-semibold text-primary">Total</span>
          <span className="font-bold text-primary tabular-nums">{formatKes(total)}</span>
        </li>
      </ul>

      {/* Tablet & desktop: table */}
      <table className="hidden w-full text-sm sm:table">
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
              <td className="px-4 py-2">{name(item)}</td>
              <td className="px-4 py-2 text-right tabular-nums">
                {item.quantity} {item.unit}
              </td>
              <td className="px-4 py-2 text-right tabular-nums">{formatKes(item.unitPrice)}</td>
              <td className="px-4 py-2 text-right font-medium tabular-nums">{formatKes(item.lineTotal)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="bg-primary/5">
            <td colSpan={3} className="px-4 py-3 text-right font-semibold text-primary">
              Total
            </td>
            <td className="px-4 py-3 text-right font-bold text-primary tabular-nums">{formatKes(total)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  )
}

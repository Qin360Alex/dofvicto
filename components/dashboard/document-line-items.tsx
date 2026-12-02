import Link from 'next/link'
import type { QuotationItemRow } from '@/lib/quotation-types'
import type { OrderItemRow } from '@/lib/order-types'
import type { InvoiceItemRow } from '@/lib/invoice-types'

type Item = QuotationItemRow | OrderItemRow | InvoiceItemRow

type ProductLinkable = Item & { productId?: number | null }

function formatKes(v: string) {
  return `KES ${parseFloat(v).toLocaleString('en-KE', { minimumFractionDigits: 2 })}`
}

function TaxChip({ item }: { item: Item }) {
  const code = (item as { taxCode?: string | null }).taxCode
  if (!code) return null
  const rate = parseFloat((item as { taxRate?: string }).taxRate ?? '0')
  return (
    <span
      className="ml-1.5 inline-flex h-5 items-center rounded-md border border-border bg-muted/60 px-1.5 align-middle text-[10px] font-semibold text-muted-foreground"
      title={`eTIMS tax type ${code}${rate ? ` · VAT ${rate}%` : ''}`}
    >
      {code}
      {rate ? ` ${rate}%` : ''}
    </span>
  )
}

export function DocumentLineItems({
  items,
  total,
  taxTotal,
  linkProducts = false,
}: {
  items: Item[]
  total: string
  /** When given (invoices), shows Net / VAT rows above the total. */
  taxTotal?: string
  linkProducts?: boolean
}) {
  const vat = taxTotal != null ? parseFloat(taxTotal) || 0 : null
  const net = vat != null ? (parseFloat(total) || 0) - vat : null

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
              <p className="break-words">
                {name(item)}
                <TaxChip item={item} />
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                {item.quantity} {item.unit} × {formatKes(item.unitPrice)}
              </p>
            </div>
            <p className="shrink-0 font-medium tabular-nums">{formatKes(item.lineTotal)}</p>
          </li>
        ))}
        {vat != null && net != null && (
          <li className="space-y-1 px-3 py-2.5 text-xs text-muted-foreground">
            <p className="flex justify-between">
              <span>Net</span>
              <span className="tabular-nums">{formatKes(String(net))}</span>
            </p>
            <p className="flex justify-between">
              <span>VAT</span>
              <span className="tabular-nums">{formatKes(String(vat))}</span>
            </p>
          </li>
        )}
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
              <td className="px-4 py-2">
                {name(item)}
                <TaxChip item={item} />
              </td>
              <td className="px-4 py-2 text-right tabular-nums">
                {item.quantity} {item.unit}
              </td>
              <td className="px-4 py-2 text-right tabular-nums">{formatKes(item.unitPrice)}</td>
              <td className="px-4 py-2 text-right font-medium tabular-nums">{formatKes(item.lineTotal)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          {vat != null && net != null && (
            <>
              <tr className="text-muted-foreground">
                <td colSpan={3} className="px-4 pt-3 pb-1 text-right text-xs">
                  Net
                </td>
                <td className="px-4 pt-3 pb-1 text-right text-xs tabular-nums">{formatKes(String(net))}</td>
              </tr>
              <tr className="text-muted-foreground">
                <td colSpan={3} className="px-4 pt-1 pb-3 text-right text-xs">
                  VAT
                </td>
                <td className="px-4 pt-1 pb-3 text-right text-xs tabular-nums">{formatKes(String(vat))}</td>
              </tr>
            </>
          )}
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

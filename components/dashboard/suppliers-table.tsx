'use client'

import Link from 'next/link'
import { useTransition } from 'react'
import { Tractor } from 'lucide-react'
import { toast } from 'sonner'
import { toggleSupplierActive } from '@/app/actions/suppliers'
import type { SupplierRow } from '@/lib/supplier-types'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { TableScroll } from '@/components/dashboard/table-scroll'

export function SuppliersTable({ suppliers }: { suppliers: SupplierRow[] }) {
  const [pending, startTransition] = useTransition()

  function handleToggle(id: number, current: boolean) {
    startTransition(async () => {
      const result = await toggleSupplierActive(id, !current)
      if (result.success) toast.success(result.message)
      else toast.error(result.message)
    })
  }

  if (suppliers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-16 text-center">
        <Tractor className="mb-3 h-10 w-10 text-muted-foreground/50" />
        <p className="font-medium">No suppliers yet</p>
        <Button nativeButton={false} render={<Link href="/dashboard/procurement/suppliers/new" />} className="mt-4">
          Add supplier
        </Button>
      </div>
    )
  }

  return (
    <div className={cn('overflow-hidden rounded-2xl border border-border bg-card shadow-sm', pending && 'opacity-70')}>
      <TableScroll>
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/40 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <th className="px-4 py-3">Supplier</th>
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3">Produces</th>
              <th className="px-4 py-3">Rating</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {suppliers.map((s) => (
              <tr key={s.id} className="hover:bg-muted/20">
                <td className="px-4 py-3">
                  <p className="font-medium">{s.name}</p>
                  {s.farmName && <p className="text-xs text-muted-foreground">{s.farmName}</p>}
                </td>
                <td className="px-4 py-3 text-muted-foreground">{s.location ?? '—'}</td>
                <td className="px-4 py-3 text-muted-foreground">{s.productsSupplied ?? '—'}</td>
                <td className="px-4 py-3">{s.rating ? `${s.rating} ★` : '—'}</td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => handleToggle(s.id, s.isActive)}
                    disabled={pending}
                    className={cn(
                      'rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors',
                      s.isActive
                        ? 'bg-accent/15 text-foreground hover:bg-accent/25'
                        : 'bg-muted text-muted-foreground hover:bg-muted/80',
                    )}
                  >
                    {s.isActive ? 'Active' : 'Inactive'}
                  </button>
                </td>
                <td className="px-4 py-3 text-right">
                  <Button nativeButton={false} render={<Link href={`/dashboard/procurement/suppliers/${s.id}/edit`} />} variant="ghost" size="sm">
                    Edit
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableScroll>
    </div>
  )
}

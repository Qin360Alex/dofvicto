'use client'

import Link from 'next/link'
import { useTransition } from 'react'
import { MapPin, Pencil, Phone, Star, Tractor } from 'lucide-react'
import { toast } from 'sonner'
import { toggleSupplierActive } from '@/app/actions/suppliers'
import type { SupplierRow } from '@/lib/supplier-types'
import { Button } from '@/components/ui/button'
import {
  DesktopTable,
  EmptyState,
  MobileList,
  MobileListItem,
  TBODY,
  TD,
  TH,
  THEAD_ROW,
  TR,
} from '@/components/dashboard/data-list'
import { telHref } from '@/components/dashboard/detail-header'
import { cn } from '@/lib/utils'

export function SuppliersTable({ suppliers }: { suppliers: SupplierRow[] }) {
  const [pending, startTransition] = useTransition()

  function handleToggle(s: SupplierRow) {
    startTransition(async () => {
      const result = await toggleSupplierActive(s.id, !s.isActive)
      if (result.success) toast.success(result.message)
      else toast.error(result.message)
    })
  }

  if (suppliers.length === 0) {
    return (
      <EmptyState
        icon={Tractor}
        title="No suppliers yet"
        description="Add the farmers and vendors you buy from."
        action={
          <Button nativeButton={false} render={<Link href="/dashboard/procurement/suppliers/new" />}>
            Add supplier
          </Button>
        }
      />
    )
  }

  function activeToggle(s: SupplierRow, full = false) {
    return (
      <button
        type="button"
        onClick={() => handleToggle(s)}
        disabled={pending}
        aria-pressed={s.isActive}
        aria-label={`${s.name} is ${s.isActive ? 'active' : 'inactive'} — tap to ${s.isActive ? 'deactivate' : 'activate'}`}
        className={cn(
          'inline-flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60',
          s.isActive ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-border bg-muted/70 text-muted-foreground',
          full && 'min-h-10',
        )}
      >
        <span className={cn('h-1.5 w-1.5 rounded-full', s.isActive ? 'bg-emerald-500' : 'bg-muted-foreground/50')} aria-hidden="true" />
        {s.isActive ? 'Active' : 'Inactive'}
      </button>
    )
  }

  return (
    <>
      <MobileList label="Suppliers" className={cn(pending && 'opacity-70')}>
        {suppliers.map((s) => (
          <MobileListItem
            key={s.id}
            href={`/dashboard/procurement/suppliers/${s.id}/edit`}
            title={s.name}
            subtitle={s.productsSupplied ?? s.farmName ?? undefined}
            meta={
              <>
                {s.location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    {s.location}
                  </span>
                )}
                {s.rating && (
                  <span className="inline-flex items-center gap-1">
                    <Star className="h-3.5 w-3.5" aria-hidden="true" />
                    {s.rating}
                  </span>
                )}
              </>
            }
            extra={
              <div className="flex flex-wrap items-center gap-2">
                {activeToggle(s, true)}
                <a
                  href={telHref(s.phone)}
                  className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-border bg-background px-3 text-sm font-medium outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <Phone className="h-4 w-4 text-leaf" aria-hidden="true" />
                  Call
                </a>
              </div>
            }
          />
        ))}
      </MobileList>

      <DesktopTable pending={pending}>
        <table className="w-full min-w-160 text-sm">
          <thead>
            <tr className={THEAD_ROW}>
              <th className={TH}>Supplier</th>
              <th className={TH}>Location</th>
              <th className={TH}>Produces</th>
              <th className={TH}>Rating</th>
              <th className={TH}>Status</th>
              <th className={cn(TH, 'text-right')}>
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className={TBODY}>
            {suppliers.map((s) => (
              <tr key={s.id} className={TR}>
                <td className={TD}>
                  <p className="font-medium">{s.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {s.farmName ? `${s.farmName} · ` : ''}
                    <a href={telHref(s.phone)} className="hover:underline">
                      {s.phone}
                    </a>
                  </p>
                </td>
                <td className={cn(TD, 'text-muted-foreground')}>{s.location ?? '—'}</td>
                <td className={cn(TD, 'text-muted-foreground')}>{s.productsSupplied ?? '—'}</td>
                <td className={TD}>{s.rating ? `${s.rating} ★` : '—'}</td>
                <td className={TD}>{activeToggle(s)}</td>
                <td className={cn(TD, 'text-right')}>
                  <Button
                    nativeButton={false}
                    render={<Link href={`/dashboard/procurement/suppliers/${s.id}/edit`} />}
                    variant="ghost"
                    size="sm"
                  >
                    <Pencil aria-hidden="true" />
                    Edit
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </DesktopTable>
    </>
  )
}

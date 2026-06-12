'use client'

import { useActionState, useEffect } from 'react'
import Link from 'next/link'
import { Loader2, ArrowLeft } from 'lucide-react'
import { toast } from 'sonner'
import {
  createSupplier,
  updateSupplier,
  type SupplierActionState,
} from '@/app/actions/suppliers'
import type { SupplierRow } from '@/lib/supplier-types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

const initial: SupplierActionState = { success: false, message: '' }

export function SupplierForm({
  mode,
  supplierId,
  initial: data,
}: {
  mode: 'create' | 'edit'
  supplierId?: number
  initial?: Partial<SupplierRow>
}) {
  const action = mode === 'create' ? createSupplier : updateSupplier.bind(null, supplierId!)
  const [state, formAction, pending] = useActionState(action, initial)

  useEffect(() => {
    if (!state.message || mode === 'create') return
    if (state.success) toast.success(state.message)
    else toast.error(state.message)
  }, [state, mode])

  return (
    <Card>
      <CardHeader>
        <Button
          nativeButton={false}
          render={<Link href="/dashboard/procurement/suppliers" />}
          variant="ghost"
          size="sm"
          className="-ml-2 mb-2 w-fit text-muted-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to suppliers
        </Button>
        <CardTitle>{mode === 'create' ? 'New supplier' : 'Edit supplier'}</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="name">Contact name *</Label>
            <Input id="name" name="name" required defaultValue={data?.name ?? ''} disabled={pending} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="farmName">Farm / business name</Label>
            <Input id="farmName" name="farmName" defaultValue={data?.farmName ?? ''} disabled={pending} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="phone">Phone *</Label>
            <Input id="phone" name="phone" type="tel" required defaultValue={data?.phone ?? ''} disabled={pending} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" defaultValue={data?.email ?? ''} disabled={pending} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="location">Location</Label>
            <Input id="location" name="location" defaultValue={data?.location ?? ''} disabled={pending} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="rating">Rating (0–5)</Label>
            <Input id="rating" name="rating" type="number" min="0" max="5" step="0.1" defaultValue={data?.rating ?? ''} disabled={pending} />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="productsSupplied">Products supplied</Label>
            <Input id="productsSupplied" name="productsSupplied" placeholder="Tomatoes, kale, herbs…" defaultValue={data?.productsSupplied ?? ''} disabled={pending} />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea id="notes" name="notes" rows={2} defaultValue={data?.notes ?? ''} disabled={pending} />
          </div>
          {mode === 'edit' && (
            <div className="flex items-center gap-2 sm:col-span-2">
              <input type="checkbox" id="isActive" name="isActive" defaultChecked={data?.isActive ?? true} disabled={pending} />
              <Label htmlFor="isActive">Active supplier</Label>
            </div>
          )}
          <div className="sm:col-span-2">
            <Button type="submit" disabled={pending}>
              {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : mode === 'create' ? 'Add supplier' : 'Save changes'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

'use client'

import { useEffect, useState, useTransition } from 'react'
import { Loader2, UserPlus } from 'lucide-react'
import { toast } from 'sonner'
import { quickCreateCustomer, quickCreateSupplier } from '@/app/actions/sales-helpers'
import { CUSTOMER_SEGMENTS, CUSTOMER_SEGMENT_LABELS } from '@/lib/customer-types'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { SELECT_CLASS } from '@/components/dashboard/form-styles'

export type CreatedCustomer = { id: number; name: string; segment: string; location: string | null }

/** Add a buyer without leaving the order/quote form; the new buyer is selected straight away. */
export function QuickCustomerDialog({
  open,
  onOpenChange,
  initialName,
  onCreated,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  initialName: string
  onCreated: (c: CreatedCustomer) => void
}) {
  const [pending, start] = useTransition()
  const [form, setForm] = useState({ businessName: '', name: '', phone: '', email: '', location: '', segment: 'supermarket' })

  useEffect(() => {
    if (open) setForm({ businessName: initialName, name: '', phone: '', email: '', location: '', segment: 'supermarket' })
  }, [open, initialName])

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm((f) => ({ ...f, [k]: e.target.value }))

  function save(e: React.FormEvent) {
    e.preventDefault()
    start(async () => {
      const res = await quickCreateCustomer({
        name: form.name.trim() || form.businessName.trim(),
        businessName: form.businessName,
        phone: form.phone,
        email: form.email,
        location: form.location,
        segment: form.segment,
      })
      if (!res.ok) {
        toast.error(res.message)
        return
      }
      toast.success(`${res.customer.name} added`)
      onCreated(res.customer)
      onOpenChange(false)
    })
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      dismissible={!pending}
      size="md"
      title="Add a customer"
      description="Just the essentials — add the KRA PIN and billing setup later from the customer page."
    >
      <form onSubmit={save} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="qc-business">Business name</Label>
            <Input id="qc-business" value={form.businessName} onChange={set('businessName')} placeholder="e.g. Naivas Westlands" autoFocus />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="qc-name">Contact person</Label>
            <Input id="qc-name" value={form.name} onChange={set('name')} placeholder="Optional" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="qc-phone">Phone *</Label>
            <Input id="qc-phone" type="tel" inputMode="tel" required value={form.phone} onChange={set('phone')} placeholder="07…" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="qc-email">Email</Label>
            <Input id="qc-email" type="email" inputMode="email" value={form.email} onChange={set('email')} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="qc-segment">Type</Label>
            <select id="qc-segment" className={SELECT_CLASS + ' h-10'} value={form.segment} onChange={set('segment')}>
              {CUSTOMER_SEGMENTS.map((s) => (
                <option key={s} value={s}>
                  {CUSTOMER_SEGMENT_LABELS[s]}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="qc-location">Delivery location</Label>
            <Input id="qc-location" value={form.location} onChange={set('location')} placeholder="Branch / area" />
          </div>
        </div>
        <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" className="h-10" onClick={() => onOpenChange(false)} disabled={pending}>
            Cancel
          </Button>
          <Button type="submit" className="h-10" disabled={pending || !(form.businessName.trim() || form.name.trim()) || !form.phone.trim()}>
            {pending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <UserPlus aria-hidden="true" />}
            Add & select
          </Button>
        </div>
      </form>
    </Dialog>
  )
}

export function QuickSupplierDialog({
  open,
  onOpenChange,
  initialName,
  onCreated,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  initialName: string
  onCreated: (s: { id: number; name: string }) => void
}) {
  const [pending, start] = useTransition()
  const [form, setForm] = useState({ name: '', phone: '', farmName: '', location: '' })
  useEffect(() => {
    if (open) setForm({ name: initialName, phone: '', farmName: '', location: '' })
  }, [open, initialName])
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [k]: e.target.value }))

  return (
    <Dialog open={open} onOpenChange={onOpenChange} dismissible={!pending} size="md" title="Add a supplier">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          start(async () => {
            const res = await quickCreateSupplier(form)
            if (!res.ok) return void toast.error(res.message)
            toast.success(`${res.supplier.name} added`)
            onCreated(res.supplier)
            onOpenChange(false)
          })
        }}
        className="space-y-4"
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="qs-name">Name *</Label>
            <Input id="qs-name" required value={form.name} onChange={set('name')} autoFocus />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="qs-phone">Phone *</Label>
            <Input id="qs-phone" type="tel" inputMode="tel" required value={form.phone} onChange={set('phone')} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="qs-farm">Farm name</Label>
            <Input id="qs-farm" value={form.farmName} onChange={set('farmName')} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="qs-loc">Location</Label>
            <Input id="qs-loc" value={form.location} onChange={set('location')} />
          </div>
        </div>
        <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" className="h-10" onClick={() => onOpenChange(false)} disabled={pending}>
            Cancel
          </Button>
          <Button type="submit" className="h-10" disabled={pending}>
            {pending && <Loader2 className="animate-spin" aria-hidden="true" />}
            Add & select
          </Button>
        </div>
      </form>
    </Dialog>
  )
}

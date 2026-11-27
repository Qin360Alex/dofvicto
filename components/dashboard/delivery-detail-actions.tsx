'use client'

import { useState, useTransition } from 'react'
import { Loader2, Save } from 'lucide-react'
import { toast } from 'sonner'
import {
  assignDeliveryDriver,
  updateDeliveryProof,
  updateDeliveryStatus,
} from '@/app/actions/deliveries'
import type { DeliveryRow, DeliveryStatus } from '@/lib/delivery-types'
import { DELIVERY_STATUSES, DELIVERY_STATUS_LABELS } from '@/lib/delivery-types'
import type { DriverOption } from '@/lib/deliveries'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export function DeliveryDetailActions({
  delivery,
  drivers,
  role,
}: {
  delivery: DeliveryRow
  drivers: DriverOption[]
  role: string
}) {
  const [pending, startTransition] = useTransition()
  const [driverNotes, setDriverNotes] = useState(delivery.driverNotes ?? '')
  const [proofNotes, setProofNotes] = useState(delivery.proofNotes ?? '')
  const [proofImageUrl, setProofImageUrl] = useState(delivery.proofImageUrl ?? '')
  const [uploading, setUploading] = useState(false)

  const canAssign = role === 'super_admin'
  const canDrive =
    role === 'super_admin' || (role === 'delivery' && delivery.assignedTo !== null)

  function setStatus(status: DeliveryStatus) {
    startTransition(async () => {
      const result = await updateDeliveryStatus(delivery.id, status)
      if (result.success) toast.success(result.message)
      else toast.error(result.message)
    })
  }

  function saveProof(e: React.FormEvent) {
    e.preventDefault()
    startTransition(async () => {
      const result = await updateDeliveryProof(
        delivery.id,
        proofImageUrl,
        proofNotes,
        driverNotes,
      )
      if (result.success) toast.success(result.message)
      else toast.error(result.message)
    })
  }

  async function handleProofUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const body = new FormData()
      body.append('file', file)
      body.append('deliveryId', String(delivery.id))
      const res = await fetch('/api/upload/delivery', { method: 'POST', body })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Upload failed')
      setProofImageUrl(data.url)
      toast.success('POD photo uploaded — save notes to store.')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  function onAssign(driverId: string) {
    startTransition(async () => {
      const result = await assignDeliveryDriver(delivery.id, driverId || null)
      if (result.success) toast.success(result.message)
      else toast.error(result.message)
    })
  }

  return (
    <div className="space-y-6">
      {canAssign && (
        <div className="space-y-2">
          <Label htmlFor="driver">Assigned driver</Label>
          <select
            id="driver"
            className="flex h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
            value={delivery.assignedTo ?? ''}
            disabled={pending}
            onChange={(e) => onAssign(e.target.value)}
          >
            <option value="">Unassigned</option>
            {drivers.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {canDrive && delivery.status !== 'delivered' && delivery.status !== 'cancelled' && (
        <div className="flex flex-wrap gap-2">
          {DELIVERY_STATUSES.filter((s) => s !== delivery.status).map((s) => (
            <Button key={s} size="sm" variant="outline" disabled={pending} onClick={() => setStatus(s)}>
              {DELIVERY_STATUS_LABELS[s]}
            </Button>
          ))}
        </div>
      )}

      {(canDrive || role === 'super_admin') && (
        <form onSubmit={saveProof} className="space-y-4 rounded-2xl border border-border bg-muted/10 p-4">
          <p className="text-sm font-medium">Proof of delivery</p>
          <div className="space-y-2">
            <Label htmlFor="proofFile">POD photo</Label>
            <Input
              id="proofFile"
              type="file"
              accept="image/*"
              disabled={uploading || pending}
              onChange={handleProofUpload}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="proofImageUrl">Photo URL</Label>
            <Input
              id="proofImageUrl"
              value={proofImageUrl}
              onChange={(e) => setProofImageUrl(e.target.value)}
              placeholder="Upload above or paste URL"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="proofNotes">POD notes</Label>
            <Input id="proofNotes" value={proofNotes} onChange={(e) => setProofNotes(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="driverNotes">Driver notes</Label>
            <Input id="driverNotes" value={driverNotes} onChange={(e) => setDriverNotes(e.target.value)} />
          </div>
          <Button type="submit" size="sm" disabled={pending}>
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save notes
          </Button>
        </form>
      )}
    </div>
  )
}
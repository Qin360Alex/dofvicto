'use client'

import { useState, useTransition } from 'react'
import { Camera, CheckCircle2, Loader2, Save, X } from 'lucide-react'
import { toast } from 'sonner'
import {
  assignDeliveryDriver,
  updateDeliveryProof,
  updateDeliveryStatus,
} from '@/app/actions/deliveries'
import type { DeliveryRow, DeliveryStatus } from '@/lib/delivery-types'
import {
  DELIVERY_ACTION_LABELS,
  DELIVERY_CONFIRM_STATUSES,
  getAllowedDeliveryTransitions,
} from '@/lib/delivery-types'
import type { DriverOption } from '@/lib/deliveries'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

const SELECT =
  'flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60'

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
  const [confirming, setConfirming] = useState<DeliveryStatus | null>(null)

  const isAdmin = role === 'super_admin'
  const isDriver = role === 'delivery'
  const canEditProof = isAdmin || (isDriver && delivery.assignedTo !== null)
  const next = getAllowedDeliveryTransitions(delivery.status, role)
  const closed = delivery.status === 'delivered' || delivery.status === 'cancelled'
  const hasSavedProof = Boolean(delivery.proofImageUrl?.trim() || delivery.proofNotes?.trim())

  function applyStatus(status: DeliveryStatus) {
    setConfirming(null)
    startTransition(async () => {
      const result = await updateDeliveryStatus(delivery.id, status)
      if (result.success) toast.success(result.message)
      else toast.error(result.message)
    })
  }

  function requestStatus(status: DeliveryStatus) {
    if (DELIVERY_CONFIRM_STATUSES.includes(status)) setConfirming(status)
    else applyStatus(status)
  }

  function saveProof(e: React.FormEvent) {
    e.preventDefault()
    startTransition(async () => {
      const result = await updateDeliveryProof(delivery.id, proofImageUrl, proofNotes, driverNotes)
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
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error ?? 'Upload failed')
      setProofImageUrl(data.url)
      toast.success('Photo uploaded — tap “Save proof” to keep it.')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  function onAssign(driverId: string) {
    startTransition(async () => {
      const result = await assignDeliveryDriver(delivery.id, driverId || null)
      if (result.success) toast.success(result.message)
      else toast.error(result.message)
    })
  }

  const proofDirty =
    proofImageUrl !== (delivery.proofImageUrl ?? '') ||
    proofNotes !== (delivery.proofNotes ?? '') ||
    driverNotes !== (delivery.driverNotes ?? '')

  return (
    <div data-guide="delivery-actions" className="space-y-5 sm:space-y-6">
      {isAdmin && (
        <section className="space-y-2 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
          <Label htmlFor="driver">Assigned driver</Label>
          <select
            id="driver"
            className={SELECT}
            value={delivery.assignedTo ?? ''}
            disabled={pending || closed}
            onChange={(e) => onAssign(e.target.value)}
          >
            <option value="">Unassigned</option>
            {drivers.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </section>
      )}

      {next.length > 0 && (
        <section className="space-y-3 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5" aria-labelledby="next-step-heading">
          <h3 id="next-step-heading" className="text-sm font-semibold">
            Next step
          </h3>

          {confirming ? (
            <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50/60 p-3">
              <p className="text-sm text-amber-950">
                {DELIVERY_ACTION_LABELS[confirming]}? {confirming === 'failed' && 'Add a driver note explaining why.'}
              </p>
              <div className="flex gap-2">
                <Button variant="destructive" disabled={pending} onClick={() => applyStatus(confirming)} className="flex-1 sm:flex-none">
                  {pending && <Loader2 className="animate-spin" />}
                  Yes, {DELIVERY_ACTION_LABELS[confirming].toLowerCase()}
                </Button>
                <Button variant="outline" disabled={pending} onClick={() => setConfirming(null)} className="flex-1 sm:flex-none">
                  <X />
                  Keep as is
                </Button>
              </div>
            </div>
          ) : (
            <div className={cn('grid gap-2', next.length > 1 && 'grid-cols-2', 'sm:flex sm:flex-wrap')}>
              {next.map((s) => {
                const needsProof = isDriver && s === 'delivered' && !hasSavedProof
                const primary = s === 'in_transit' || s === 'delivered'
                return (
                  <Button
                    key={s}
                    size="lg"
                    variant={primary ? 'default' : 'outline'}
                    disabled={pending || needsProof}
                    onClick={() => requestStatus(s)}
                    className="h-11 sm:h-9"
                  >
                    {pending && <Loader2 className="animate-spin" />}
                    {s === 'delivered' && !pending && <CheckCircle2 />}
                    {DELIVERY_ACTION_LABELS[s]}
                  </Button>
                )
              })}
            </div>
          )}

          {isDriver && next.includes('delivered') && !hasSavedProof && (
            <p className="text-xs text-muted-foreground">
              Save a proof-of-delivery photo or note below to unlock <strong>Mark delivered</strong>.
            </p>
          )}
        </section>
      )}

      {canEditProof && (
        <form
          id="proof"
          onSubmit={saveProof}
          className="scroll-mt-24 space-y-4 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5"
          aria-labelledby="proof-heading"
        >
          <div>
            <h3 id="proof-heading" className="text-sm font-semibold">
              Proof of delivery
            </h3>
            <p className="mt-0.5 text-xs text-muted-foreground">A photo of the goods at the drop-off, and who received them.</p>
          </div>

          {proofImageUrl ? (
            <div className="relative overflow-hidden rounded-xl border border-border bg-muted/30">
              {/* eslint-disable-next-line @next/next/no-img-element -- user-uploaded POD, arbitrary host */}
              <img src={proofImageUrl} alt="Proof of delivery" className="max-h-72 w-full object-contain" />
              <a
                href={proofImageUrl}
                target="_blank"
                rel="noreferrer"
                className="absolute right-2 bottom-2 rounded-lg bg-background/90 px-2.5 py-1 text-xs font-medium shadow"
              >
                Open full size
              </a>
            </div>
          ) : null}

          <div className="space-y-2">
            <Label
              htmlFor="proofFile"
              className={cn(
                'flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted/20 px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted/40',
                (uploading || pending) && 'pointer-events-none opacity-60',
              )}
            >
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Camera className="h-4 w-4" aria-hidden="true" />}
              {uploading ? 'Uploading…' : proofImageUrl ? 'Retake photo' : 'Take or choose photo'}
            </Label>
            <input
              id="proofFile"
              type="file"
              accept="image/*"
              capture="environment"
              className="sr-only"
              disabled={uploading || pending}
              onChange={handleProofUpload}
            />
          </div>

          {isAdmin && (
            <div className="space-y-2">
              <Label htmlFor="proofImageUrl">Photo URL</Label>
              <Input
                id="proofImageUrl"
                value={proofImageUrl}
                onChange={(e) => setProofImageUrl(e.target.value)}
                placeholder="Upload above or paste a link"
                inputMode="url"
              />
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="proofNotes">Received by</Label>
            <Input
              id="proofNotes"
              value={proofNotes}
              onChange={(e) => setProofNotes(e.target.value)}
              placeholder="e.g. Jane at the kitchen door"
              autoComplete="off"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="driverNotes">Driver notes</Label>
            <Input
              id="driverNotes"
              value={driverNotes}
              onChange={(e) => setDriverNotes(e.target.value)}
              placeholder="Gate code, delays, issues…"
              autoComplete="off"
            />
          </div>
          <Button type="submit" disabled={pending || uploading || !proofDirty} className="w-full sm:w-auto">
            {pending ? <Loader2 className="animate-spin" /> : <Save />}
            Save proof
          </Button>
        </form>
      )}
    </div>
  )
}

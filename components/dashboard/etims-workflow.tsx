'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Check,
  CircleDashed,
  Download,
  ExternalLink,
  FileCheck2,
  Hash,
  Loader2,
  MailCheck,
  RotateCcw,
  Send,
  Settings2,
  ShieldCheck,
} from 'lucide-react'
import { toast } from 'sonner'
import { setEtimsStatus, updateInvoiceReferences } from '@/app/actions/invoice-dispatch'
import { DOCUMENT_KIND_INFO } from '@/lib/billing-types'
import { ETIMS_STATUS_LABELS, ETIMS_STATUS_TONE } from '@/lib/invoice-types'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { DocumentUploader } from '@/components/dashboard/document-uploader'
import { OPEN_SEND_EVENT } from '@/components/dashboard/invoice-header-actions'
import type { DispatchView } from '@/components/dashboard/invoice-dispatch-types'
import { cn } from '@/lib/utils'

const when = (iso: string | null) =>
  iso ? new Intl.DateTimeFormat('en-KE', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso)) : null

type StepState = 'done' | 'current' | 'upcoming'

function Step({
  n,
  state,
  title,
  meta,
  children,
  last,
  guideId,
}: {
  n: number
  state: StepState
  title: string
  meta?: React.ReactNode
  children?: React.ReactNode
  last?: boolean
  guideId?: string
}) {
  return (
    <li className="relative flex gap-3.5 sm:gap-4" data-guide={guideId}>
      {!last && (
        <span
          className={cn('absolute top-9 bottom-0 left-[15px] w-0.5', state === 'done' ? 'bg-emerald-500/60' : 'bg-border')}
          aria-hidden="true"
        />
      )}
      <span
        className={cn(
          'relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-sm font-semibold',
          state === 'done' && 'border-emerald-500 bg-emerald-500 text-white',
          state === 'current' && 'border-primary bg-primary text-primary-foreground shadow-md shadow-primary/25',
          state === 'upcoming' && 'border-border bg-card text-muted-foreground',
        )}
        aria-hidden="true"
      >
        {state === 'done' ? <Check className="h-4 w-4" /> : n}
      </span>
      <div className={cn('min-w-0 flex-1 pb-6', last && 'pb-0')}>
        <p className={cn('pt-1 text-sm font-semibold leading-snug', state === 'upcoming' && 'text-muted-foreground')}>
          {title}
          <span className="sr-only"> — {state === 'done' ? 'done' : state === 'current' ? 'next step' : 'later'}</span>
        </p>
        {meta && <div className="mt-0.5 text-xs text-muted-foreground">{meta}</div>}
        {children && <div className="mt-3">{children}</div>}
      </div>
    </li>
  )
}

export function EtimsWorkflow({ view }: { view: DispatchView }) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [refsOpen, setRefsOpen] = useState(false)

  const hasSigned = view.documents.some((d) => d.kind === 'etims_invoice')
  const downloaded = view.etimsStatus !== 'pending'
  const keyed = hasSigned || Boolean(view.etimsInvoiceNumber)
  const sent = Boolean(view.sentToCustomerAt)
  const otherMissing = view.requirements.filter((r) => !r.satisfied && r.kind !== 'etims_invoice')
  const cancelled = view.status === 'cancelled'

  const s1: StepState = downloaded ? 'done' : 'current'
  const s2: StepState = keyed ? 'done' : downloaded ? 'current' : 'upcoming'
  const s3: StepState = hasSigned ? 'done' : downloaded ? 'current' : 'upcoming'
  const s4: StepState = sent ? 'done' : hasSigned ? 'current' : 'upcoming'

  function reset() {
    startTransition(async () => {
      const res = await setEtimsStatus([view.invoiceId], 'pending')
      if (res.success) {
        toast.success('eTIMS steps reset')
        router.refresh()
      } else toast.error(res.message)
    })
  }

  function markDownloaded() {
    startTransition(async () => {
      const res = await setEtimsStatus([view.invoiceId], 'downloaded')
      if (res.success) router.refresh()
      else toast.error(res.message)
    })
  }

  return (
    <section
      className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
      aria-labelledby="etims-title"
      data-guide="invoice-etims-panel"
    >
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-4 py-3.5 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="sec-tile flex h-9 w-9 shrink-0 items-center justify-center rounded-xl">
            <ShieldCheck className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h3 id="etims-title" className="font-semibold leading-tight">
              KRA eTIMS &amp; sending
            </h3>
            <p className="text-xs text-muted-foreground">Download → sign in the eTIMS client → upload → send</p>
          </div>
        </div>
        <StatusBadge tone={ETIMS_STATUS_TONE[view.etimsStatus]}>{ETIMS_STATUS_LABELS[view.etimsStatus]}</StatusBadge>
      </header>

      {cancelled ? (
        <p className="px-5 py-6 text-sm text-muted-foreground">This invoice is cancelled — nothing to submit to eTIMS.</p>
      ) : (
        <ol className="px-4 py-5 sm:px-5">
          <Step
            n={1}
            state={s1}
            title="Download the invoice for eTIMS"
            meta={downloaded ? `Downloaded ${when(view.etimsDownloadedAt) ?? ''}` : 'Opens the PDF you key into the eTIMS client.'}
            guideId="etims-step-download"
          >
            <div className="flex flex-wrap gap-2">
              <Button
                nativeButton={false}
                render={<a href={`/api/invoices/${view.invoiceId}/pdf?etims=1`} onClick={() => window.setTimeout(() => router.refresh(), 1500)} />}
                variant={downloaded ? 'outline' : 'default'}
                className="h-10 sm:h-8"
              >
                <Download aria-hidden="true" />
                {downloaded ? 'Download again' : 'Download PDF'}
              </Button>
              {!downloaded && (
                <Button type="button" variant="ghost" className="h-10 sm:h-8" onClick={markDownloaded} disabled={pending}>
                  Already keyed it in
                </Button>
              )}
            </div>
          </Step>

          <Step
            n={2}
            state={s2}
            title="Key it into the eTIMS client and note the eTIMS number"
            meta={
              view.etimsInvoiceNumber ? (
                <span className="inline-flex items-center gap-1 font-medium text-foreground">
                  <Hash className="h-3 w-3" aria-hidden="true" />
                  {view.etimsInvoiceNumber}
                  {view.etimsCuSerial ? <span className="font-normal text-muted-foreground"> · CU {view.etimsCuSerial}</span> : null}
                </span>
              ) : (
                'Use the buyer KRA PIN and the tax type on each line exactly as printed.'
              )
            }
          >
            <Button type="button" variant="outline" className="h-10 sm:h-8" onClick={() => setRefsOpen(true)}>
              <Hash aria-hidden="true" />
              {view.etimsInvoiceNumber ? 'Edit numbers & references' : 'Add eTIMS number'}
            </Button>
          </Step>

          <Step
            n={3}
            state={s3}
            title="Upload the KRA-signed invoice"
            meta={hasSigned ? `Signed copy uploaded ${when(view.etimsSignedAt) ?? ''}` : 'The PDF the eTIMS client produces (with the KRA QR code).'}
            guideId="etims-step-upload"
          >
            {!hasSigned && (
              <DocumentUploader
                invoiceId={view.invoiceId}
                fixedKind="etims_invoice"
                defaultCuSerial={view.etimsCuSerial ?? view.defaultCuSerial}
                compact
              />
            )}
            {hasSigned && (
              <div className="flex flex-wrap gap-2">
                {view.documents
                  .filter((d) => d.kind === 'etims_invoice')
                  .map((d) => (
                    <Button
                      key={d.id}
                      nativeButton={false}
                      render={<a href={`/api/documents/${d.id}`} target="_blank" rel="noreferrer" />}
                      variant="outline"
                      className="h-10 max-w-full sm:h-8"
                    >
                      <FileCheck2 aria-hidden="true" />
                      <span className="truncate">{d.fileName}</span>
                      <ExternalLink className="opacity-60" aria-hidden="true" />
                    </Button>
                  ))}
              </div>
            )}
          </Step>

          <Step
            n={4}
            state={s4}
            last
            title={`Email it to ${view.buyerName}`}
            meta={
              sent ? (
                <span className="inline-flex items-center gap-1">
                  <MailCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  Sent {when(view.sentToCustomerAt)} to {view.sentToCustomerTo}
                </span>
              ) : view.autoSend ? (
                'Auto-send is on: it goes out by itself once every required document is attached.'
              ) : (
                'Attachments and recipients come from the customer’s billing setup.'
              )
            }
            guideId="etims-step-send"
          >
            {otherMissing.length > 0 && !sent && (
              <p className="mb-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-950">
                Still needed for {view.buyerName}:{' '}
                <strong>{otherMissing.map((m) => DOCUMENT_KIND_INFO[m.kind].short).join(', ')}</strong> — add them under
                Documents.
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant={s4 === 'current' ? 'default' : 'outline'}
                className="h-10 sm:h-8"
                onClick={() => window.dispatchEvent(new Event(OPEN_SEND_EVENT))}
              >
                <Send aria-hidden="true" />
                {sent ? 'Send again' : 'Review & send'}
              </Button>
              <Button
                nativeButton={false}
                render={<Link href={`/dashboard/customers/${view.customerId}/billing`} />}
                variant="ghost"
                className="h-10 sm:h-8"
              >
                <Settings2 aria-hidden="true" />
                Billing setup
              </Button>
            </div>
          </Step>
        </ol>
      )}

      {!cancelled && view.etimsStatus !== 'pending' && (
        <footer className="flex items-center justify-between gap-3 border-t border-border bg-muted/20 px-4 py-2.5 text-xs text-muted-foreground sm:px-5">
          <span className="flex items-center gap-1.5">
            <CircleDashed className="h-3.5 w-3.5" aria-hidden="true" />
            Made a mistake in eTIMS? Issue a credit note there, then start again.
          </span>
          <button
            type="button"
            onClick={reset}
            disabled={pending}
            className="inline-flex min-h-8 shrink-0 items-center gap-1 rounded-md px-2 font-medium text-foreground outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60"
          >
            {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RotateCcw className="h-3.5 w-3.5" />}
            Reset steps
          </button>
        </footer>
      )}

      <ReferencesDialog view={view} open={refsOpen} onOpenChange={setRefsOpen} />
    </section>
  )
}

export function ReferencesDialog({
  view,
  open,
  onOpenChange,
}: {
  view: DispatchView
  open: boolean
  onOpenChange: (o: boolean) => void
}) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  function save(form: FormData) {
    startTransition(async () => {
      const res = await updateInvoiceReferences(view.invoiceId, {
        etimsInvoiceNumber: String(form.get('etimsInvoiceNumber') ?? ''),
        etimsCuSerial: String(form.get('etimsCuSerial') ?? ''),
        lpoReference: String(form.get('lpoReference') ?? ''),
        grnReference: String(form.get('grnReference') ?? ''),
      })
      if (res.success) {
        toast.success(res.message)
        onOpenChange(false)
        router.refresh()
      } else toast.error(res.message)
    })
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      dismissible={!pending}
      size="md"
      title="Invoice numbers & references"
      description="These print on the PDF and fill the email subject (e.g. “LPO 889120”)."
    >
      <form action={save} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="ref-etims">eTIMS invoice number</Label>
            <Input id="ref-etims" name="etimsInvoiceNumber" defaultValue={view.etimsInvoiceNumber ?? ''} placeholder="From the signed invoice" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ref-cu">CU serial number</Label>
            <Input id="ref-cu" name="etimsCuSerial" defaultValue={view.etimsCuSerial ?? view.defaultCuSerial} placeholder="Control unit serial" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ref-lpo">LPO number</Label>
            <Input id="ref-lpo" name="lpoReference" defaultValue={view.lpoReference ?? ''} placeholder="Buyer's purchase order" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ref-grn">GRN number</Label>
            <Input id="ref-grn" name="grnReference" defaultValue={view.grnReference ?? ''} placeholder="Goods received note" />
          </div>
        </div>
        <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" className="h-10" onClick={() => onOpenChange(false)} disabled={pending}>
            Cancel
          </Button>
          <Button type="submit" className="h-10" disabled={pending}>
            {pending && <Loader2 className="animate-spin" aria-hidden="true" />}
            Save
          </Button>
        </div>
      </form>
    </Dialog>
  )
}

'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import {
  Camera,
  CheckCircle2,
  Circle,
  Download,
  ExternalLink,
  FileText,
  FolderOpen,
  Image as ImageIcon,
  Loader2,
  Plus,
  Trash2,
} from 'lucide-react'
import { toast } from 'sonner'
import { attachDeliveryProofAction, removeInvoiceDocument } from '@/app/actions/invoice-dispatch'
import { DOCUMENT_KIND_INFO, type DocumentKind } from '@/lib/billing-types'
import { formatBytes } from '@/lib/client-files'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { DocumentUploader } from '@/components/dashboard/document-uploader'
import type { DispatchView, DocView } from '@/components/dashboard/invoice-dispatch-types'
import { cn } from '@/lib/utils'

export function InvoiceDocumentsPanel({ view }: { view: DispatchView }) {
  const router = useRouter()
  const [adding, setAdding] = useState(false)
  const [addKind, setAddKind] = useState<DocumentKind>('lpo')
  const [confirmDelete, setConfirmDelete] = useState<DocView | null>(null)
  const [pending, startTransition] = useTransition()
  const [busyProof, setBusyProof] = useState<string | null>(null)

  const required = new Set(view.requirements.map((r) => r.kind))

  function openAdd(kind: DocumentKind) {
    setAddKind(kind)
    setAdding(true)
  }

  function doDelete(doc: DocView) {
    startTransition(async () => {
      const res = await removeInvoiceDocument(doc.id)
      if (res.success) {
        toast.success(res.message)
        setConfirmDelete(null)
        router.refresh()
      } else toast.error(res.message)
    })
  }

  function attachProof(deliveryId: number, kind: 'delivery_note' | 'proof_of_delivery') {
    setBusyProof(`${deliveryId}-${kind}`)
    startTransition(async () => {
      const res = await attachDeliveryProofAction(view.invoiceId, deliveryId, kind)
      setBusyProof(null)
      if (res.success) {
        toast.success(res.message)
        router.refresh()
      } else toast.error(res.message)
    })
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm" aria-labelledby="docs-title" data-guide="invoice-documents">
      <header className="flex items-center justify-between gap-3 border-b border-border px-4 py-3.5 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="sec-tile flex h-9 w-9 shrink-0 items-center justify-center rounded-xl">
            <FolderOpen className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h3 id="docs-title" className="font-semibold leading-tight">
              Documents
            </h3>
            <p className="text-xs text-muted-foreground">Stored privately · only staff can open them</p>
          </div>
        </div>
        <Button type="button" variant="outline" className="h-10 sm:h-8" onClick={() => openAdd('lpo')}>
          <Plus aria-hidden="true" />
          Add
        </Button>
      </header>

      {view.requirements.length > 0 && (
        <div className="border-b border-border bg-muted/20 px-4 py-3 sm:px-5">
          <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {view.buyerName} needs
          </p>
          <ul className="flex flex-wrap gap-2">
            {view.requirements.map((r) => (
              <li key={r.kind}>
                {r.satisfied ? (
                  <span className="inline-flex h-8 items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 text-xs font-medium text-emerald-800">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    {DOCUMENT_KIND_INFO[r.kind].short}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => openAdd(r.kind)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-full border border-dashed border-amber-300 bg-amber-50/60 px-3 text-xs font-medium text-amber-900 outline-none hover:bg-amber-100 focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <Circle className="h-3.5 w-3.5" aria-hidden="true" />
                    {DOCUMENT_KIND_INFO[r.kind].short}
                    <span className="sr-only"> — missing, add it</span>
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {view.proofs.length > 0 && (
        <div className="space-y-2 border-b border-border px-4 py-3 sm:px-5">
          {view.proofs.map((p) => (
            <div key={p.deliveryId} className="flex flex-col gap-2.5 rounded-xl border border-sky-200 bg-sky-50/60 p-3 sm:flex-row sm:items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.url} alt={`Driver photo for ${p.deliveryNumber}`} className="h-14 w-14 shrink-0 rounded-lg border border-sky-200 object-cover" />
              <div className="min-w-0 flex-1 text-sm">
                <p className="flex items-center gap-1.5 font-medium text-sky-950">
                  <Camera className="h-4 w-4" aria-hidden="true" />
                  Driver photo from {p.deliveryNumber}
                </p>
                <p className="text-xs text-sky-900/80">If it shows the signed, stamped delivery note you can attach it directly.</p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-2">
                <Button
                  type="button"
                  className="h-9 sm:h-8"
                  onClick={() => attachProof(p.deliveryId, 'delivery_note')}
                  disabled={pending}
                >
                  {busyProof === `${p.deliveryId}-delivery_note` && <Loader2 className="animate-spin" aria-hidden="true" />}
                  Use as signed DN
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="h-9 bg-card sm:h-8"
                  onClick={() => attachProof(p.deliveryId, 'proof_of_delivery')}
                  disabled={pending}
                >
                  {busyProof === `${p.deliveryId}-proof_of_delivery` && <Loader2 className="animate-spin" aria-hidden="true" />}
                  Attach as POD
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {view.documents.length === 0 ? (
        <div className="px-5 py-8 text-center">
          <p className="text-sm font-medium">No documents yet</p>
          <p className="mx-auto mt-1 max-w-xs text-xs text-muted-foreground">
            Upload the signed eTIMS invoice, LPO, signed delivery note or GRN — whatever this buyer asks for.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-border">
          {view.documents.map((d) => {
            const info = DOCUMENT_KIND_INFO[d.kind]
            const isImage = d.mimeType.startsWith('image/')
            return (
              <li key={d.id} className="flex items-center gap-3 px-4 py-3 sm:px-5">
                <span
                  className={cn(
                    'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                    required.has(d.kind) ? 'bg-emerald-50 text-emerald-700' : 'sec-tile',
                  )}
                >
                  {isImage ? <ImageIcon className="h-5 w-5" aria-hidden="true" /> : <FileText className="h-5 w-5" aria-hidden="true" />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {info.label}
                    {d.reference && <span className="font-normal text-muted-foreground"> · {d.reference}</span>}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {d.fileName}
                    {d.sizeBytes ? ` · ${formatBytes(d.sizeBytes)}` : ''} ·{' '}
                    {new Intl.DateTimeFormat('en-KE', { dateStyle: 'medium' }).format(new Date(d.createdAt))}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-0.5">
                  <a
                    href={`/api/documents/${d.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
                    aria-label={`Open ${d.fileName}`}
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                  <a
                    href={`/api/documents/${d.id}?download=1`}
                    className="hidden h-9 w-9 items-center justify-center rounded-lg text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 sm:inline-flex"
                    aria-label={`Download ${d.fileName}`}
                  >
                    <Download className="h-4 w-4" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(d)}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground outline-none hover:bg-destructive/10 hover:text-destructive focus-visible:ring-3 focus-visible:ring-ring/50"
                    aria-label={`Remove ${d.fileName}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <Dialog
        open={adding}
        onOpenChange={setAdding}
        size="md"
        title="Add a document"
        description={`Attach it to ${view.invoiceNumber}. It will be offered as an attachment when you send.`}
      >
        <DocumentUploader
          key={addKind}
          invoiceId={view.invoiceId}
          defaultKind={addKind}
          defaultReference={addKind === 'lpo' ? view.lpoReference : addKind === 'grn' ? view.grnReference : null}
          defaultCuSerial={view.etimsCuSerial ?? view.defaultCuSerial}
          onUploaded={() => setAdding(false)}
        />
      </Dialog>

      <Dialog
        open={confirmDelete !== null}
        onOpenChange={(o) => !o && setConfirmDelete(null)}
        dismissible={!pending}
        size="sm"
        title="Remove this document?"
        description={
          confirmDelete
            ? `${confirmDelete.fileName} will be deleted from secure storage.${confirmDelete.kind === 'etims_invoice' ? ' The eTIMS step goes back to “awaiting signed copy”.' : ''}`
            : undefined
        }
        footer={
          <>
            <Button type="button" variant="outline" className="h-10" onClick={() => setConfirmDelete(null)} disabled={pending}>
              Keep it
            </Button>
            <Button
              type="button"
              variant="destructive"
              className="h-10"
              onClick={() => confirmDelete && doDelete(confirmDelete)}
              disabled={pending}
            >
              {pending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Trash2 aria-hidden="true" />}
              Remove
            </Button>
          </>
        }
      />
    </section>
  )
}

'use client'

import { useId, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { CheckCircle2, FileUp, Loader2, UploadCloud, X } from 'lucide-react'
import { toast } from 'sonner'
import { DOCUMENT_KIND_INFO, DOCUMENT_KINDS, type DocumentKind } from '@/lib/billing-types'
import { ACCEPTED_DOC_TYPES, formatBytes, prepareUpload, UPLOAD_MAX_BYTES, uploadWithProgress } from '@/lib/client-files'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { SELECT_CLASS } from '@/components/dashboard/form-styles'
import { cn } from '@/lib/utils'

/**
 * Drag-and-drop / tap-to-pick uploader for invoice documents.
 * `fixedKind` locks the type (e.g. the eTIMS step); otherwise the user picks it.
 */
export function DocumentUploader({
  invoiceId,
  fixedKind,
  defaultKind = 'lpo',
  defaultReference,
  defaultCuSerial,
  compact,
  onUploaded,
  guideId,
}: {
  invoiceId: number
  fixedKind?: DocumentKind
  defaultKind?: DocumentKind
  defaultReference?: string | null
  defaultCuSerial?: string | null
  compact?: boolean
  onUploaded?: (info: { autoSending: boolean }) => void
  guideId?: string
}) {
  const router = useRouter()
  const inputId = useId()
  const fileRef = useRef<HTMLInputElement>(null)
  const [kind, setKind] = useState<DocumentKind>(fixedKind ?? defaultKind)
  const [file, setFile] = useState<File | null>(null)
  const [reference, setReference] = useState(defaultReference ?? '')
  const [etimsNo, setEtimsNo] = useState('')
  const [cuSerial, setCuSerial] = useState(defaultCuSerial ?? '')
  const [dragging, setDragging] = useState(false)
  const [progress, setProgress] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  const info = DOCUMENT_KIND_INFO[kind]
  const busy = progress !== null

  function pick(f: File | null | undefined) {
    setError(null)
    if (!f) return
    const okType = ACCEPTED_DOC_TYPES.split(',').includes(f.type) || /\.(pdf|jpe?g|png|webp)$/i.test(f.name)
    if (!okType) {
      setError('Choose a PDF or a photo (JPG, PNG, WebP).')
      return
    }
    setFile(f)
  }

  async function submit() {
    if (!file) {
      setError('Choose a file first.')
      return
    }
    setError(null)
    setProgress(0)
    const prepared = await prepareUpload(file)
    if (prepared.size > UPLOAD_MAX_BYTES) {
      setProgress(null)
      setError(`This file is ${formatBytes(prepared.size)} — the limit is ${formatBytes(UPLOAD_MAX_BYTES)}. Scan at a lower resolution or save as PDF.`)
      return
    }
    const form = new FormData()
    form.set('file', prepared)
    form.set('kind', kind)
    if (info.hasReference && reference.trim()) form.set('reference', reference.trim())
    if (kind === 'etims_invoice') {
      if (etimsNo.trim()) form.set('etimsInvoiceNumber', etimsNo.trim())
      if (cuSerial.trim()) form.set('etimsCuSerial', cuSerial.trim())
    }
    const res = await uploadWithProgress(`/api/invoices/${invoiceId}/documents`, form, setProgress)
    setProgress(null)
    if (!res.ok) {
      setError(String(res.data.error ?? 'Upload failed.'))
      return
    }
    const autoSending = Boolean(res.data.autoSending)
    toast.success(
      autoSending ? `${info.short} uploaded — all documents ready, sending to the buyer now…` : `${info.short} uploaded`,
    )
    setFile(null)
    setEtimsNo('')
    if (fileRef.current) fileRef.current.value = ''
    onUploaded?.({ autoSending })
    router.refresh()
  }

  return (
    <div className="space-y-3" data-guide={guideId}>
      {!fixedKind && (
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor={`${inputId}-kind`}>Document type</Label>
            <select
              id={`${inputId}-kind`}
              className={SELECT_CLASS}
              value={kind}
              onChange={(e) => setKind(e.target.value as DocumentKind)}
              disabled={busy}
            >
              {DOCUMENT_KINDS.map((k) => (
                <option key={k} value={k}>
                  {DOCUMENT_KIND_INFO[k].label}
                </option>
              ))}
            </select>
          </div>
          {info.hasReference && (
            <div className="space-y-1.5">
              <Label htmlFor={`${inputId}-ref`}>{info.hasReference} (optional)</Label>
              <Input
                id={`${inputId}-ref`}
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="e.g. 889120"
                disabled={busy}
              />
            </div>
          )}
        </div>
      )}

      {kind === 'etims_invoice' && (
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor={`${inputId}-etims`}>eTIMS invoice number (optional)</Label>
            <Input
              id={`${inputId}-etims`}
              value={etimsNo}
              onChange={(e) => setEtimsNo(e.target.value)}
              placeholder="As printed on the signed invoice"
              inputMode="text"
              disabled={busy}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`${inputId}-cu`}>CU serial (optional)</Label>
            <Input
              id={`${inputId}-cu`}
              value={cuSerial}
              onChange={(e) => setCuSerial(e.target.value)}
              placeholder="Control unit serial"
              disabled={busy}
            />
          </div>
        </div>
      )}

      <label
        htmlFor={inputId}
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          pick(e.dataTransfer.files?.[0])
        }}
        className={cn(
          'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-4 text-center transition-colors',
          compact ? 'py-5' : 'py-7',
          dragging ? 'border-primary bg-primary/5' : 'border-border bg-muted/20 hover:border-primary/40 hover:bg-muted/40',
          busy && 'pointer-events-none opacity-70',
        )}
      >
        <input
          ref={fileRef}
          id={inputId}
          type="file"
          accept={ACCEPTED_DOC_TYPES}
          className="sr-only"
          onChange={(e) => pick(e.target.files?.[0])}
          disabled={busy}
        />
        {file ? (
          <>
            <span className="sec-tile flex h-10 w-10 items-center justify-center rounded-xl">
              <FileUp className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="max-w-full truncate text-sm font-medium text-foreground">{file.name}</span>
            <span className="text-xs text-muted-foreground">
              {formatBytes(file.size)}
              {file.type.startsWith('image/') && file.size > 900 * 1024 ? ' · will be optimised before upload' : ''} · tap to
              change
            </span>
          </>
        ) : (
          <>
            <span className="sec-tile flex h-10 w-10 items-center justify-center rounded-xl">
              <UploadCloud className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-sm font-medium text-foreground">
              {fixedKind ? `Upload ${info.short}` : 'Drop a file or tap to choose'}
            </span>
            <span className="max-w-sm text-xs text-muted-foreground">{info.hint} PDF or photo.</span>
          </>
        )}
      </label>

      {progress !== null && (
        <div className="space-y-1" role="status" aria-live="polite">
          <div className="h-1.5 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-primary transition-[width] duration-200" style={{ width: `${progress}%` }} />
          </div>
          <p className="text-xs text-muted-foreground">{progress < 100 ? `Uploading… ${progress}%` : 'Saving securely…'}</p>
        </div>
      )}

      {error && (
        <p role="alert" className="rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="flex flex-col gap-2 sm:flex-row">
        <Button type="button" onClick={submit} disabled={!file || busy} className="h-10 sm:w-auto">
          {busy ? <Loader2 className="animate-spin" aria-hidden="true" /> : <CheckCircle2 aria-hidden="true" />}
          {busy ? 'Uploading…' : `Upload ${info.short}`}
        </Button>
        {file && !busy && (
          <Button
            type="button"
            variant="ghost"
            className="h-10"
            onClick={() => {
              setFile(null)
              setError(null)
              if (fileRef.current) fileRef.current.value = ''
            }}
          >
            <X aria-hidden="true" />
            Clear
          </Button>
        )}
      </div>
    </div>
  )
}

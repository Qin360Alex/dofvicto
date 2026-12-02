'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AlertCircle, CheckCircle2, FileText, Loader2, Trash2, UploadCloud, Wand2 } from 'lucide-react'
import { toast } from 'sonner'
import { formatBytes, prepareUpload, UPLOAD_MAX_BYTES, uploadWithProgress } from '@/lib/client-files'
import { formatKes } from '@/lib/format-money'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { SELECT_CLASS } from '@/components/dashboard/form-styles'
import { cn } from '@/lib/utils'

type Candidate = { id: number; invoiceNumber: string; buyerName: string; total: string }

type Item = {
  key: string
  file: File
  invoiceId: number | null
  matched: boolean
  etimsNo: string
  state: 'idle' | 'uploading' | 'done' | 'error'
  progress: number
  error?: string
}

const norm = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, '')

/** Find our invoice number inside a file name ("INV-2026-0042 signed.pdf", "inv20260042.pdf"…). */
function matchInvoice(fileName: string, candidates: Candidate[]): Candidate | null {
  const n = norm(fileName)
  // Longest numbers first so INV-2026-0042 doesn't match inside INV-2026-00421.
  const sorted = [...candidates].sort((a, b) => b.invoiceNumber.length - a.invoiceNumber.length)
  for (const c of sorted) {
    if (n.includes(norm(c.invoiceNumber))) return c
  }
  // "0042" alone → unique suffix match
  const digits = fileName.match(/\d{3,}/g) ?? []
  for (const d of digits) {
    const hits = candidates.filter((c) => norm(c.invoiceNumber).endsWith(d))
    if (hits.length === 1) return hits[0]!
  }
  return null
}

export function EtimsBulkUpload({
  open,
  onOpenChange,
  candidates,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  candidates: Candidate[]
}) {
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const [items, setItems] = useState<Item[]>([])
  const [dragging, setDragging] = useState(false)
  const [running, setRunning] = useState(false)

  function addFiles(list: FileList | null) {
    if (!list) return
    const used = new Set(items.map((i) => i.invoiceId).filter(Boolean))
    const next: Item[] = []
    for (const file of Array.from(list)) {
      if (!/\.(pdf|jpe?g|png|webp)$/i.test(file.name)) continue
      const m = matchInvoice(file.name, candidates.filter((c) => !used.has(c.id)))
      if (m) used.add(m.id)
      next.push({
        key: `${file.name}-${file.size}-${file.lastModified}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        invoiceId: m?.id ?? null,
        matched: Boolean(m),
        etimsNo: '',
        state: 'idle',
        progress: 0,
      })
    }
    if (next.length === 0) toast.error('Choose PDF or image files.')
    setItems((prev) => [...prev, ...next])
  }

  function update(key: string, patch: Partial<Item>) {
    setItems((prev) => prev.map((i) => (i.key === key ? { ...i, ...patch } : i)))
  }

  async function uploadAll() {
    const todo = items.filter((i) => i.state !== 'done')
    if (todo.some((i) => !i.invoiceId)) {
      toast.error('Choose an invoice for every file (or remove it).')
      return
    }
    const ids = todo.map((i) => i.invoiceId)
    if (new Set(ids).size !== ids.length) {
      toast.error('Two files are assigned to the same invoice.')
      return
    }
    setRunning(true)
    let ok = 0
    let auto = 0
    for (const item of todo) {
      update(item.key, { state: 'uploading', progress: 0, error: undefined })
      const prepared = await prepareUpload(item.file)
      if (prepared.size > UPLOAD_MAX_BYTES) {
        update(item.key, { state: 'error', error: `Too large (${formatBytes(prepared.size)})` })
        continue
      }
      const form = new FormData()
      form.set('file', prepared)
      form.set('kind', 'etims_invoice')
      if (item.etimsNo.trim()) form.set('etimsInvoiceNumber', item.etimsNo.trim())
      const res = await uploadWithProgress(`/api/invoices/${item.invoiceId}/documents`, form, (p) => update(item.key, { progress: p }))
      if (res.ok) {
        ok++
        if (res.data.autoSending) auto++
        update(item.key, { state: 'done', progress: 100 })
      } else {
        update(item.key, { state: 'error', error: String(res.data.error ?? 'Upload failed') })
      }
    }
    setRunning(false)
    router.refresh()
    if (ok > 0) {
      toast.success(`${ok} signed invoice${ok === 1 ? '' : 's'} uploaded${auto ? ` · ${auto} sending automatically` : ''}`)
    }
  }

  function close(o: boolean) {
    if (running) return
    onOpenChange(o)
    if (!o) setItems((prev) => prev.filter((i) => i.state !== 'done'))
  }

  const pending = items.filter((i) => i.state !== 'done')
  const unmatched = pending.filter((i) => !i.invoiceId).length

  return (
    <Dialog
      open={open}
      onOpenChange={close}
      dismissible={!running}
      size="lg"
      title="Upload KRA-signed invoices"
      description="Drop the PDFs exported from the eTIMS client. Files named with our invoice number (e.g. INV-2026-0042.pdf) are matched automatically."
      footer={
        <>
          <Button type="button" variant="outline" className="h-10" onClick={() => close(false)} disabled={running}>
            {items.length && !pending.length ? 'Done' : 'Cancel'}
          </Button>
          <Button type="button" className="h-10" onClick={uploadAll} disabled={running || pending.length === 0 || unmatched > 0}>
            {running ? <Loader2 className="animate-spin" aria-hidden="true" /> : <UploadCloud aria-hidden="true" />}
            {running ? 'Uploading…' : `Upload ${pending.length || ''}`}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <label
          onDragOver={(e) => {
            e.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault()
            setDragging(false)
            addFiles(e.dataTransfer.files)
          }}
          className={cn(
            'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-4 py-7 text-center transition-colors',
            dragging ? 'border-primary bg-primary/5' : 'border-border bg-muted/20 hover:border-primary/40 hover:bg-muted/40',
            running && 'pointer-events-none opacity-60',
          )}
        >
          <input
            ref={inputRef}
            type="file"
            multiple
            accept="application/pdf,image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={(e) => {
              addFiles(e.target.files)
              if (inputRef.current) inputRef.current.value = ''
            }}
          />
          <span className="sec-tile flex h-10 w-10 items-center justify-center rounded-xl">
            <UploadCloud className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-sm font-medium">Drop signed PDFs here or tap to choose</span>
          <span className="text-xs text-muted-foreground">Several at once · PDF or photo · max {formatBytes(UPLOAD_MAX_BYTES)} each</span>
        </label>

        {items.length > 0 && (
          <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border">
            {items.map((item) => (
              <li key={item.key} className="space-y-2.5 px-3 py-3">
                <div className="flex items-start gap-3">
                  <span className="sec-tile mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg">
                    <FileText className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{item.file.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatBytes(item.file.size)}
                      {item.matched && item.state === 'idle' && (
                        <span className="ml-1.5 inline-flex items-center gap-0.5 text-emerald-700">
                          <Wand2 className="h-3 w-3" aria-hidden="true" />
                          matched from file name
                        </span>
                      )}
                    </p>
                  </div>
                  {item.state === 'done' ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" aria-label="Uploaded" />
                  ) : item.state === 'uploading' ? (
                    <Loader2 className="h-5 w-5 shrink-0 animate-spin text-muted-foreground" aria-label="Uploading" />
                  ) : (
                    <button
                      type="button"
                      onClick={() => setItems((prev) => prev.filter((i) => i.key !== item.key))}
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                      aria-label={`Remove ${item.file.name}`}
                      disabled={running}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>

                {item.state !== 'done' && (
                  <div className="grid gap-2 sm:grid-cols-[1fr_12rem]">
                    <select
                      className={cn(SELECT_CLASS, !item.invoiceId && 'border-amber-400')}
                      value={item.invoiceId ?? ''}
                      onChange={(e) => update(item.key, { invoiceId: e.target.value ? Number(e.target.value) : null, matched: false })}
                      aria-label={`Invoice for ${item.file.name}`}
                      disabled={running}
                    >
                      <option value="">Choose the invoice…</option>
                      {candidates.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.invoiceNumber} · {c.buyerName} · {formatKes(c.total)}
                        </option>
                      ))}
                    </select>
                    <Input
                      value={item.etimsNo}
                      onChange={(e) => update(item.key, { etimsNo: e.target.value })}
                      placeholder="eTIMS no. (optional)"
                      aria-label={`eTIMS number for ${item.file.name}`}
                      disabled={running}
                    />
                  </div>
                )}

                {item.state === 'uploading' && (
                  <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${item.progress}%` }} />
                  </div>
                )}
                {item.state === 'error' && (
                  <p className="flex items-center gap-1.5 text-xs text-destructive">
                    <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    {item.error}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}

        {candidates.length === 0 && (
          <p className="rounded-lg border border-border bg-muted/30 px-3 py-2 text-sm text-muted-foreground">
            No invoices are waiting for a signed copy right now.
          </p>
        )}
      </div>
    </Dialog>
  )
}

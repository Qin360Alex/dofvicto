'use client'

import { useEffect, useMemo, useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { AlertTriangle, Eye, FileText, Image as ImageIcon, Loader2, Paperclip, PencilLine, Send, Settings2 } from 'lucide-react'
import { toast } from 'sonner'
import { previewInvoiceEmail, sendInvoiceEmail } from '@/app/actions/invoice-dispatch'
import { DOCUMENT_KIND_INFO } from '@/lib/billing-types'
import type { AttachmentRef } from '@/lib/email/outbox'
import { formatBytes } from '@/lib/client-files'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { DispatchView } from '@/components/dashboard/invoice-dispatch-types'
import { cn } from '@/lib/utils'

type Option = { key: string; ref: AttachmentRef; label: string; sub: string; isImage: boolean }

function refKey(r: AttachmentRef): string {
  return r.type === 'document' ? `doc-${r.documentId}` : r.type === 'invoice_pdf' ? 'invoice-pdf' : `dn-${r.deliveryId}`
}

export function SendInvoiceDialog({
  view,
  open,
  onOpenChange,
}: {
  view: DispatchView
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const router = useRouter()
  const [to, setTo] = useState(view.to.join(', '))
  const [cc, setCc] = useState(view.cc.join(', '))
  const [subject, setSubject] = useState(view.subject)
  const [body, setBody] = useState(view.body)
  const [tab, setTab] = useState<'compose' | 'preview'>('compose')
  const [previewHtml, setPreviewHtml] = useState<string | null>(null)
  const [overrideMissing, setOverrideMissing] = useState(false)
  const [pending, startTransition] = useTransition()
  const [previewing, startPreview] = useTransition()

  const options: Option[] = useMemo(() => {
    const opts: Option[] = view.documents.map((d) => {
      const info = DOCUMENT_KIND_INFO[d.kind]
      const ext = d.fileName.match(/\.[a-z0-9]+$/i)?.[0] ?? ''
      const ref = d.reference ? `-${d.reference.replace(/[^\w-]+/g, '')}` : ''
      return {
        key: `doc-${d.id}`,
        ref: { type: 'document', documentId: d.id, filename: `${view.invoiceNumber}-${info.short.replace(/\s+/g, '-')}${ref}${ext}` },
        label: info.label + (d.reference ? ` · ${d.reference}` : ''),
        sub: `${d.fileName}${d.sizeBytes ? ` · ${formatBytes(d.sizeBytes)}` : ''}`,
        isImage: d.mimeType.startsWith('image/'),
      }
    })
    opts.push({
      key: 'invoice-pdf',
      ref: { type: 'invoice_pdf', invoiceId: view.invoiceId, filename: `${view.invoiceNumber}.pdf` },
      label: 'Our invoice PDF (system copy)',
      sub: 'Generated from DOFVICTO — not the KRA-signed copy',
      isImage: false,
    })
    for (const d of view.deliveries) {
      opts.push({
        key: `dn-${d.id}`,
        ref: { type: 'delivery_note_pdf', deliveryId: d.id, filename: `${d.number}-delivery-note.pdf` },
        label: `Delivery note ${d.number} (unsigned PDF)`,
        sub: 'Blank copy — attach the signed one above if you have it',
        isImage: false,
      })
    }
    return opts
  }, [view])

  const [selected, setSelected] = useState<Set<string>>(() => new Set(view.defaultAttachments.map(refKey)))

  // Reset the form each time the dialog opens so it reflects the latest documents.
  useEffect(() => {
    if (!open) return
    setTo(view.to.join(', '))
    setCc(view.cc.join(', '))
    setSubject(view.subject)
    setBody(view.body)
    setSelected(new Set(view.defaultAttachments.map(refKey)))
    setTab('compose')
    setPreviewHtml(null)
    setOverrideMissing(false)
  }, [open, view])

  const chosen = options.filter((o) => selected.has(o.key))
  const missing = view.requirements.filter((r) => !r.satisfied)
  const blocked = missing.length > 0 && !overrideMissing

  function toggle(key: string) {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  function loadPreview() {
    setTab('preview')
    startPreview(async () => {
      const res = await previewInvoiceEmail({
        invoiceId: view.invoiceId,
        body,
        attachmentNames: chosen.map((c) => c.ref.filename),
      })
      if ('error' in res) {
        toast.error(res.error)
        setTab('compose')
      } else setPreviewHtml(res.html)
    })
  }

  function send() {
    if (!to.trim()) {
      toast.error('Add at least one recipient.')
      return
    }
    startTransition(async () => {
      const res = await sendInvoiceEmail({
        invoiceId: view.invoiceId,
        to,
        cc,
        subject,
        body,
        attachments: chosen.map((c) => c.ref),
      })
      if (res.success) {
        toast.success(res.message)
        onOpenChange(false)
        router.refresh()
      } else toast.error(res.message, { duration: 8000 })
    })
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      dismissible={!pending}
      size="lg"
      title={`Send ${view.invoiceNumber} to ${view.buyerName}`}
      description={
        view.profileConfigured
          ? 'Pre-filled from this customer’s billing setup. Change anything for this send only.'
          : 'This customer has no billing setup yet — we used their contact email. Set it up once to pre-fill every send.'
      }
      footer={
        <>
          <Button type="button" variant="outline" className="h-10" onClick={() => onOpenChange(false)} disabled={pending}>
            Cancel
          </Button>
          {tab === 'compose' ? (
            <Button type="button" variant="outline" className="h-10" onClick={loadPreview} disabled={pending}>
              <Eye aria-hidden="true" />
              Preview
            </Button>
          ) : (
            <Button type="button" variant="outline" className="h-10" onClick={() => setTab('compose')} disabled={pending}>
              <PencilLine aria-hidden="true" />
              Edit
            </Button>
          )}
          <Button type="button" className="h-10" onClick={send} disabled={pending || blocked || chosen.length === 0}>
            {pending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Send aria-hidden="true" />}
            {pending ? 'Sending…' : `Send with ${chosen.length} attachment${chosen.length === 1 ? '' : 's'}`}
          </Button>
        </>
      }
    >
      {tab === 'preview' ? (
        <div className="space-y-3">
          <div className="rounded-xl border border-border bg-muted/30 px-3 py-2 text-xs text-muted-foreground">
            <p>
              <span className="font-medium text-foreground">To:</span> {to || '—'}
              {cc && (
                <>
                  {' '}
                  · <span className="font-medium text-foreground">Cc:</span> {cc}
                </>
              )}
              {view.accountsCopy && (
                <>
                  {' '}
                  · <span className="font-medium text-foreground">Bcc:</span> {view.accountsCopy}
                </>
              )}
            </p>
            <p className="mt-0.5">
              <span className="font-medium text-foreground">Subject:</span> {subject}
            </p>
          </div>
          {previewing || !previewHtml ? (
            <div className="flex h-80 items-center justify-center rounded-xl border border-border">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" aria-label="Loading preview" />
            </div>
          ) : (
            <iframe
              title="Email preview"
              srcDoc={previewHtml}
              sandbox=""
              className="h-[28rem] w-full rounded-xl border border-border bg-white"
            />
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {missing.length > 0 && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950" role="alert">
              <p className="flex items-center gap-2 font-medium">
                <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                {view.buyerName} requires {missing.length === 1 ? 'a document' : 'documents'} that {missing.length === 1 ? 'is' : 'are'} not
                attached yet
              </p>
              <ul className="mt-1.5 list-disc space-y-0.5 pl-6 text-amber-900">
                {missing.map((m) => (
                  <li key={m.kind}>{m.label}</li>
                ))}
              </ul>
              <label className="mt-2.5 flex min-h-9 items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={overrideMissing}
                  onChange={(e) => setOverrideMissing(e.target.checked)}
                  className="h-4 w-4 accent-amber-700"
                />
                Send anyway — I&apos;ll follow up with the missing documents
              </label>
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="send-to">To</Label>
              <Input
                id="send-to"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                placeholder="accounts@buyer.co.ke"
                inputMode="email"
                autoComplete="off"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="send-cc">Cc</Label>
              <Input id="send-cc" value={cc} onChange={(e) => setCc(e.target.value)} placeholder="Optional" inputMode="email" autoComplete="off" />
            </div>
          </div>
          <p className="-mt-2 text-xs text-muted-foreground">
            Separate several addresses with commas.
            {view.accountsCopy ? ` A copy also goes to ${view.accountsCopy} (Settings).` : ''}
          </p>

          <div className="space-y-1.5">
            <Label htmlFor="send-subject">Subject</Label>
            <Input id="send-subject" value={subject} onChange={(e) => setSubject(e.target.value)} maxLength={250} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="send-body">Message</Label>
            <Textarea id="send-body" value={body} onChange={(e) => setBody(e.target.value)} rows={8} className="font-[inherit] leading-relaxed" />
          </div>

          <fieldset className="space-y-2">
            <legend className="mb-1 flex items-center gap-1.5 text-sm font-medium">
              <Paperclip className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
              Attachments
            </legend>
            <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border">
              {options.map((o) => {
                const on = selected.has(o.key)
                return (
                  <li key={o.key}>
                    <label
                      className={cn(
                        'flex min-h-12 cursor-pointer items-center gap-3 px-3 py-2.5 transition-colors',
                        on ? 'bg-primary/[0.04]' : 'hover:bg-muted/40',
                      )}
                    >
                      <input type="checkbox" className="h-4 w-4 shrink-0 accent-primary" checked={on} onChange={() => toggle(o.key)} />
                      <span className="sec-tile flex h-8 w-8 shrink-0 items-center justify-center rounded-lg">
                        {o.isImage ? <ImageIcon className="h-4 w-4" aria-hidden="true" /> : <FileText className="h-4 w-4" aria-hidden="true" />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">{o.label}</span>
                        <span className="block truncate text-xs text-muted-foreground">
                          {on ? `Sent as ${o.ref.filename}` : o.sub}
                        </span>
                      </span>
                    </label>
                  </li>
                )
              })}
            </ul>
            {chosen.length === 0 && <p className="text-xs text-destructive">Choose at least one attachment.</p>}
          </fieldset>

          <Link
            href={`/dashboard/customers/${view.customerId}/billing`}
            className="inline-flex min-h-9 items-center gap-1.5 text-sm font-medium text-leaf underline-offset-2 hover:underline"
          >
            <Settings2 className="h-4 w-4" aria-hidden="true" />
            {view.profileConfigured ? 'Edit this customer’s billing setup' : 'Set up billing for this customer'}
          </Link>
        </div>
      )}
    </Dialog>
  )
}

'use client'

import { useMemo, useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { AlertCircle, CheckCircle2, ChevronRight, Download, FileUp, Loader2, MailCheck, Send, Upload, Zap } from 'lucide-react'
import { toast } from 'sonner'
import { sendInvoicesWithDefaults, setEtimsStatus, type BulkSendResult } from '@/app/actions/invoice-dispatch'
import { ETIMS_TAB_INFO, ETIMS_TABS, type EtimsQueueRow, type EtimsTab } from '@/lib/etims-queue-types'
import { formatKes } from '@/lib/format-money'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { EtimsBulkUpload } from '@/components/dashboard/etims-bulk-upload'
import { cn } from '@/lib/utils'

const shortDate = new Intl.DateTimeFormat('en-KE', { day: 'numeric', month: 'short' })

export function EtimsQueue({ rows, counts, tab }: { rows: EtimsQueueRow[]; counts: Record<EtimsTab, number>; tab: EtimsTab }) {
  const router = useRouter()
  const [selected, setSelected] = useState<Set<number>>(new Set())
  const [pending, startTransition] = useTransition()
  const [uploadOpen, setUploadOpen] = useState(false)
  const [sendResult, setSendResult] = useState<BulkSendResult | null>(null)

  const visible = useMemo(() => rows.filter((r) => r.tab === tab), [rows, tab])

  const allSelected = visible.length > 0 && visible.every((r) => selected.has(r.id))
  const ids = visible.filter((r) => selected.has(r.id)).map((r) => r.id)

  function toggle(id: number) {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function toggleAll() {
    setSelected(allSelected ? new Set() : new Set(visible.map((r) => r.id)))
  }

  function downloadZip() {
    if (ids.length === 0) return
    const a = document.createElement('a')
    a.href = `/api/invoices/bundle?etims=1&ids=${ids.join(',')}`
    a.click()
    toast.success(`Preparing ${ids.length} invoice${ids.length === 1 ? '' : 's'} + eTIMS keying sheet…`)
    window.setTimeout(() => router.refresh(), 2500)
    setSelected(new Set())
  }

  function markKeyed() {
    startTransition(async () => {
      const res = await setEtimsStatus(ids, 'downloaded')
      if (res.success) {
        toast.success(res.message)
        setSelected(new Set())
        router.refresh()
      } else toast.error(res.message)
    })
  }

  function sendSelected() {
    startTransition(async () => {
      const res = await sendInvoicesWithDefaults(ids)
      setSendResult(res)
      setSelected(new Set())
      router.refresh()
    })
  }

  return (
    <div className="space-y-4">
      {/* Tabs */}
      <nav aria-label="eTIMS stages" className="-mx-4 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
        <ol className="flex min-w-max gap-1.5 rounded-2xl border border-border bg-card p-1.5 shadow-sm" data-guide="etims-tabs">
          {ETIMS_TABS.map((t, i) => {
            const active = t === tab
            return (
              <li key={t}>
                <Link
                  href={`/dashboard/etims?tab=${t}`}
                  scroll={false}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex min-h-10 items-center gap-2 rounded-xl px-3 text-sm font-medium outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50',
                    active ? 'sec-tile font-semibold' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                  )}
                >
                  <span
                    className={cn(
                      'flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold',
                      active ? 'bg-current/15' : 'bg-muted',
                    )}
                    aria-hidden="true"
                  >
                    {i + 1}
                  </span>
                  <span className="sm:hidden">{ETIMS_TAB_INFO[t].short}</span>
                  <span className="hidden sm:inline">{ETIMS_TAB_INFO[t].label}</span>
                  <span
                    className={cn(
                      'rounded-full px-1.5 text-xs tabular-nums',
                      counts[t] > 0 && t !== 'sent' ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground',
                    )}
                  >
                    {counts[t]}
                  </span>
                </Link>
              </li>
            )
          })}
        </ol>
      </nav>

      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-3 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-4">
        <div className="flex min-w-0 items-center gap-3">
          {tab !== 'sent' && tab !== 'docs' && visible.length > 0 && (
            <input
              type="checkbox"
              className="h-5 w-5 shrink-0 accent-primary"
              checked={allSelected}
              onChange={toggleAll}
              aria-label="Select all invoices in this stage"
            />
          )}
          <p className="min-w-0 text-sm text-muted-foreground">
            <span className="font-medium text-foreground">{ETIMS_TAB_INFO[tab].label}.</span> {ETIMS_TAB_INFO[tab].hint}
            {ids.length > 0 && <span className="ml-1 font-medium text-foreground">· {ids.length} selected</span>}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2" data-guide="etims-bulk-actions">
          {tab === 'submit' && (
            <>
              <Button type="button" className="h-10 flex-1 sm:h-8 sm:flex-none" disabled={ids.length === 0} onClick={downloadZip}>
                <Download aria-hidden="true" />
                Download {ids.length || ''} for eTIMS
              </Button>
              <Button type="button" variant="outline" className="h-10 flex-1 sm:h-8 sm:flex-none" disabled={ids.length === 0 || pending} onClick={markKeyed}>
                Already keyed in
              </Button>
            </>
          )}
          {tab === 'signed' && (
            <Button type="button" className="h-10 flex-1 sm:h-8 sm:flex-none" onClick={() => setUploadOpen(true)} data-guide="etims-bulk-upload">
              <Upload aria-hidden="true" />
              Upload signed PDFs
            </Button>
          )}
          {tab === 'ready' && (
            <Button type="button" className="h-10 flex-1 sm:h-8 sm:flex-none" disabled={ids.length === 0 || pending} onClick={sendSelected}>
              {pending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Send aria-hidden="true" />}
              {pending ? 'Sending…' : `Send ${ids.length || ''} to buyers`}
            </Button>
          )}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-12 text-center">
          <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-600" aria-hidden="true" />
          <p className="mt-2 font-medium">Nothing here</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {tab === 'sent' ? 'Sent invoices will be listed here.' : 'All caught up at this stage.'}
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          {visible.map((r) => {
            const selectable = tab !== 'sent' && tab !== 'docs'
            const on = selected.has(r.id)
            return (
              <li key={r.id} className={cn('flex items-start gap-3 px-3 py-3 sm:items-center sm:px-4', on && 'bg-primary/[0.04]')}>
                {selectable && (
                  <input
                    type="checkbox"
                    className="mt-1 h-5 w-5 shrink-0 accent-primary sm:mt-0"
                    checked={on}
                    onChange={() => toggle(r.id)}
                    aria-label={`Select ${r.invoiceNumber}`}
                  />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <Link href={`/dashboard/invoices/${r.id}`} className="font-medium underline-offset-2 hover:underline">
                      {r.invoiceNumber}
                    </Link>
                    <span className="truncate text-sm text-muted-foreground">{r.buyerName}</span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    <span className="font-medium tabular-nums text-foreground">{formatKes(r.total)}</span>
                    <span>{shortDate.format(new Date(r.createdAt))}</span>
                    {r.lpoReference && <span>LPO {r.lpoReference}</span>}
                    {r.etimsInvoiceNumber && <span>eTIMS {r.etimsInvoiceNumber}</span>}
                    {r.autoSend && tab !== 'sent' && (
                      <span className="inline-flex items-center gap-0.5 text-emerald-700">
                        <Zap className="h-3 w-3" aria-hidden="true" />
                        auto-send
                      </span>
                    )}
                    {tab === 'sent' && r.sentToCustomerAt && (
                      <span className="inline-flex items-center gap-1 text-emerald-700">
                        <MailCheck className="h-3 w-3" aria-hidden="true" />
                        {shortDate.format(new Date(r.sentToCustomerAt))} · {r.sentToCustomerTo}
                      </span>
                    )}
                  </div>
                  {tab === 'docs' && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {r.missing.map((m) => (
                        <span key={m.kind} className="inline-flex h-6 items-center gap-1 rounded-full border border-dashed border-amber-300 bg-amber-50 px-2 text-[11px] font-medium text-amber-900">
                          <AlertCircle className="h-3 w-3" aria-hidden="true" />
                          {m.label}
                        </span>
                      ))}
                      {r.noRecipient && (
                        <Link
                          href={`/dashboard/customers/${r.customerId}/billing`}
                          className="inline-flex h-6 items-center gap-1 rounded-full border border-dashed border-amber-300 bg-amber-50 px-2 text-[11px] font-medium text-amber-900 hover:underline"
                        >
                          <AlertCircle className="h-3 w-3" aria-hidden="true" />
                          No billing email
                        </Link>
                      )}
                    </div>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  {tab === 'submit' && (
                    <Button
                      nativeButton={false}
                      render={<a href={`/api/invoices/${r.id}/pdf?etims=1`} onClick={() => window.setTimeout(() => router.refresh(), 1500)} />}
                      variant="ghost"
                      size="sm"
                      className="h-9 sm:h-7"
                      aria-label={`Download ${r.invoiceNumber}`}
                    >
                      <Download aria-hidden="true" />
                      <span className="hidden sm:inline">PDF</span>
                    </Button>
                  )}
                  {(tab === 'signed' || tab === 'docs') && (
                    <Button
                      nativeButton={false}
                      render={<Link href={`/dashboard/invoices/${r.id}`} />}
                      variant="ghost"
                      size="sm"
                      className="h-9 sm:h-7"
                    >
                      <FileUp aria-hidden="true" />
                      <span className="hidden sm:inline">Upload</span>
                    </Button>
                  )}
                  {tab === 'ready' && (
                    <Button
                      nativeButton={false}
                      render={<Link href={`/dashboard/invoices/${r.id}?send=1`} />}
                      variant="ghost"
                      size="sm"
                      className="h-9 sm:h-7"
                    >
                      <Send aria-hidden="true" />
                      <span className="hidden sm:inline">Review</span>
                    </Button>
                  )}
                  <Link
                    href={`/dashboard/invoices/${r.id}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
                    aria-label={`Open ${r.invoiceNumber}`}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <EtimsBulkUpload
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        candidates={rows.filter((r) => r.tab === 'signed' || r.tab === 'submit').map((r) => ({ id: r.id, invoiceNumber: r.invoiceNumber, buyerName: r.buyerName, total: r.total }))}
      />

      <Dialog
        open={sendResult !== null}
        onOpenChange={(o) => !o && setSendResult(null)}
        size="md"
        title={sendResult?.message ?? ''}
        footer={
          <Button type="button" className="h-10" onClick={() => setSendResult(null)}>
            Done
          </Button>
        }
      >
        <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border">
          {sendResult?.results.map((r) => (
            <li key={r.invoiceId} className="flex items-start gap-3 px-3 py-2.5 text-sm">
              {r.ok ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
              )}
              <div className="min-w-0">
                <Link href={`/dashboard/invoices/${r.invoiceId}`} className="font-medium hover:underline">
                  {r.invoiceNumber}
                </Link>
                <p className="text-xs text-muted-foreground">{r.message}</p>
              </div>
            </li>
          ))}
        </ul>
      </Dialog>
    </div>
  )
}

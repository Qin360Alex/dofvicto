'use client'

import { useActionState, useEffect, useMemo, useRef, useState } from 'react'
import { CheckCircle2, Eye, Loader2, Mail, Save, Sparkles, Store } from 'lucide-react'
import { toast } from 'sonner'
import { saveBillingProfile, type BillingActionState } from '@/app/actions/billing'
import {
  BILLING_PRESETS,
  DOCUMENT_KIND_INFO,
  REQUIRABLE_DOCUMENT_KINDS,
  renderTemplate,
  TEMPLATE_PLACEHOLDERS,
  type BillingProfile,
  type DocumentKind,
} from '@/lib/billing-types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { SwitchField } from '@/components/ui/switch-field'
import { FormActions } from '@/components/dashboard/form-actions'
import { SELECT_CLASS } from '@/components/dashboard/form-styles'
import { cn } from '@/lib/utils'

const initial: BillingActionState = { success: false, message: '' }
const TERMS = [0, 7, 14, 21, 30, 45, 60, 90]

function Section({ title, description, children, guideId }: { title: string; description?: string; children: React.ReactNode; guideId?: string }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5" data-guide={guideId}>
      <h3 className="font-semibold">{title}</h3>
      {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  )
}

export function BillingProfileForm({
  customerId,
  buyerName,
  companyName,
  profile,
}: {
  customerId: number
  buyerName: string
  companyName: string
  profile: BillingProfile
}) {
  const action = saveBillingProfile.bind(null, customerId)
  const [state, formAction, pending] = useActionState(action, initial)
  const [required, setRequired] = useState<Set<DocumentKind>>(new Set(profile.requiredDocs))
  const [attachPdf, setAttachPdf] = useState(profile.attachSystemPdf)
  const [subject, setSubject] = useState(profile.subjectTemplate)
  const [body, setBody] = useState(profile.bodyTemplate)
  const [contactName, setContactName] = useState(profile.contactName)
  const [terms, setTerms] = useState(profile.paymentTermsDays)
  const [autoSend, setAutoSend] = useState(profile.autoSend)
  const [toEmails, setToEmails] = useState(profile.toEmails)
  const [ccEmails, setCcEmails] = useState(profile.ccEmails)
  const [overdue, setOverdue] = useState(profile.overdueReminders)
  const [notes, setNotes] = useState(profile.notes)
  const [activePreset, setActivePreset] = useState<string | null>(null)
  const lastFocused = useRef<'subject' | 'body'>('body')
  const subjectRef = useRef<HTMLInputElement>(null)
  const bodyRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (!state.message) return
    if (state.success) toast.success(state.message)
    else toast.error(state.message)
  }, [state])

  const sample = useMemo(() => {
    const values: Record<string, string> = {}
    for (const p of TEMPLATE_PLACEHOLDERS) values[p.key] = p.example
    values.buyerName = buyerName
    values.companyName = companyName
    values.contactName = contactName || 'Accounts team'
    return values
  }, [buyerName, companyName, contactName])

  function applyPreset(id: string) {
    const preset = BILLING_PRESETS.find((p) => p.id === id)
    if (!preset) return
    if (preset.values.requiredDocs) setRequired(new Set(preset.values.requiredDocs))
    if (preset.values.attachSystemPdf !== undefined) setAttachPdf(preset.values.attachSystemPdf)
    if (preset.values.subjectTemplate) setSubject(preset.values.subjectTemplate)
    if (preset.values.bodyTemplate) setBody(preset.values.bodyTemplate)
    setActivePreset(id)
    toast.message(`“${preset.label}” applied — review and save.`)
  }

  function toggleDoc(kind: DocumentKind) {
    setActivePreset(null)
    setRequired((prev) => {
      const next = new Set(prev)
      if (next.has(kind)) next.delete(kind)
      else next.add(kind)
      return next
    })
  }

  function insertPlaceholder(key: string) {
    const token = `{${key}}`
    if (lastFocused.current === 'subject' && subjectRef.current) {
      const el = subjectRef.current
      const start = el.selectionStart ?? subject.length
      const end = el.selectionEnd ?? subject.length
      const next = subject.slice(0, start) + token + subject.slice(end)
      setSubject(next)
      requestAnimationFrame(() => {
        el.focus()
        el.setSelectionRange(start + token.length, start + token.length)
      })
    } else if (bodyRef.current) {
      const el = bodyRef.current
      const start = el.selectionStart ?? body.length
      const end = el.selectionEnd ?? body.length
      const next = body.slice(0, start) + token + body.slice(end)
      setBody(next)
      requestAnimationFrame(() => {
        el.focus()
        el.setSelectionRange(start + token.length, start + token.length)
      })
    }
  }

  return (
    <form action={formAction} className="space-y-5">
      <Section
        title="Start from a template"
        description="Pick the setup closest to this buyer — then adjust anything below."
        guideId="billing-presets"
      >
        <div className="grid gap-2 sm:grid-cols-2">
          {BILLING_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p.id)}
              className={cn(
                'flex min-h-16 items-start gap-3 rounded-xl border px-3.5 py-3 text-left outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50',
                activePreset === p.id ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40 hover:bg-muted/30',
              )}
            >
              <span className="sec-tile mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg">
                {p.id.startsWith('supermarket') ? <Store className="h-4 w-4" aria-hidden="true" /> : <Sparkles className="h-4 w-4" aria-hidden="true" />}
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-medium">{p.label}</span>
                <span className="block text-xs text-muted-foreground">{p.description}</span>
              </span>
            </button>
          ))}
        </div>
      </Section>

      <Section title="Who receives invoices" description={`The accounts / payables mailbox at ${buyerName}.`} guideId="billing-recipients">
        <div className="space-y-1.5">
          <Label htmlFor="contactName">Greeting name</Label>
          <Input
            id="contactName"
            name="contactName"
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            placeholder="e.g. Accounts Payable team"
            maxLength={120}
          />
          <p className="text-xs text-muted-foreground">Used in “Dear …”. Leave blank for “Accounts team”.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="toEmails">To</Label>
            <Textarea
              id="toEmails"
              name="toEmails"
              rows={2}
              value={toEmails}
              onChange={(e) => setToEmails(e.target.value)}
              placeholder="invoices@buyer.co.ke"
              aria-invalid={state.field === 'toEmails' || undefined}
              className="min-h-16"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ccEmails">Cc</Label>
            <Textarea
              id="ccEmails"
              name="ccEmails"
              rows={2}
              value={ccEmails}
              onChange={(e) => setCcEmails(e.target.value)}
              placeholder="buyer.contact@buyer.co.ke"
              aria-invalid={state.field === 'ccEmails' || undefined}
              className="min-h-16"
            />
          </div>
        </div>
        <p className="-mt-2 text-xs text-muted-foreground">Several addresses? Separate with commas or new lines.</p>
      </Section>

      <Section
        title="Documents they need with every invoice"
        description="Sending warns you if any of these are missing. Auto-send waits until all are attached."
        guideId="billing-required-docs"
      >
        <div className="grid gap-2 sm:grid-cols-2">
          {REQUIRABLE_DOCUMENT_KINDS.map((kind) => {
            const on = required.has(kind)
            const info = DOCUMENT_KIND_INFO[kind]
            return (
              <label
                key={kind}
                className={cn(
                  'flex min-h-14 cursor-pointer items-start gap-3 rounded-xl border px-3.5 py-3 transition-colors has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50',
                  on ? 'border-primary/50 bg-primary/[0.04]' : 'border-border hover:bg-muted/30',
                )}
              >
                <input
                  type="checkbox"
                  name="requiredDocs"
                  value={kind}
                  checked={on}
                  onChange={() => toggleDoc(kind)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-primary"
                />
                <span className="min-w-0">
                  <span className="block text-sm font-medium">{info.label}</span>
                  <span className="block text-xs text-muted-foreground">{info.hint}</span>
                </span>
              </label>
            )
          })}
        </div>
        {!required.has('etims_invoice') && (
          <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-950">
            DOFVICTO is VAT-registered — buyers normally need the KRA-signed eTIMS invoice. Only untick it for buyers who don’t.
          </p>
        )}
        <SwitchField
          name="attachSystemPdf"
          checked={attachPdf}
          onChange={setAttachPdf}
          label="Also attach our own invoice PDF"
          description="Adds DOFVICTO’s branded PDF next to the eTIMS copy. Always attached automatically when there is no eTIMS copy."
        />
      </Section>

      <Section title="Email wording" description="Tap a field below to insert it where your cursor is." guideId="billing-template">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Insert a field">
          {TEMPLATE_PLACEHOLDERS.map((p) => (
            <button
              key={p.key}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => insertPlaceholder(p.key)}
              className="inline-flex h-8 items-center rounded-full border border-border bg-muted/40 px-2.5 text-xs font-medium text-muted-foreground outline-none hover:border-primary/40 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
              title={`e.g. ${p.example}`}
            >
              {p.label}
            </button>
          ))}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="subjectTemplate">Subject</Label>
          <Input
            ref={subjectRef}
            id="subjectTemplate"
            name="subjectTemplate"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            onFocus={() => (lastFocused.current = 'subject')}
            maxLength={250}
            aria-invalid={state.field === 'subjectTemplate' || state.field === 'templates' || undefined}
            className="font-mono text-[13px]"
          />
          <p className="text-xs text-muted-foreground">
            Parts separated by “|” are dropped when their field is empty (e.g. no LPO → no “LPO …”).
          </p>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="bodyTemplate">Message</Label>
          <Textarea
            ref={bodyRef}
            id="bodyTemplate"
            name="bodyTemplate"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            onFocus={() => (lastFocused.current = 'body')}
            rows={11}
            aria-invalid={state.field === 'templates' || undefined}
            className="font-mono text-[13px] leading-relaxed"
          />
          <p className="text-xs text-muted-foreground">Lines whose field is empty are left out automatically.</p>
        </div>

        <div className="overflow-hidden rounded-xl border border-border bg-muted/20">
          <p className="flex items-center gap-1.5 border-b border-border px-3.5 py-2 text-xs font-medium text-muted-foreground">
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            Preview with sample values
          </p>
          <div className="space-y-2 px-3.5 py-3 text-sm">
            <p className="flex items-start gap-2">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <span className="font-medium">{renderTemplate(subject, sample, 'subject') || <em className="text-destructive">Empty subject</em>}</span>
            </p>
            <p className="whitespace-pre-line text-muted-foreground">{renderTemplate(body, sample, 'body')}</p>
          </div>
        </div>
      </Section>

      <Section title="Payment terms & automation" guideId="billing-automation">
        <div className="space-y-1.5">
          <Label htmlFor="paymentTermsDays">Payment terms</Label>
          <select
            id="paymentTermsDays"
            name="paymentTermsDays"
            className={SELECT_CLASS}
            value={terms}
            onChange={(e) => setTerms(Number(e.target.value))}
          >
            {(TERMS.includes(terms) ? TERMS : [...TERMS, terms].sort((a, b) => a - b)).map((d) => (
              <option key={d} value={d}>
                {d === 0 ? 'Pay on delivery (cash / M-Pesa)' : `${d} days from invoice date`}
              </option>
            ))}
          </select>
          <p className="text-xs text-muted-foreground">Sets the due date on new invoices for this buyer.</p>
        </div>
        <SwitchField
          name="autoSend"
          checked={autoSend}
          onChange={setAutoSend}
          label="Send automatically when complete"
          description="As soon as the signed eTIMS invoice and every required document are uploaded, the invoice is emailed with this setup — no extra click."
        />
        <SwitchField
          name="overdueReminders"
          checked={overdue}
          onChange={setOverdue}
          label="Polite overdue reminders"
          description="If an invoice passes its due date unpaid, email a reminder (at most once a week)."
        />
        <div className="space-y-1.5">
          <Label htmlFor="notes">Internal notes</Label>
          <Textarea
            id="notes"
            name="notes"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. Naivas pays on the 15th · invoices must be received within 3 days of delivery"
          />
        </div>
      </Section>

      <FormActions>
        <Button type="submit" className="h-10" disabled={pending}>
          {pending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Save aria-hidden="true" />}
          {pending ? 'Saving…' : 'Save billing setup'}
        </Button>
        {state.success && !pending && (
          <span className="inline-flex items-center gap-1.5 text-sm text-emerald-700" role="status">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Saved
          </span>
        )}
      </FormActions>
    </form>
  )
}

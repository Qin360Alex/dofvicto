'use client'

import { useActionState, useEffect } from 'react'
import { Building2, Landmark, Loader2, Percent, Receipt, Save, ShieldCheck, Smartphone } from 'lucide-react'
import { toast } from 'sonner'
import { saveAppSettings, type SettingsActionState } from '@/app/actions/settings'
import type { AppSettings } from '@/lib/settings-types'
import { TAX_CODE_INFO, TAX_CODES } from '@/lib/tax'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { SwitchField } from '@/components/ui/switch-field'
import { FormActions } from '@/components/dashboard/form-actions'
import { SELECT_CLASS } from '@/components/dashboard/form-styles'

const initial: SettingsActionState = { success: false, message: '' }

function Section({
  icon: Icon,
  title,
  description,
  children,
  guideId,
}: {
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>
  title: string
  description?: string
  children: React.ReactNode
  guideId?: string
}) {
  return (
    <section className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5" data-guide={guideId}>
      <div className="flex items-start gap-3">
        <span className="sec-tile flex h-9 w-9 shrink-0 items-center justify-center rounded-xl">
          <Icon className="h-4.5 w-4.5" aria-hidden={true} />
        </span>
        <div className="min-w-0">
          <h3 className="font-semibold leading-tight">{title}</h3>
          {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
        </div>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">{children}</div>
    </section>
  )
}

function Field({
  id,
  label,
  hint,
  full,
  invalid,
  ...props
}: React.ComponentProps<typeof Input> & { id: string; label: string; hint?: string; full?: boolean; invalid?: boolean }) {
  return (
    <div className={full ? 'space-y-1.5 sm:col-span-2' : 'space-y-1.5'}>
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} name={id} aria-invalid={invalid || undefined} {...props} />
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}

export function SettingsForm({ settings }: { settings: AppSettings }) {
  const [state, action, pending] = useActionState(saveAppSettings, initial)
  const b = settings.business
  const p = settings.payment

  useEffect(() => {
    if (!state.message) return
    if (state.success) toast.success(state.message)
    else toast.error(state.message)
  }, [state])

  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="sections" value="business,tax,payment,invoice" />

      <Section icon={Building2} title="Business details" description="Printed on every invoice, delivery note and invoice email." guideId="settings-business">
        <Field id="legalName" label="Registered business name *" defaultValue={b.legalName} required invalid={state.field === 'legalName'} />
        <Field id="tradingName" label="Trading name" defaultValue={b.tradingName} hint="Shown as the big name on documents." />
        <Field
          id="kraPin"
          label="Company KRA PIN"
          defaultValue={b.kraPin}
          placeholder="P051234567X"
          className="font-mono uppercase"
          autoCapitalize="characters"
          spellCheck={false}
          invalid={state.field === 'kraPin'}
          hint="Must match the PIN registered in your eTIMS client."
        />
        <Field id="businessPhone" label="Phone" type="tel" defaultValue={b.phone} />
        <Field id="businessEmail" label="Email" type="email" defaultValue={b.email} invalid={state.field === 'businessEmail'} />
        <Field id="website" label="Website" defaultValue={b.website} placeholder="dofvicto.co.ke" />
        <Field id="physicalAddress" label="Physical address" defaultValue={b.physicalAddress} full />
        <Field id="postalAddress" label="Postal address" defaultValue={b.postalAddress} placeholder="P.O. Box …" full />
      </Section>

      <Section
        icon={Percent}
        title="VAT & eTIMS tax types"
        description="Each product can override this in Products. The tax type is frozen on each invoice line when the invoice is created."
        guideId="settings-tax"
      >
        <div className="space-y-1.5">
          <Label htmlFor="defaultTaxCode">Default tax type for products</Label>
          <select id="defaultTaxCode" name="defaultTaxCode" defaultValue={settings.tax.defaultTaxCode} className={SELECT_CLASS}>
            {TAX_CODES.map((c) => (
              <option key={c} value={c}>
                {TAX_CODE_INFO[c].label}
              </option>
            ))}
          </select>
          <p className="text-xs text-muted-foreground">Most unprocessed fresh produce is exempt (A). Confirm with your accountant.</p>
        </div>
        <div className="sm:pt-6">
          <SwitchField
            name="pricesIncludeVat"
            defaultChecked={settings.tax.pricesIncludeVat}
            label="Prices already include VAT"
            description="On: VAT is carved out of the price (totals unchanged). Off: VAT is added on top."
          />
        </div>
      </Section>

      <Section icon={Smartphone} title="M-Pesa" description="Shown under “How to pay” on invoices and emails." guideId="settings-payment">
        <Field id="mpesaPaybill" label="Paybill number" defaultValue={p.mpesaPaybill} inputMode="numeric" placeholder="e.g. 247247" invalid={state.field === 'mpesaPaybill'} />
        <Field id="mpesaAccount" label="Paybill account" defaultValue={p.mpesaAccount} placeholder="e.g. DOFVICTO or invoice no." />
        <Field id="mpesaTill" label="Till number (Buy Goods)" defaultValue={p.mpesaTill} inputMode="numeric" invalid={state.field === 'mpesaTill'} />
      </Section>

      <Section icon={Landmark} title="Bank transfer">
        <Field id="bankName" label="Bank" defaultValue={p.bankName} placeholder="e.g. KCB" />
        <Field id="bankBranch" label="Branch" defaultValue={p.bankBranch} />
        <Field id="bankAccountName" label="Account name" defaultValue={p.bankAccountName} />
        <Field id="bankAccountNumber" label="Account number" defaultValue={p.bankAccountNumber} inputMode="numeric" />
      </Section>

      <Section icon={Receipt} title="Invoice footer">
        <Field id="footerNote" label="Thank-you line" defaultValue={settings.invoice.footerNote} maxLength={160} full />
      </Section>

      <Section icon={ShieldCheck} title="eTIMS client" description="Saves typing when you upload signed invoices." guideId="settings-etims">
        <Field
          id="cuSerial"
          label="Control unit (CU) serial number"
          defaultValue={settings.etims.cuSerial}
          placeholder="As printed on eTIMS invoices"
          hint="Pre-fills the CU serial for every upload."
          full
        />
      </Section>

      <FormActions>
        <Button type="submit" className="h-10" disabled={pending}>
          {pending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Save aria-hidden="true" />}
          {pending ? 'Saving…' : 'Save settings'}
        </Button>
      </FormActions>
    </form>
  )
}

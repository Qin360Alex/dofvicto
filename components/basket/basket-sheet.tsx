'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Dialog } from '@base-ui/react/dialog'
import { CheckCircle2, Loader2, ShoppingBasket, X } from 'lucide-react'
import { toast } from 'sonner'
import { useBasket } from '@/components/basket/basket-provider'
import { QtyStepper } from '@/components/basket/qty-stepper'
import { WhatsAppIcon } from '@/components/icons/whatsapp-icon'
import { submitBasketOrder } from '@/app/actions/basket'
import { whatsappHref } from '@/lib/contact-links'
import { BASKET_LIMITS, basketBuyerTypes, buildOrderMessage, isValidPhone } from '@/lib/basket'
import { PRODUCT_PLACEHOLDER } from '@/lib/product-image'
import { cn } from '@/lib/utils'

type Errors = { name?: string; phone?: string }

/** Opens WhatsApp in a new tab; falls back to same-tab navigation if the popup is blocked. */
function openWhatsApp(href: string): boolean {
  const win = window.open(href, '_blank')
  if (win) {
    win.opener = null
    return true
  }
  return false
}

const inputClass =
  'h-11 w-full rounded-xl border border-input bg-background px-3 text-base outline-none transition-colors placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40 sm:text-sm'

export function BasketSheet() {
  const basket = useBasket()
  const { items, buyer, setBuyer, isOpen, setOpen } = basket
  const [notes, setNotes] = useState('')
  const [honeypot, setHoneypot] = useState('')
  const [errors, setErrors] = useState<Errors>({})
  const [pending, setPending] = useState(false)
  const [sentLink, setSentLink] = useState<string | null>(null)

  const message = buildOrderMessage({
    items,
    name: buyer.name,
    buyerType: buyer.buyerType,
    area: buyer.area,
    notes,
  })
  const waLink = whatsappHref(message)

  function handleOpenChange(open: boolean) {
    setOpen(open)
    if (!open && sentLink) {
      // Reset the confirmation once the visitor has seen it.
      setSentLink(null)
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (pending || items.length === 0) return

    const nextErrors: Errors = {}
    if (!buyer.name.trim()) nextErrors.name = 'Add your name'
    if (!isValidPhone(buyer.phone)) nextErrors.phone = 'Add a valid phone number'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setPending(true)
    const link = waLink
    const request = submitBasketOrder({
      name: buyer.name,
      phone: buyer.phone,
      buyerType: buyer.buyerType,
      area: buyer.area,
      notes,
      items: items.map((i) => ({ slug: i.slug, qty: i.qty })),
      website: honeypot,
    })

    // Open WhatsApp inside the click so browsers treat it as user-initiated.
    const opened = openWhatsApp(link)

    try {
      const result = await request
      if (!result.success) toast.error(result.message)
    } catch {
      toast.error('We could not save your order online. Your WhatsApp message still reaches our sales team.')
    } finally {
      setPending(false)
    }

    setSentLink(link)
    setNotes('')
    basket.clear()
    if (!opened) window.location.href = link
  }

  return (
    <Dialog.Root open={isOpen} onOpenChange={handleOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-[60] bg-foreground/40 backdrop-blur-[2px] transition-opacity duration-200 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
        <Dialog.Popup
          className={cn(
            'fixed z-[70] flex flex-col bg-background shadow-2xl outline-none transition-transform duration-300 ease-out',
            'inset-x-0 bottom-0 max-h-[92dvh] rounded-t-3xl data-[ending-style]:translate-y-full data-[starting-style]:translate-y-full',
            'sm:inset-y-0 sm:left-auto sm:right-0 sm:max-h-none sm:w-[440px] sm:rounded-none sm:rounded-l-3xl',
            'sm:data-[ending-style]:translate-x-full sm:data-[ending-style]:translate-y-0 sm:data-[starting-style]:translate-x-full sm:data-[starting-style]:translate-y-0',
          )}
        >
          <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
            <div>
              <Dialog.Title className="font-heading text-xl font-semibold text-foreground">Your order list</Dialog.Title>
              <Dialog.Description className="text-xs text-muted-foreground">
                No payment now — we confirm price &amp; delivery on WhatsApp.
              </Dialog.Description>
            </div>
            <Dialog.Close
              className="flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label="Close basket"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </Dialog.Close>
          </div>

          {sentLink ? (
            <SentState link={sentLink} onDone={() => handleOpenChange(false)} />
          ) : items.length === 0 ? (
            <EmptyState onBrowse={() => handleOpenChange(false)} />
          ) : (
            <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col" noValidate>
              <div className="min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain px-5 py-5">
                <ul className="space-y-3" aria-label="Items in your list">
                  {items.map((item) => (
                    <li key={item.slug} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-2.5">
                      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-white">
                        <Image
                          src={item.imageUrl || PRODUCT_PLACEHOLDER}
                          alt=""
                          fill
                          sizes="56px"
                          className="object-contain p-1"
                        />
                      </div>
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <p className="truncate text-sm font-semibold text-foreground">{item.name}</p>
                        <QtyStepper
                          value={item.qty}
                          unit={item.unit}
                          label={item.name}
                          size="sm"
                          onChange={(qty) => basket.setQty(item.slug, qty)}
                          onRemove={() => basket.removeItem(item.slug)}
                          className="w-40"
                        />
                      </div>
                    </li>
                  ))}
                </ul>

                <fieldset className="space-y-2">
                  <legend className="mb-2 text-sm font-semibold text-foreground">Buying for</legend>
                  <div className="grid grid-cols-3 gap-2">
                    {basketBuyerTypes.map((type) => {
                      const active = buyer.buyerType === type.value
                      return (
                        <label
                          key={type.value}
                          className={cn(
                            'flex cursor-pointer flex-col items-center justify-center rounded-xl border px-2 py-2.5 text-center text-xs font-medium transition-colors',
                            'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring',
                            active
                              ? 'border-primary bg-primary text-primary-foreground'
                              : 'border-border bg-background text-foreground hover:border-primary/40',
                          )}
                        >
                          <input
                            type="radio"
                            name="buyerType"
                            value={type.value}
                            checked={active}
                            onChange={() => setBuyer({ buyerType: type.value })}
                            className="sr-only"
                          />
                          {type.label}
                        </label>
                      )
                    })}
                  </div>
                </fieldset>

                <div className="grid gap-3">
                  <Field label="Your name" htmlFor="basket-name" error={errors.name}>
                    <input
                      id="basket-name"
                      autoComplete="name"
                      value={buyer.name}
                      maxLength={BASKET_LIMITS.nameMax}
                      onChange={(e) => {
                        setBuyer({ name: e.target.value })
                        if (errors.name) setErrors((p) => ({ ...p, name: undefined }))
                      }}
                      aria-invalid={Boolean(errors.name)}
                      className={inputClass}
                      placeholder="Name or business name"
                    />
                  </Field>
                  <Field label="Phone / WhatsApp" htmlFor="basket-phone" error={errors.phone}>
                    <input
                      id="basket-phone"
                      type="tel"
                      autoComplete="tel"
                      inputMode="tel"
                      value={buyer.phone}
                      maxLength={BASKET_LIMITS.phoneMax}
                      onChange={(e) => {
                        setBuyer({ phone: e.target.value })
                        if (errors.phone) setErrors((p) => ({ ...p, phone: undefined }))
                      }}
                      aria-invalid={Boolean(errors.phone)}
                      className={inputClass}
                      placeholder="+254 7…"
                    />
                  </Field>
                  <Field label="Deliver to (optional)" htmlFor="basket-area">
                    <input
                      id="basket-area"
                      autoComplete="address-level2"
                      value={buyer.area}
                      maxLength={BASKET_LIMITS.areaMax}
                      onChange={(e) => setBuyer({ area: e.target.value })}
                      className={inputClass}
                      placeholder="Area, town or store branch"
                    />
                  </Field>
                  <Field label="Notes (optional)" htmlFor="basket-notes">
                    <textarea
                      id="basket-notes"
                      rows={2}
                      value={notes}
                      maxLength={BASKET_LIMITS.notesMax}
                      onChange={(e) => setNotes(e.target.value)}
                      className={cn(inputClass, 'h-auto min-h-[4.5rem] py-2.5')}
                      placeholder="Delivery day, grade, weekly supply…"
                    />
                  </Field>
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="basket-website">Website</label>
                    <input
                      id="basket-website"
                      tabIndex={-1}
                      autoComplete="off"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2 border-t border-border bg-background px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4">
                <button
                  type="submit"
                  disabled={pending}
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 text-base font-semibold text-white transition-colors hover:bg-[#1fb857] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2 disabled:opacity-70"
                >
                  {pending ? (
                    <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                  ) : (
                    <WhatsAppIcon className="h-5 w-5" />
                  )}
                  Send order on WhatsApp
                </button>
                <a
                  href={waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-center text-xs font-medium text-muted-foreground underline-offset-4 hover:text-primary hover:underline"
                >
                  Skip details — just open WhatsApp
                </a>
              </div>
            </form>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

function Field({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string
  htmlFor: string
  error?: string
  children: React.ReactNode
}) {
  return (
    <div className="grid gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium text-foreground">
        {label}
      </label>
      {children}
      {error && (
        <p className="text-xs font-medium text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

function EmptyState({ onBrowse }: { onBrowse: () => void }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-16 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary text-primary">
        <ShoppingBasket className="h-8 w-8" aria-hidden="true" />
      </span>
      <div>
        <p className="font-heading text-lg font-semibold text-foreground">Your list is empty</p>
        <p className="mt-1 text-sm text-muted-foreground">Tap “Ask &amp; order” on any product to add it.</p>
      </div>
      <Link
        href="/produce"
        onClick={onBrowse}
        className="inline-flex h-11 items-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
      >
        Browse produce
      </Link>
    </div>
  )
}

function SentState({ link, onDone }: { link: string; onDone: () => void }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-16 text-center">
      <CheckCircle2 className="h-14 w-14 text-accent" aria-hidden="true" />
      <div>
        <p className="font-heading text-xl font-semibold text-foreground">Order sent to our team</p>
        <p className="mx-auto mt-1 max-w-xs text-sm text-muted-foreground">
          Press send in WhatsApp if you haven’t yet. We’ll reply with price and delivery.
        </p>
      </div>
      <a
        href={link}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex h-11 items-center gap-2 rounded-full bg-[#25D366] px-6 text-sm font-semibold text-white hover:bg-[#1fb857]"
      >
        <WhatsAppIcon className="h-4 w-4" />
        Open WhatsApp again
      </a>
      <button type="button" onClick={onDone} className="text-sm font-medium text-primary hover:underline">
        Keep shopping
      </button>
    </div>
  )
}

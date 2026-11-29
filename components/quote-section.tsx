"use client"

import { useActionState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { useFormStatus } from "react-dom"
import { MessageCircle, Send } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { submitQuote, type QuoteState } from "@/app/actions/quote"
import { contact } from "@/lib/produce"
import { hasSecondaryPhone, telHref, whatsappHref } from "@/lib/contact-links"
import { buyerSegmentOptions, type BuyerSegment } from "@/lib/site-contact"

type ProductOption = { id: number; name: string; slug: string }

const initialState: QuoteState = { success: false, message: "" }

function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" size="lg" className="h-12 w-full rounded-full text-base" disabled={pending}>
      <Send className="h-4 w-4" aria-hidden="true" />
      {pending ? "Sending..." : "Send Request"}
    </Button>
  )
}

export function QuoteSection({
  products,
  defaultProduct = '',
  defaultSegment = '',
  embedded = false,
}: {
  products: ProductOption[]
  defaultProduct?: string
  defaultSegment?: string
  embedded?: boolean
}) {
  const router = useRouter()
  const [state, formAction] = useActionState(submitQuote, initialState)
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (!state.message) return

    if (state.success) {
      if (state.redirectTo) {
        router.push(state.redirectTo)
        return
      }
      toast.success(state.message)
      formRef.current?.reset()
    } else {
      toast.error(state.message)
    }
  }, [state, router])

  const waLink = whatsappHref("Hello DOFVICTO, I would like to request a quote for fresh produce.")

  const matchedProduct =
    defaultProduct &&
    (products.find((p) => p.name.toLowerCase() === defaultProduct.toLowerCase())?.name ??
      defaultProduct)

  const validSegment = buyerSegmentOptions.some((o) => o.value === defaultSegment)
    ? (defaultSegment as BuyerSegment)
    : ''

  const form = (
          <form ref={formRef} action={formAction} className="rounded-2xl border border-border bg-card p-5 sm:p-8">
            <div className="grid gap-5">
              <div className="grid gap-2">
                <Label htmlFor="segment">I&apos;m buying for *</Label>
                <select
                  id="segment"
                  name="segment"
                  required
                  defaultValue={validSegment}
                  className="flex h-11 w-full rounded-lg border border-input bg-transparent px-3 py-1 text-base shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring md:h-9 md:text-sm"
                >
                  <option value="" disabled>
                    Select buyer type
                  </option>
                  {buyerSegmentOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label} — {opt.description}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="name">Full name *</Label>
                  <Input className="h-11 md:h-9" id="name" name="name" placeholder="Jane Wanjiru" required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="phone">Phone number *</Label>
                  <Input className="h-11 md:h-9" id="phone" name="phone" type="tel" placeholder="+254 7..." required />
                </div>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="email">Email (optional)</Label>
                <Input className="h-11 md:h-9" id="email" name="email" type="email" placeholder="you@example.com" />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="product">Produce of interest</Label>
                <select
                  id="product"
                  name="product"
                  key={matchedProduct || 'empty'}
                  className="flex h-11 w-full rounded-lg border border-input bg-transparent px-3 py-1 text-base shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring md:h-9 md:text-sm"
                  defaultValue={matchedProduct || ''}
                >
                  <option value="" disabled>
                    Select produce
                  </option>
                  {products.map((item) => (
                    <option key={item.id} value={item.name}>
                      {item.name}
                    </option>
                  ))}
                  <option value="Mixed / Other">Mixed / Other</option>
                </select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="message">Details (volumes, destination, timing)</Label>
                <Textarea
                  id="message"
                  name="message"
                  rows={4}
                  placeholder="e.g. 200kg yellow passion fruit weekly for export to UAE"
                />
              </div>

              <SubmitButton />
            </div>
          </form>
  )

  if (embedded) {
    return form
  }

  return (
    <section id="quote" className="scroll-mt-20 bg-secondary/40">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-24">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr]">
          <div className="space-y-6">
            <span className="text-sm font-semibold uppercase tracking-wider text-accent">Get in touch</span>
            <h2 className="font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl text-balance">
              Request a quotation
            </h2>
            <p className="max-w-md leading-relaxed text-muted-foreground text-pretty">
              Tell us who you are buying for and what you need. We supply retail, wholesale and export with delivery
              available at a fee.
            </p>

            <div className="space-y-3 rounded-2xl border border-border bg-card p-5">
              <p className="text-sm font-medium text-foreground">Prefer to chat instantly?</p>
              <Button
                nativeButton={false}
                render={
                  <a href={waLink} target="_blank" rel="noopener noreferrer" />
                }
                variant="outline"
                className="w-full justify-center bg-transparent"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Message us on WhatsApp
              </Button>
              <div className="grid gap-1 pt-1 text-sm text-muted-foreground">
                <a className="hover:text-primary" href={telHref(contact.phonePrimary)}>
                  {contact.phonePrimary}
                </a>
                {hasSecondaryPhone() && contact.phoneSecondary && (
                  <a className="hover:text-primary" href={telHref(contact.phoneSecondary)}>
                    {contact.phoneSecondary}
                  </a>
                )}
              </div>
            </div>
          </div>

          {form}
        </div>
      </div>
    </section>
  )
}

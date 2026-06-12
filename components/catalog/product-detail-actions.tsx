'use client'

import Link from 'next/link'
import { MessageCircle, FileText } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { contact } from '@/lib/produce'

type ProductDetailActionsProps = {
  productName: string
  inStock: boolean
}

export function ProductDetailActions({ productName, inStock }: ProductDetailActionsProps) {
  const quoteHref = `/contact?product=${encodeURIComponent(productName)}`
  const whatsappText = inStock
    ? `Hello DOFVICTO, I'm interested in ${productName}. Please share pricing and availability.`
    : `Hello DOFVICTO, I'm interested in ${productName}. Is it available soon? Please advise.`
  const whatsappHref = `https://wa.me/${contact.whatsappPrimary}?text=${encodeURIComponent(whatsappText)}`

  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <Button size="lg" className="flex-1" nativeButton={false} render={<Link href={quoteHref} />}>
        <FileText className="h-4 w-4" aria-hidden="true" />
        Request a quote
      </Button>
      <Button
        size="lg"
        variant="outline"
        className="flex-1"
        nativeButton={false}
        render={
          <a href={whatsappHref} target="_blank" rel="noopener noreferrer" />
        }
      >
        <MessageCircle className="h-4 w-4" aria-hidden="true" />
        WhatsApp enquiry
      </Button>
    </div>
  )
}

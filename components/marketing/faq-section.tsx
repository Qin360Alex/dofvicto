'use client'

import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import type { FaqItem } from '@/lib/content/faq'
import { cn } from '@/lib/utils'

export function FaqSection({
  items,
  className,
}: {
  items: FaqItem[]
  className?: string
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  return (
    <div className={cn('space-y-3', className)}>
      {items.map((item, index) => {
        const isOpen = openIndex === index
        return (
          <div
            key={item.question}
            className={cn(
              'overflow-hidden rounded-2xl border transition-colors',
              isOpen ? 'border-accent/30 bg-card shadow-sm' : 'border-border bg-card/50',
            )}
          >
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : index)}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
              aria-expanded={isOpen}
            >
              <span className="font-heading text-base font-semibold text-foreground">{item.question}</span>
              <ChevronDown
                className={cn(
                  'h-5 w-5 shrink-0 text-muted-foreground transition-transform',
                  isOpen && 'rotate-180 text-primary',
                )}
                aria-hidden="true"
              />
            </button>
            {isOpen && (
              <div className="border-t border-border/60 px-5 pb-4 pt-1">
                <p className="text-sm leading-relaxed text-muted-foreground">{item.answer}</p>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

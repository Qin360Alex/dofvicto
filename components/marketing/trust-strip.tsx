import { Clock, Leaf, PackageCheck, Truck } from 'lucide-react'
import { siteContact } from '@/lib/site-contact'
import { cn } from '@/lib/utils'

const points = [
  { icon: Leaf, label: 'Farm-direct', detail: 'Our farms & trusted growers' },
  { icon: PackageCheck, label: 'Shelf-ready grading', detail: 'Sorted for retail display' },
  { icon: Truck, label: 'Scheduled delivery', detail: siteContact.serviceArea },
  { icon: Clock, label: 'Fast replies', detail: 'Mon–Sat on WhatsApp' },
]

export function TrustStrip({ className }: { className?: string }) {
  return (
    <section className={cn('border-y border-border/70 bg-card', className)} aria-label="Why buy from DOFVICTO">
      <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-x-4 gap-y-5 px-4 py-6 sm:px-6 lg:grid-cols-4">
        {points.map((p) => (
          <li key={p.label} className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
              <p.icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-foreground">{p.label}</span>
              <span className="block truncate text-xs text-muted-foreground">{p.detail}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

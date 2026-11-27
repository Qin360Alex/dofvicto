import Link from 'next/link'
import { Building2, Globe2, ShoppingBag, ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'

const segments = [
  {
    href: '/retail',
    label: 'Home & retail',
    description: 'Fresh for your table or small shop',
    icon: ShoppingBag,
    accent: 'from-accent/15 to-primary/5',
  },
  {
    href: '/wholesale',
    label: 'Wholesale & B2B',
    description: 'Hotels, restaurants, supermarkets',
    icon: Building2,
    accent: 'from-primary/10 to-secondary/30',
  },
  {
    href: '/export',
    label: 'Export buyers',
    description: 'International grades & volumes',
    icon: Globe2,
    accent: 'from-secondary/40 to-accent/10',
  },
] as const

type SegmentChooserProps = {
  className?: string
  compact?: boolean
}

export function SegmentChooser({ className, compact }: SegmentChooserProps) {
  return (
    <div className={cn('space-y-3', className)}>
      {!compact && (
        <p className="text-sm font-medium text-muted-foreground">I&apos;m buying for…</p>
      )}
      <div className="grid gap-3 sm:grid-cols-3">
        {segments.map((seg) => (
          <Link
            key={seg.href}
            href={seg.href}
            className={cn(
              'group flex items-center gap-3 rounded-2xl border border-border bg-gradient-to-br p-4 transition-all',
              'hover:border-accent/40 hover:shadow-md hover:shadow-primary/5',
              seg.accent,
            )}
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-background/80 text-primary shadow-sm">
              <seg.icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-heading text-sm font-semibold text-foreground">{seg.label}</span>
              <span className="block text-xs text-muted-foreground line-clamp-1">{seg.description}</span>
            </span>
            <ArrowRight
              className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
              aria-hidden="true"
            />
          </Link>
        ))}
      </div>
    </div>
  )
}

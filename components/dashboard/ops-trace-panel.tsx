import Link from 'next/link'
import {
  BookOpen,
  FileText,
  Megaphone,
  Package,
  Receipt,
  ShoppingCart,
  Truck,
  User,
  Wallet,
} from 'lucide-react'
import type { JourneyStep, OpsTrace, TrailKind, TrailNode } from '@/lib/ops-trace'
import { cn } from '@/lib/utils'

const KIND_ICON: Record<TrailKind, typeof Receipt> = {
  lead: Megaphone,
  customer: User,
  quotation: FileText,
  order: ShoppingCart,
  delivery: Truck,
  invoice: Receipt,
  payment: Wallet,
  product: Package,
}

function JourneyStepper({ steps }: { steps: JourneyStep[] }) {
  const visible = steps.filter((s) => s.state !== 'na')
  if (visible.length === 0) return null

  return (
    <div className="overflow-x-auto pb-1">
      <ol className="flex min-w-[min(100%,640px)] items-start gap-0">
        {visible.map((step, index) => {
          const isLast = index === visible.length - 1
          const content = (
            <div className="flex flex-col items-center gap-1 px-1 text-center">
              <span
                className={cn(
                  'flex h-8 w-8 items-center justify-center rounded-full border-2 text-[10px] font-bold uppercase',
                  step.state === 'done' && 'border-accent bg-accent text-accent-foreground',
                  step.state === 'current' && 'border-primary bg-primary text-primary-foreground',
                  step.state === 'upcoming' && 'border-border bg-muted/50 text-muted-foreground',
                )}
              >
                {index + 1}
              </span>
              <span
                className={cn(
                  'max-w-[4.5rem] text-[10px] font-semibold leading-tight sm:max-w-[5.5rem] sm:text-xs',
                  step.state === 'upcoming' ? 'text-muted-foreground' : 'text-foreground',
                )}
              >
                {step.label}
              </span>
            </div>
          )

          return (
            <li key={step.key} className="flex flex-1 items-start">
              {step.href && step.state !== 'upcoming' ? (
                <Link href={step.href} className="rounded-lg transition-opacity hover:opacity-80">
                  {content}
                </Link>
              ) : (
                content
              )}
              {!isLast && (
                <div
                  className={cn(
                    'mt-4 h-0.5 min-w-[12px] flex-1',
                    step.state === 'done' ? 'bg-accent' : 'bg-border',
                  )}
                  aria-hidden="true"
                />
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}

function RelatedChip({ node }: { node: TrailNode }) {
  const Icon = KIND_ICON[node.kind] ?? BookOpen
  return (
    <Link
      href={node.href}
      className="inline-flex max-w-full items-center gap-2 rounded-full border border-border bg-background px-3 py-1.5 text-sm shadow-sm transition-colors hover:border-accent/40 hover:bg-accent/5"
    >
      <Icon className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
      <span className="truncate font-medium">{node.label}</span>
      {node.hint && <span className="hidden text-xs text-muted-foreground sm:inline">{node.hint}</span>}
    </Link>
  )
}

export function OpsTracePanel({ trace }: { trace: OpsTrace }) {
  const uniqRelated = trace.related.filter(
    (node, i, arr) => arr.findIndex((n) => n.kind === node.kind && n.id === node.id && n.href === node.href) === i,
  )

  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <div className="border-b border-border bg-muted/30 px-4 py-3 sm:px-5">
        <p className="text-sm font-semibold">{trace.title}</p>
        {trace.subtitle && <p className="mt-0.5 text-xs text-muted-foreground">{trace.subtitle}</p>}
      </div>
      <div className="space-y-4 px-4 py-4 sm:px-5">
        <JourneyStepper steps={trace.journey} />
        <div className="flex flex-wrap gap-2">
          {uniqRelated.map((node) => (
            <RelatedChip key={`${node.kind}-${node.id}-${node.href}`} node={node} />
          ))}
        </div>
        {trace.products.length > 0 && (
          <div className="rounded-xl border border-dashed border-border bg-muted/20 px-3 py-2">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Products on this sale
            </p>
            <div className="flex flex-wrap gap-2">
              {trace.products.map((p) => (
                <Link
                  key={p.id}
                  href={p.href}
                  className="text-sm text-accent underline-offset-2 hover:underline"
                >
                  {p.name}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
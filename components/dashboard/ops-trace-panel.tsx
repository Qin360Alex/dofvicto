import Link from 'next/link'
import {
  BookOpen,
  Check,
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
import type { Role } from '@/lib/roles'
import { canOpenTrail } from '@/lib/dashboard-access'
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

function JourneyStepper({ steps, role }: { steps: JourneyStep[]; role: Role }) {
  const visible = steps.filter((s) => s.state !== 'na')
  if (visible.length === 0) return null

  return (
    <ol className="flex items-start" aria-label="Sale journey">
      {visible.map((step, index) => {
        const isLast = index === visible.length - 1
        const linkable = Boolean(step.href) && step.state !== 'upcoming' && canOpenTrail(step.key, role)
        const content = (
          <span className="flex flex-col items-center gap-1 px-0.5 text-center">
            <span
              className={cn(
                'flex h-7 w-7 items-center justify-center rounded-full border-2 text-[10px] font-bold sm:h-8 sm:w-8',
                step.state === 'done' && 'border-primary bg-primary text-primary-foreground',
                step.state === 'current' && 'border-primary bg-card text-primary ring-4 ring-primary/10',
                step.state === 'upcoming' && 'border-border bg-muted/50 text-muted-foreground',
              )}
            >
              {step.state === 'done' ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : index + 1}
            </span>
            <span
              className={cn(
                'line-clamp-2 max-w-18 text-[10px] font-semibold leading-tight break-words sm:max-w-24 sm:text-xs',
                step.state === 'upcoming' ? 'text-muted-foreground' : 'text-foreground',
              )}
            >
              {step.label}
            </span>
            <span className="sr-only">
              {step.state === 'done' ? '(done)' : step.state === 'current' ? '(current step)' : '(upcoming)'}
            </span>
          </span>
        )

        return (
          <li key={step.key} className="flex min-w-0 flex-1 items-start" aria-current={step.state === 'current' ? 'step' : undefined}>
            {linkable && step.href ? (
              <Link href={step.href} className="min-w-0 rounded-lg outline-none transition-opacity hover:opacity-80 focus-visible:ring-3 focus-visible:ring-ring/50">
                {content}
              </Link>
            ) : (
              content
            )}
            {!isLast && (
              <span
                className={cn(
                  'mt-3.5 h-0.5 min-w-2 flex-1 rounded-full sm:mt-4',
                  step.state === 'done' ? 'bg-primary' : 'bg-border',
                )}
                aria-hidden="true"
              />
            )}
          </li>
        )
      })}
    </ol>
  )
}

function RelatedChip({ node }: { node: TrailNode }) {
  const Icon = KIND_ICON[node.kind] ?? BookOpen
  return (
    <Link
      href={node.href}
      className="inline-flex min-h-9 max-w-full items-center gap-2 rounded-full border border-border bg-background px-3 py-1.5 text-sm shadow-sm outline-none transition-colors hover:border-primary/30 hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <Icon className="h-3.5 w-3.5 shrink-0 text-leaf" aria-hidden="true" />
      <span className="truncate font-medium">{node.label}</span>
      {node.hint && <span className="hidden text-xs text-muted-foreground sm:inline">{node.hint}</span>}
    </Link>
  )
}

export function OpsTracePanel({ trace, role }: { trace: OpsTrace; role: Role }) {
  const uniqRelated = trace.related
    .filter((node, i, arr) => arr.findIndex((n) => n.kind === node.kind && n.id === node.id && n.href === node.href) === i)
    .filter((node) => canOpenTrail(node.kind, role))
  const canOpenProducts = canOpenTrail('product', role)

  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm" aria-label={trace.title}>
      <div className="border-b border-border bg-muted/30 px-4 py-3 sm:px-5">
        <p className="text-sm font-semibold">{trace.title}</p>
        {trace.subtitle && <p className="mt-0.5 text-xs text-muted-foreground">{trace.subtitle}</p>}
      </div>
      <div className="space-y-4 px-3 py-4 sm:px-5">
        <JourneyStepper steps={trace.journey} role={role} />
        {uniqRelated.length > 0 && (
          <div className="flex flex-wrap gap-2 px-1 sm:px-0">
            {uniqRelated.map((node) => (
              <RelatedChip key={`${node.kind}-${node.id}-${node.href}`} node={node} />
            ))}
          </div>
        )}
        {trace.products.length > 0 && (
          <div className="rounded-xl border border-dashed border-border bg-muted/20 px-3 py-2">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Products on this sale</p>
            <div className="flex flex-wrap gap-x-3 gap-y-1.5">
              {trace.products.map((p) =>
                canOpenProducts ? (
                  <Link key={p.id} href={p.href} className="text-sm font-medium text-leaf underline-offset-2 hover:underline">
                    {p.name}
                  </Link>
                ) : (
                  <span key={p.id} className="text-sm text-foreground">
                    {p.name}
                  </span>
                ),
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

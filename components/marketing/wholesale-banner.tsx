import Link from 'next/link'
import { Building2, ChefHat, Store } from 'lucide-react'
import { Button } from '@/components/ui/button'

const segments = [
  { icon: ChefHat, label: 'Hotels & restaurants' },
  { icon: Store, label: 'Supermarkets' },
  { icon: Building2, label: 'Institutional buyers' },
]

export function WholesaleBanner() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-primary via-primary to-primary/90 text-primary-foreground">
      <div
        className="pointer-events-none absolute inset-0 opacity-10"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div className="space-y-6">
            <span className="inline-flex rounded-full bg-accent/20 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-accent">
              Wholesale & B2B
            </span>
            <h2 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl text-balance">
              Supplying Kenya&apos;s kitchens and shop floors
            </h2>
            <p className="max-w-lg leading-relaxed text-primary-foreground/80 text-pretty">
              Consistent grades, reliable volumes and wholesale pricing for businesses that need fresh produce every
              week — not just when it is convenient.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button
                size="lg"
                nativeButton={false}
                render={<Link href="/wholesale" />}
                className="bg-accent text-accent-foreground hover:bg-accent/90"
              >
                Wholesale solutions
              </Button>
              <Button
                size="lg"
                variant="outline"
                nativeButton={false}
                render={<Link href="/contact" />}
                className="border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10"
              >
                Request a quote
              </Button>
            </div>
          </div>

          <ul className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
            {segments.map((seg) => (
              <li
                key={seg.label}
                className="flex items-center gap-4 rounded-2xl border border-primary-foreground/15 bg-primary-foreground/5 px-5 py-4 backdrop-blur-sm"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent/20 text-accent">
                  <seg.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="font-heading font-medium">{seg.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

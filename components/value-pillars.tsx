import { Sprout, Globe, HandHeart, ShoppingCart, Truck } from "lucide-react"
import { valuePillars } from "@/lib/produce"

const iconMap = {
  Sprout,
  Globe,
  HandHeart,
  ShoppingCart,
  Truck,
}

export function ValuePillars() {
  return (
    <section id="why-us" className="border-y border-border bg-secondary/40">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="mb-10 max-w-2xl">
          <h2 className="font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl text-balance">
            Why buyers choose DOFVICTO
          </h2>
          <p className="mt-3 text-muted-foreground text-pretty">
            From seed to shipment, we keep quality high and supply dependable for households, vendors and exporters
            alike.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {valuePillars.map((pillar) => {
            const Icon = iconMap[pillar.icon]
            return (
              <div
                key={pillar.title}
                className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 transition-shadow hover:shadow-md"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="font-heading text-base font-semibold text-foreground">{pillar.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{pillar.description}</p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

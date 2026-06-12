import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-background">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-2">
        <div className="space-y-6">
          <span className="inline-flex items-center rounded-full bg-secondary px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
            Fresh. Natural. Reliable.
          </span>
          <h1 className="font-heading text-5xl font-semibold leading-[1.05] tracking-tight text-foreground text-balance sm:text-6xl">
            Fresh Produce.{" "}
            <span className="text-accent">Grown with care.</span>
          </h1>
          <p className="max-w-md text-lg leading-relaxed text-muted-foreground text-pretty">
            Quality fruits and vegetables, from our farms and trusted farmers in{" "}
            <span className="font-medium text-primary">Kenya</span> to local and export markets.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button nativeButton={false} render={<Link href="/#quote" />} size="lg">
              Request a Quote
            </Button>
            <Button nativeButton={false} render={<Link href="/#produce" />} size="lg" variant="outline">
              Browse Produce
            </Button>
          </div>
          <dl className="grid max-w-md grid-cols-3 gap-4 pt-4">
            {[
              { value: "100%", label: "Farm fresh" },
              { value: "12+", label: "Produce lines" },
              { value: "2", label: "Markets served" },
            ].map((stat) => (
              <div key={stat.label}>
                <dt className="font-heading text-2xl font-semibold text-primary">{stat.value}</dt>
                <dd className="text-sm text-muted-foreground">{stat.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative">
          <div className="absolute -right-8 -top-8 hidden h-40 w-40 rounded-full bg-accent/20 blur-2xl lg:block" aria-hidden="true" />
          <div className="relative overflow-hidden rounded-3xl border border-border bg-card shadow-xl">
            <Image
              src="/produce/hero-produce.png"
              alt="A fresh arrangement of strawberries, passion fruit, granadilla, tamarillo and habanero chillies"
              width={720}
              height={720}
              priority
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  )
}

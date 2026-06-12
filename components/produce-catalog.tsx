import Image from "next/image"
import { topProduce, moreProduce } from "@/lib/produce"

function ProduceCard({
  name,
  image,
  tagline,
}: {
  name: string
  image: string
  tagline: string
}) {
  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all hover:-translate-y-1 hover:shadow-lg">
      <div className="relative aspect-square overflow-hidden bg-secondary/30">
        <Image
          src={image || "/placeholder.svg"}
          alt={name}
          width={400}
          height={400}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>
      <div className="p-4">
        <h3 className="font-heading text-base font-semibold text-foreground">{name}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{tagline}</p>
      </div>
    </div>
  )
}

export function ProduceCatalog() {
  return (
    <section id="produce" className="bg-background">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
        <div className="mb-8 flex flex-col gap-2">
          <span className="text-sm font-semibold uppercase tracking-wider text-accent">Our Top Produce</span>
          <h2 className="font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl text-balance">
            Picked at peak, packed with care
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {topProduce.map((item) => (
            <ProduceCard key={item.slug} name={item.name} image={item.image} tagline={item.tagline} />
          ))}
        </div>

        <div className="mb-8 mt-16 flex flex-col gap-2">
          <span className="text-sm font-semibold uppercase tracking-wider text-accent">We Also Offer</span>
          <h2 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl text-balance">
            A wider basket of vegetables
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {moreProduce.map((item) => (
            <ProduceCard key={item.slug} name={item.name} image={item.image} tagline={item.tagline} />
          ))}
        </div>

        <p className="mt-8 text-center text-sm text-muted-foreground">
          ...and many other fruits and vegetables. Ask us about seasonal availability and export volumes.
        </p>
      </div>
    </section>
  )
}

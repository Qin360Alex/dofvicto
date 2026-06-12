import Image from "next/image"
import { Leaf, Users, Award } from "lucide-react"

const points = [
  {
    icon: Leaf,
    title: "We plant with nature",
    description: "Sustainable growing practices that protect soil, water and the quality of every harvest.",
  },
  {
    icon: Users,
    title: "We buy from trusted sources",
    description: "A vetted network of farmers extends our supply without compromising on standards.",
  },
  {
    icon: Award,
    title: "Quality you can rely on",
    description: "Careful grading, handling and cold-chain practices keep produce market-ready.",
  },
]

export function AboutSection() {
  return (
    <section id="about" className="bg-primary text-primary-foreground">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-2">
        <div className="relative order-2 overflow-hidden rounded-3xl border border-primary-foreground/10 shadow-xl lg:order-1">
          <Image
            src="/produce/farm-field.png"
            alt="A lush Kenyan farm field with rows of healthy crops at golden hour"
            width={720}
            height={560}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="order-1 space-y-8 lg:order-2">
          <div className="space-y-4">
            <span className="text-sm font-semibold uppercase tracking-wider text-accent">From farm to market</span>
            <h2 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl text-balance">
              Rooted in Kenyan soil, trusted across markets
            </h2>
            <p className="leading-relaxed text-primary-foreground/80 text-pretty">
              DOFVICTO Limited grows and sources premium fruits and vegetables, supplying retail and wholesale buyers
              locally and serving export markets abroad. Our promise is simple: fresh, natural and reliable.
            </p>
          </div>

          <ul className="space-y-6">
            {points.map((point) => (
              <li key={point.title} className="flex gap-4">
                <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-accent/20 text-accent">
                  <point.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-heading text-base font-semibold">{point.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-primary-foreground/75">{point.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

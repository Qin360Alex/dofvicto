import { ClipboardList, MessageSquare, PackageCheck, Truck } from 'lucide-react'
import Link from 'next/link'
import { SectionHeading } from '@/components/marketing/section-heading'
import { Button } from '@/components/ui/button'

const steps = [
  {
    icon: ClipboardList,
    step: '01',
    title: 'Browse & enquire',
    description: 'Explore our live catalog, check availability, and tell us what you need — by form or WhatsApp.',
  },
  {
    icon: MessageSquare,
    step: '02',
    title: 'We confirm',
    description: 'Our sales team responds with pricing, grades, volumes and delivery options tailored to your order.',
  },
  {
    icon: PackageCheck,
    step: '03',
    title: 'Harvest & pack',
    description: 'Produce is picked at peak, graded and packed to your specification — fresh from farm to crate.',
  },
  {
    icon: Truck,
    step: '04',
    title: 'Delivered',
    description: 'Reliable delivery across our service areas. Registered customers can track orders in the portal.',
  },
]

export function HowItWorks() {
  return (
    <section className="border-y border-border bg-background">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
        <div className="mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow="Simple process"
            title="From enquiry to your door"
            description="Whether you are a household, hotel kitchen or supermarket buyer — we keep ordering straightforward."
          />
          <Button nativeButton={false} render={<Link href="/contact" />} variant="outline" className="shrink-0">
            Start an enquiry
          </Button>
        </div>

        <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((item) => (
            <li
              key={item.step}
              className="group relative flex flex-col gap-4 rounded-2xl border border-border bg-card p-6 transition-all hover:border-accent/30 hover:shadow-lg hover:shadow-primary/5"
            >
              <span className="font-heading text-3xl font-semibold text-accent/30 transition-colors group-hover:text-accent/50">
                {item.step}
              </span>
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-primary">
                <item.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-heading text-lg font-semibold text-foreground">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

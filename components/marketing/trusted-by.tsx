import { clientPartners } from '@/lib/content/trust'

export function TrustedBy() {
  return (
    <div className="space-y-4">
      <p className="text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        Trusted by buyers across Kenya
      </p>
      <ul className="flex flex-wrap items-center justify-center gap-3">
        {clientPartners.map((partner) => (
          <li
            key={partner.name}
            className="rounded-full border border-border bg-background/80 px-4 py-2 text-center shadow-sm backdrop-blur-sm"
          >
            <span className="block font-heading text-sm font-semibold text-foreground">{partner.name}</span>
            <span className="block text-[10px] uppercase tracking-wide text-muted-foreground">{partner.type}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

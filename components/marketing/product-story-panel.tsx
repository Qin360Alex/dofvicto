import { Calendar, Refrigerator, Users } from 'lucide-react'
import type { ProductStory } from '@/lib/product-story'

type ProductStoryPanelProps = {
  story: ProductStory
}

export function ProductStoryPanel({ story }: ProductStoryPanelProps) {
  return (
    <div className="space-y-4 rounded-2xl border border-border bg-card p-6">
      <h2 className="font-heading text-sm font-semibold uppercase tracking-wider text-muted-foreground">
        Product details
      </h2>

      <div className="space-y-4 text-sm">
        <div className="flex gap-3">
          <Users className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <div>
            <p className="font-medium text-foreground">Ideal for</p>
            <ul className="mt-1 space-y-0.5 text-muted-foreground">
              {story.idealFor.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex gap-3">
          <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <div>
            <p className="font-medium text-foreground">Seasonality</p>
            <p className="mt-1 text-muted-foreground">{story.seasonality}</p>
          </div>
        </div>

        <div className="flex gap-3">
          <Refrigerator className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <div>
            <p className="font-medium text-foreground">Storage tip</p>
            <p className="mt-1 text-muted-foreground">{story.storageTip}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

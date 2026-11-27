import type { CategoryIntro } from '@/lib/content/categories'

type CategoryIntroPanelProps = {
  intro: CategoryIntro
}

export function CategoryIntroPanel({ intro }: CategoryIntroPanelProps) {
  return (
    <div className="rounded-2xl border border-accent/20 bg-gradient-to-br from-accent/5 to-primary/5 p-6">
      <h2 className="font-heading text-xl font-semibold text-foreground">{intro.title}</h2>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">{intro.description}</p>
      <ul className="mt-4 flex flex-wrap gap-2">
        {intro.highlights.map((h) => (
          <li
            key={h}
            className="rounded-full border border-border bg-background/80 px-3 py-1 text-xs font-medium text-foreground"
          >
            {h}
          </li>
        ))}
      </ul>
    </div>
  )
}

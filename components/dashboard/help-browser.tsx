'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Search, Sparkles, X } from 'lucide-react'
import { NAV_GROUP_LABELS, NAV_GROUP_ORDER, type NavGroup } from '@/lib/dashboard-nav'
import type { HelpArticle } from '@/lib/help/types'
import { HelpIcon } from '@/components/dashboard/help-icon'
import { cn } from '@/lib/utils'

function haystack(a: HelpArticle): string {
  return [
    a.title,
    a.summary,
    ...(a.keywords ?? []),
    ...a.sections.flatMap((s) => [s.heading, ...s.steps.flatMap((st) => [st.text, st.detail ?? ''])]),
    ...(a.faqs ?? []).flatMap((f) => [f.q, f.a]),
  ]
    .join(' ')
    .toLowerCase()
}

function ArticleCard({ a, featured }: { a: HelpArticle; featured?: boolean }) {
  return (
    <Link
      href={`/dashboard/help/${a.slug}`}
      data-section={a.group === 'start' ? 'today' : a.group}
      className={cn(
        'group flex h-full items-start gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm outline-none transition-all hover:-translate-y-0.5 hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50',
        featured && 'sm:p-5',
      )}
    >
      <span className={cn('sec-tile flex shrink-0 items-center justify-center rounded-xl', featured ? 'h-11 w-11' : 'h-10 w-10')}>
        <HelpIcon name={a.icon} className="h-5 w-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5 font-medium text-foreground">
          {a.title}
          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
        </span>
        <span className="mt-0.5 line-clamp-2 block text-sm text-muted-foreground">{a.summary}</span>
      </span>
    </Link>
  )
}

export function HelpBrowser({ articles }: { articles: HelpArticle[] }) {
  const [q, setQ] = useState('')
  const indexed = useMemo(() => articles.map((a) => ({ a, text: haystack(a) })), [articles])
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean)
  const results = terms.length ? indexed.filter(({ text }) => terms.every((t) => text.includes(t))).map((x) => x.a) : null

  const workflows = articles.filter((a) => a.kind === 'workflow')
  const byGroup = NAV_GROUP_ORDER.map((g) => ({
    group: g as NavGroup,
    items: articles.filter((a) => a.kind === 'page' && a.group === g),
  })).filter((x) => x.items.length > 0)

  return (
    <div className="space-y-7">
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search guides — e.g. “send invoice to Naivas”, “reset password”, “KRA PIN”"
          aria-label="Search help guides"
          className="h-13 w-full rounded-2xl border border-border bg-card pr-12 pl-12 text-base shadow-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        />
        {q && (
          <button
            type="button"
            onClick={() => setQ('')}
            className="absolute top-1/2 right-3 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label="Clear search"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {results ? (
        <section aria-live="polite" aria-label="Search results">
          <p className="mb-3 text-sm text-muted-foreground">
            {results.length} guide{results.length === 1 ? '' : 's'} for “{q.trim()}”
          </p>
          {results.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-10 text-center text-sm text-muted-foreground">
              Nothing found. Try a simpler word like “invoice”, “driver” or “stock”.
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {results.map((a) => (
                <ArticleCard key={a.slug} a={a} />
              ))}
            </div>
          )}
        </section>
      ) : (
        <>
          {workflows.length > 0 && (
            <section aria-labelledby="start-here">
              <h2 id="start-here" className="mb-3 flex items-center gap-2 text-sm font-semibold tracking-wide text-muted-foreground uppercase">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Start here
              </h2>
              <div className="grid gap-3 lg:grid-cols-2">
                {workflows.map((a) => (
                  <ArticleCard key={a.slug} a={a} featured />
                ))}
              </div>
            </section>
          )}

          {byGroup.map(({ group, items }) => (
            <section key={group} aria-labelledby={`g-${group}`} data-section={group}>
              <h2 id={`g-${group}`} className="sec-text mb-3 text-sm font-semibold tracking-wide uppercase">
                {NAV_GROUP_LABELS[group]}
              </h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((a) => (
                  <ArticleCard key={a.slug} a={a} />
                ))}
              </div>
            </section>
          ))}
        </>
      )}
    </div>
  )
}

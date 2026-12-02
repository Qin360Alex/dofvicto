import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowUpRight, ExternalLink, Lightbulb, MessageCircleQuestion, MousePointerClick } from 'lucide-react'
import { requireStaffSession } from '@/lib/rbac'
import { getHelpArticle } from '@/lib/help/content'
import { takeMeThereHref } from '@/lib/help/links'
import { HelpIcon } from '@/components/dashboard/help-icon'
import { BackLink } from '@/components/dashboard/back-link'
import { Button } from '@/components/ui/button'

type Props = { params: Promise<{ slug: string }> }

export default async function HelpArticlePage({ params }: Props) {
  const session = await requireStaffSession()
  const { slug } = await params
  const article = getHelpArticle(slug)
  if (!article || !article.roles.includes(session.role)) notFound()

  const related = (article.related ?? [])
    .map((s) => getHelpArticle(s))
    .filter((a): a is NonNullable<typeof a> => Boolean(a && a.roles.includes(session.role)))
  let stepNo = 0

  return (
    <div className="mx-auto max-w-3xl space-y-5 sm:space-y-6" data-section={article.group === 'start' ? 'today' : article.group}>
      <BackLink href="/dashboard/help" label="All guides" />

      <header className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <div className="flex items-start gap-4">
          <span className="sec-tile flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl">
            <HelpIcon name={article.icon} className="h-6 w-6" />
          </span>
          <div className="min-w-0">
            <p className="sec-text text-[11px] font-semibold tracking-widest uppercase">{article.kind === 'workflow' ? 'Walkthrough' : 'Page guide'}</p>
            <h2 className="mt-0.5 font-heading text-2xl font-semibold tracking-tight">{article.title}</h2>
            <p className="mt-1.5 text-sm text-muted-foreground">{article.summary}</p>
          </div>
        </div>
        {article.pagePath && (
          <Button nativeButton={false} render={<Link href={article.pagePath} />} className="mt-4 h-10 w-full sm:w-auto">
            <ExternalLink aria-hidden="true" />
            Open {article.title.split(' (')[0]}
          </Button>
        )}
      </header>

      <p className="flex items-center gap-2 rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2.5 text-sm text-sky-950">
        <MousePointerClick className="h-4 w-4 shrink-0" aria-hidden="true" />
        Tap <strong>Take me there</strong> on a step — we open the page and highlight exactly where to tap.
      </p>

      {article.sections.map((section, si) => (
        <section key={section.heading} className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm" aria-labelledby={`sec-${si}`}>
          <h3 id={`sec-${si}`} className="border-b border-border px-4 py-3 font-semibold sm:px-5">
            {section.heading}
          </h3>
          <ol className="divide-y divide-border">
            {section.steps.map((step, ti) => {
              stepNo++
              return (
                <li key={ti} className="flex gap-3.5 px-4 py-4 sm:gap-4 sm:px-5">
                  <span className="sec-tile flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold" aria-hidden="true">
                    {stepNo}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm leading-relaxed text-foreground">{step.text}</p>
                    {step.detail && <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{step.detail}</p>}
                    {step.go && (
                      <Button
                        nativeButton={false}
                        render={<Link href={takeMeThereHref(step.go, article.slug, si, ti)} />}
                        variant="outline"
                        className="mt-2.5 h-10 sm:h-8"
                      >
                        {step.go.label ?? 'Take me there'}
                        <ArrowUpRight aria-hidden="true" />
                      </Button>
                    )}
                  </div>
                </li>
              )
            })}
          </ol>
        </section>
      ))}

      {article.tips && article.tips.length > 0 && (
        <section className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4 sm:p-5" aria-labelledby="tips">
          <h3 id="tips" className="flex items-center gap-2 font-semibold text-amber-950">
            <Lightbulb className="h-4 w-4" aria-hidden="true" />
            Good to know
          </h3>
          <ul className="mt-2 list-disc space-y-1.5 pl-6 text-sm text-amber-950/90">
            {article.tips.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </section>
      )}

      {article.faqs && article.faqs.length > 0 && (
        <section className="space-y-2" aria-labelledby="faqs">
          <h3 id="faqs" className="flex items-center gap-2 font-semibold">
            <MessageCircleQuestion className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            Questions
          </h3>
          {article.faqs.map((f) => (
            <details key={f.q} className="group rounded-xl border border-border bg-card px-4 py-3 shadow-sm open:shadow-md">
              <summary className="cursor-pointer list-none text-sm font-medium marker:hidden [&::-webkit-details-marker]:hidden">
                <span className="flex items-center justify-between gap-3">
                  {f.q}
                  <span className="text-muted-foreground transition-transform group-open:rotate-45" aria-hidden="true">
                    +
                  </span>
                </span>
              </summary>
              <p className="mt-2 text-sm text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </section>
      )}

      {related.length > 0 && (
        <section aria-labelledby="related">
          <h3 id="related" className="mb-2 text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Related guides
          </h3>
          <div className="grid gap-2 sm:grid-cols-2">
            {related.map((r) => (
              <Link
                key={r.slug}
                href={`/dashboard/help/${r.slug}`}
                className="flex items-center gap-3 rounded-xl border border-border bg-card px-3.5 py-3 text-sm font-medium shadow-sm outline-none hover:bg-muted/30 focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <HelpIcon name={r.icon} className="h-4 w-4 text-muted-foreground" />
                {r.title}
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

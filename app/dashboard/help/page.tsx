import { LifeBuoy } from 'lucide-react'
import { requireStaffSession } from '@/lib/rbac'
import { HELP_ARTICLES } from '@/lib/help/content'
import { HelpBrowser } from '@/components/dashboard/help-browser'

export default async function HelpPage() {
  const session = await requireStaffSession()
  const articles = HELP_ARTICLES.filter((a) => a.roles.includes(session.role))

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-primary to-[#2d6a4f] p-5 text-primary-foreground shadow-sm sm:p-7">
        <div className="flex items-start gap-4">
          <span className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15 sm:flex">
            <LifeBuoy className="h-6 w-6" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="font-heading text-xl font-semibold tracking-tight sm:text-2xl">Hi {session.user.name.split(' ')[0]}, how can we help?</p>
            <p className="mt-1 max-w-2xl text-sm text-primary-foreground/80">
              Step-by-step guides for every page you can use. Tap <strong className="text-primary-foreground">Take me there</strong> on any
              step and we’ll open the page and point at exactly what to tap. The <strong className="text-primary-foreground">?</strong> button
              at the top of every page opens its guide.
            </p>
          </div>
        </div>
      </div>
      <HelpBrowser articles={articles} />
    </div>
  )
}

import Link from 'next/link'
import { site } from '@/lib/site'
import { Button } from '@/components/ui/button'

export function PortalUnlinked() {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-14 text-center">
      <p className="font-heading text-lg font-semibold text-foreground">Account not linked</p>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
        Your login is not yet linked to a customer profile. Our sales team provisions portal access — contact us to
        get set up.
      </p>
      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
        <Button nativeButton={false} render={<Link href="/contact" />}>
          Contact sales
        </Button>
        <Button nativeButton={false} render={<Link href="/" />} variant="outline">
          Back to website
        </Button>
      </div>
      <p className="mt-6 text-xs text-muted-foreground">
        Email{' '}
        <a href={`mailto:${site.contact.email}`} className="font-medium text-primary hover:underline">
          {site.contact.email}
        </a>
      </p>
    </div>
  )
}

import Link from 'next/link'
import { PageHero } from '@/components/marketing/page-hero'
import { Button } from '@/components/ui/button'

export default function ProductNotFound() {
  return (
    <>
      <PageHero
        compact
        eyebrow="Not found"
        title="This product isn't in our catalog"
        description="It may have been renamed or is temporarily unavailable. Browse our full produce range or contact us for seasonal items."
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Produce', href: '/produce' },
          { label: 'Not found' },
        ]}
        ctas={[
          { label: 'Browse catalog', href: '/produce' },
          { label: 'Contact us', href: '/contact', variant: 'outline' },
        ]}
      />
      <div className="mx-auto max-w-6xl px-4 py-12 text-center sm:px-6">
        <Button className="h-11 rounded-full px-6 text-base" nativeButton={false} render={<Link href="/" />}>
          Back to home
        </Button>
      </div>
    </>
  )
}

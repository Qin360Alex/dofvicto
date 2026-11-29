import type { Metadata } from 'next'
import { contact } from '@/lib/produce'

const SITE_NAME = 'DOFVICTO Limited'
const DEFAULT_DESCRIPTION =
  'DOFVICTO Limited supplies premium Kenyan fruits and vegetables to retail, wholesale, hotel and export buyers. Fresh produce, cold-chain aware handling, and reliable delivery.'

export function getSiteUrl(): string {
  const url = process.env.NEXT_PUBLIC_APP_URL?.trim()
  if (url) return url.replace(/\/$/, '')
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`
  }
  return 'http://localhost:3000'
}

export const siteSeo = {
  name: SITE_NAME,
  shortName: 'DOFVICTO',
  description: DEFAULT_DESCRIPTION,
  locale: 'en_KE',
  country: 'Kenya',
  email: contact.email,
  phone: contact.phonePrimary,
} as const

type PageSeoInput = {
  title: string
  description?: string
  path?: string
  image?: string
  noIndex?: boolean
}

export function buildPageMetadata({
  title,
  description = DEFAULT_DESCRIPTION,
  path = '',
  image,
  noIndex = false,
}: PageSeoInput): Metadata {
  const siteUrl = getSiteUrl()
  const canonical = `${siteUrl}${path.startsWith('/') ? path : `/${path}`}`
  const ogImage = image ?? `${siteUrl}/brand/hero.png`

  return {
    title,
    description,
    alternates: { canonical },
    robots: noIndex ? { index: false, follow: false } : { index: true, follow: true },
    openGraph: {
      type: 'website',
      locale: siteSeo.locale,
      url: canonical,
      siteName: SITE_NAME,
      title,
      description,
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage],
    },
  }
}

export function organizationJsonLd(logoUrl?: string) {
  const siteUrl = getSiteUrl()
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: siteUrl,
    logo: logoUrl ?? `${siteUrl}/brand/logo.png`,
    email: siteSeo.email,
    telephone: siteSeo.phone,
    address: {
      '@type': 'PostalAddress',
      addressCountry: 'KE',
      addressLocality: 'Kenya',
    },
    sameAs: [],
    description: DEFAULT_DESCRIPTION,
  }
}

export function localBusinessJsonLd(heroImageUrl?: string) {
  const siteUrl = getSiteUrl()
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: SITE_NAME,
    url: siteUrl,
    image: heroImageUrl ?? `${siteUrl}/brand/hero.png`,
    telephone: siteSeo.phone,
    email: siteSeo.email,
    priceRange: '$$',
    areaServed: ['Kenya', 'East Africa'],
    description: DEFAULT_DESCRIPTION,
  }
}

export function productJsonLd(product: {
  name: string
  description: string | null
  slug: string
  image: string | null
  unit: string
  /** Published price in KES; omit or null when priced on request. */
  price?: number | null
}) {
  const siteUrl = getSiteUrl()
  const url = `${siteUrl}/produce/${product.slug}`
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description ?? `${product.name} from DOFVICTO Limited`,
    image: product.image ?? `${siteUrl}/brand/hero.png`,
    url,
    brand: { '@type': 'Brand', name: SITE_NAME },
    // Google requires a price on Offer — only emit one when we publish a price.
    ...(product.price
      ? {
          offers: {
            '@type': 'Offer',
            price: product.price,
            priceCurrency: 'KES',
            availability: 'https://schema.org/InStock',
            url,
          },
        }
      : {}),
  }
}

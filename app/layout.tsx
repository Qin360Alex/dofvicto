import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono, Fraunces } from 'next/font/google'
import { buildPageMetadata, getSiteUrl, siteSeo } from '@/lib/seo'
import { getBrandLogo, getDefaultHeroImageUrl } from '@/lib/marketing-media-store'
import './globals.css'

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] })
const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})
const fraunces = Fraunces({
  variable: '--font-fraunces',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
})

export async function generateMetadata(): Promise<Metadata> {
  let logoUrl = '/brand/logo.png'
  let heroImage = `${getSiteUrl()}/brand/hero.png`

  try {
    const [logo, hero] = await Promise.all([getBrandLogo(), getDefaultHeroImageUrl()])
    logoUrl = logo.url
    heroImage = hero
  } catch {
    // fall back to static brand assets
  }

  const rootSeo = buildPageMetadata({
    title: `${siteSeo.name} — Fresh Produce, Grown with Care`,
    description: siteSeo.description,
    path: '/',
    image: heroImage,
  })

  return {
    ...rootSeo,
    metadataBase: new URL(getSiteUrl()),
    applicationName: siteSeo.name,
    keywords: [
      'fresh produce Kenya',
      'wholesale fruits vegetables',
      'export produce Kenya',
      'DOFVICTO',
      'passion fruit supplier',
      'strawberry supplier Kenya',
      'hotel restaurant produce supply',
    ],
    icons: {
      icon: [
        {
          url: '/icon-light-32x32.png',
          media: '(prefers-color-scheme: light)',
        },
        {
          url: '/icon-dark-32x32.png',
          media: '(prefers-color-scheme: dark)',
        },
        {
          url: '/icon.svg',
          type: 'image/svg+xml',
        },
      ],
      apple: logoUrl,
      shortcut: logoUrl,
    },
  }
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#1d4a2e',
}

export const dynamic = 'force-dynamic'

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${fraunces.variable} bg-background`}
    >
      <body className="font-sans antialiased">
        {children}
        {/* Vercel Analytics only works on Vercel — on Netlify the script 404s on every page. */}
        {process.env.NODE_ENV === 'production' && process.env.VERCEL === '1' && <Analytics />}
      </body>
    </html>
  )
}

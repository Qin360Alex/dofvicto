import { Analytics } from '@vercel/analytics/next'
import type { Metadata } from 'next'
import { Geist, Geist_Mono, Fraunces } from 'next/font/google'
import { buildPageMetadata, getSiteUrl, siteSeo } from '@/lib/seo'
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

const rootSeo = buildPageMetadata({
  title: `${siteSeo.name} — Fresh Produce, Grown with Care`,
  description: siteSeo.description,
  path: '/',
})

export const metadata: Metadata = {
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
    apple: '/brand/logo.png',
    shortcut: '/brand/logo.png',
  },
}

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
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}

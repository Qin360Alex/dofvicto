/** @type {import('next').NextConfig} */
const bodySizeLimit = process.env.SERVER_ACTIONS_BODY_SIZE_LIMIT?.trim() || '25mb'
const proxyMaxBody =
  process.env.PROXY_CLIENT_MAX_BODY_SIZE?.trim() || bodySizeLimit

const nextConfig = {
  // PDF rendering uses Node APIs and its own font/yoga assets — keep it out of the server bundle.
  serverExternalPackages: ['@react-pdf/renderer'],
  async redirects() {
    return [
      // Retail now lives on the homepage shop and /produce.
      { source: '/retail', destination: '/produce', permanent: true },
    ]
  },
  images: {
    // Serve resized WebP/AVIF instead of the ~1.4 MB source PNGs (critical on mobile data).
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 2678400,
    remotePatterns: [
      { protocol: 'https', hostname: 'res.cloudinary.com', pathname: '/**' },
    ],
  },
  experimental: {
    serverActions: {
      bodySizeLimit,
    },
    // Next.js 16 dev proxy — must be >= largest Server Action upload
    proxyClientMaxBodySize: proxyMaxBody,
  },
}

export default nextConfig

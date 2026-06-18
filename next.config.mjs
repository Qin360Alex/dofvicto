/** @type {import('next').NextConfig} */
const bodySizeLimit = process.env.SERVER_ACTIONS_BODY_SIZE_LIMIT?.trim() || '25mb'
const proxyMaxBody =
  process.env.PROXY_CLIENT_MAX_BODY_SIZE?.trim() || bodySizeLimit

const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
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

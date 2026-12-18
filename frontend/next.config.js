/** @type {import('next').NextConfig} */
const nextConfig = {
  // ── Performance ────────────────────────────────────────────────────────────
  compress: true,
  poweredByHeader: false,

  // Faster page loads — only run TypeScript/ESLint in CI, not in dev builds
  typescript:  { ignoreBuildErrors: false },
  eslint:      { ignoreDuringBuilds: false },

  // ── Images ─────────────────────────────────────────────────────────────────
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 86400,          // 24-hour CDN cache
    deviceSizes:    [640, 750, 828, 1080, 1200, 1920],
    imageSizes:     [16, 32, 48, 64, 96, 128, 256],
    remotePatterns: [
      // Local development
      { protocol: 'http',  hostname: 'localhost', port: '1337' },
      // Production CMS on Render
      { protocol: 'https', hostname: '*.onrender.com' },
      // Media providers
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      { protocol: 'https', hostname: 'img.youtube.com' },
      { protocol: 'https', hostname: '*.amazonaws.com' },
      { protocol: 'https', hostname: '*.cloudfront.net' },
    ],
  },

  // ── Experimental optimisations ─────────────────────────────────────────────
  experimental: {
    optimizeCss:          true,     // Critters — inline critical CSS
    scrollRestoration:    true,     // Keep scroll position on back/forward
  },

  // ── Security + performance headers ─────────────────────────────────────────
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options',          value: 'DENY' },
          { key: 'X-Content-Type-Options',   value: 'nosniff' },
          { key: 'Referrer-Policy',          value: 'strict-origin-when-cross-origin' },
          { key: 'Strict-Transport-Security',value: 'max-age=63072000; includeSubDomains; preload' },
          { key: 'Permissions-Policy',       value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
      // Long-term cache for static assets
      {
        source: '/_next/static/(.*)',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      // No cache for API routes
      {
        source: '/api/(.*)',
        headers: [
          { key: 'Cache-Control', value: 'no-store, max-age=0' },
        ],
      },
    ]
  },
}

module.exports =
  process.env.NODE_ENV === 'development'
    ? nextConfig
    : require('@ducanh2912/next-pwa').default({
        dest:                    'public',
        cacheOnFrontEndNav:      true,
        aggressiveFrontEndNavCaching: true,
        reloadOnOnline:          true,
        disable:                 false,
      })(nextConfig)

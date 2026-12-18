/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      // Local development
      { protocol: 'http',  hostname: 'localhost', port: '1337' },
      // Production CMS on Render (matches any render.com subdomain)
      { protocol: 'https', hostname: '*.onrender.com' },
      // Media providers
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      { protocol: 'https', hostname: 'img.youtube.com' },
      { protocol: 'https', hostname: '*.amazonaws.com' },
      { protocol: 'https', hostname: '*.cloudfront.net' },
    ],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options',           value: 'DENY' },
          { key: 'X-Content-Type-Options',     value: 'nosniff' },
          { key: 'Referrer-Policy',            value: 'strict-origin-when-cross-origin' },
          { key: 'Strict-Transport-Security',  value: 'max-age=63072000; includeSubDomains; preload' },
          { key: 'Permissions-Policy',         value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ]
  },
}

module.exports =
  process.env.NODE_ENV === 'development'
    ? nextConfig
    : require('@ducanh2912/next-pwa').default({
        dest: 'public',
        cacheOnFrontEndNav: true,
        aggressiveFrontEndNavCaching: true,
      })(nextConfig)

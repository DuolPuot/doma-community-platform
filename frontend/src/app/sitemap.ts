import type { MetadataRoute } from 'next'

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
  return [
    '',
    '/about',
    '/contact',
    '/contribute',
    '/events',
    '/gallery',
    '/history',
    '/leaders',
    '/music',
    '/news',
    '/privacy',
    '/search',
    '/videos',
  ].map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: new Date(),
  }))
}

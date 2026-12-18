import type { Metadata } from 'next'
import Link from 'next/link'
import { getVideos, getVideoThumbnailUrl } from '@/lib/cms'
import LazyImage from '@/components/LazyImage'

export const metadata: Metadata = { title: 'Videos', description: 'Watch community videos, cultural performances, interviews and historical recordings from Doma.' }

const CATEGORIES: Record<string, string> = {
  all: 'All videos',
  cultural_performance: 'Cultural performances',
  interview: 'Interviews',
  documentary: 'Documentaries',
  ceremony: 'Ceremonies',
  community_event: 'Community events',
  education: 'Education',
  announcement: 'Announcements',
  other: 'Other',
}

export default async function VideosPage({ searchParams }: { searchParams: { category?: string } }) {
  const category = searchParams.category ?? 'all'
  const filters = category !== 'all' ? { filters: { category: { $eq: category } } } : {}
  const response = await getVideos({ ...filters, pagination: { pageSize: 20 } }) as any
  const videos = response?.data ?? []

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="section-title">Video Archive</h1>
      <nav className="mb-8 flex flex-wrap gap-2" aria-label="Filter videos by category">
        {Object.entries(CATEGORIES).map(([key, label]) => (
          <Link key={key} href={key === 'all' ? '/videos' : `/videos?category=${key}`}
            aria-current={category === key ? 'page' : undefined}
            className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${category === key ? 'bg-primary text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
            {label}
          </Link>
        ))}
      </nav>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {videos.map((v: any) => {
          const thumbnail = getVideoThumbnailUrl(v.attributes.thumbnail_url)
          return (
            <Link key={v.id} href={`/videos/${v.attributes.slug}`} className="card group">
              <div className="relative h-48 bg-gray-800 flex items-center justify-center">
                {thumbnail ? (
                  <LazyImage src={thumbnail} alt={v.attributes.title} fill />
                ) : (
                  <span className="text-5xl">🎬</span>
                )}
                <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="w-14 h-14 bg-white/90 rounded-full flex items-center justify-center text-primary text-2xl shadow-lg">▶</span>
                </div>
              </div>
              <div className="p-4">
                <span className="text-xs text-accent font-medium uppercase tracking-wide">{v.attributes.category?.replace(/_/g, ' ')}</span>
                <h2 className="font-semibold text-primary group-hover:text-accent transition-colors mt-1 line-clamp-2">{v.attributes.title}</h2>
                {v.attributes.recording_date && (
                  <p className="text-xs text-gray-400 mt-1">{new Date(v.attributes.recording_date).toLocaleDateString('en-GB')}</p>
                )}
              </div>
            </Link>
          )
        })}
      </div>
      {videos.length === 0 && (
        <div className="text-center py-16 text-gray-400"><p className="text-5xl mb-4">🎬</p><p>No videos published yet.</p></div>
      )}
    </div>
  )
}

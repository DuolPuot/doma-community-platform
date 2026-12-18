import type { Metadata } from 'next'
import Link from 'next/link'
import { getAudioTracks } from '@/lib/cms'
import LazyImage from '@/components/LazyImage'

export const metadata: Metadata = { title: 'Music & Audio', description: 'Stream and explore traditional songs, modern music, poetry, speeches and historical recordings from Doma.' }

const CATEGORIES: Record<string, string> = {
  all: 'All',
  traditional_song: 'Traditional Songs',
  modern_song: 'Modern Songs',
  praise_song: 'Praise Songs',
  historical_recording: 'Historical',
  poetry: 'Poetry',
  speech: 'Speeches',
  interview: 'Interviews',
  other: 'Other',
}

export default async function MusicPage({ searchParams }: { searchParams: { category?: string } }) {
  const category = searchParams.category ?? 'all'
  const filters = category !== 'all' ? { filters: { category: { $eq: category } } } : {}
  const response = await getAudioTracks({ ...filters, pagination: { pageSize: 24 } }) as any
  const tracks = response?.data ?? []

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="section-title">Music & Audio Archive</h1>

      {/* Category tabs */}
      <div className="flex flex-wrap gap-2 mb-8">
        {Object.entries(CATEGORIES).map(([key, label]) => (
          <Link key={key} href={`/music?category=${key}`}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${category === key ? 'bg-primary text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
            {label}
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {tracks.map((t: any) => (
          <Link key={t.id} href={`/music/${t.attributes.slug}`} className="card group p-3 flex flex-col items-center text-center gap-2">
            {t.attributes.artwork?.data ? (
              <div className="relative w-16 h-16 rounded-full overflow-hidden">
                <LazyImage src={t.attributes.artwork.data.attributes.url} alt={t.attributes.title} fill />
              </div>
            ) : (
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-2xl">🎵</div>
            )}
            <p className="text-sm font-medium text-primary group-hover:text-accent transition-colors line-clamp-2 leading-tight">{t.attributes.title}</p>
            {t.attributes.singer && <p className="text-xs text-gray-400 line-clamp-1">{t.attributes.singer}</p>}
            {t.attributes.year && <p className="text-xs text-gray-300">{t.attributes.year}</p>}
          </Link>
        ))}
      </div>

      {tracks.length === 0 && (
        <div className="text-center py-16 text-gray-400">
          <p className="text-5xl mb-4">🎵</p>
          <p>No audio tracks in this category yet.</p>
        </div>
      )}
    </div>
  )
}

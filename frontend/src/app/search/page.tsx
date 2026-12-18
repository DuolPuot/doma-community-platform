import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { globalSearch } from '@/lib/cms'

export const metadata: Metadata = { title: 'Search', description: 'Search the Doma Community Platform.' }

const TYPE_ICONS: Record<string, string> = {
  story: '📜', audio: '🎵', video: '🎬', photo: '📷',
  leader: '👤', news: '📰', event: '📅',
}

const TYPE_PATHS: Record<string, string> = {
  story: 'history', audio: 'music', video: 'videos',
  photo: 'gallery', leader: 'leaders', news: 'news', event: 'events',
}

export default async function SearchPage({ searchParams }: { searchParams: { q?: string; type?: string } }) {
  const q = searchParams.q ?? ''
  const type = searchParams.type

  let results: any[] = []
  let total = 0

  if (q) {
    const filters: Record<string, string> = {}
    if (type) filters.type = type
    const res = await globalSearch(q, filters) as any
    results = res?.data ?? []
    total = res?.meta?.total ?? 0
  }

  const TYPES = ['story', 'audio', 'video', 'photo', 'leader', 'news', 'event']

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="section-title">Search</h1>

      {/* Search form */}
      <form method="GET" action="/search" className="mb-8 flex gap-3">
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Search Doma's history, music, leaders, news…"
          className="flex-1 border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary/30"
          aria-label="Search query"
        />
        <button type="submit" className="btn-primary">Search</button>
      </form>

      {/* Type filter chips */}
      {q && (
        <div className="flex flex-wrap gap-2 mb-6">
          <Link href={`/search?q=${encodeURIComponent(q)}`}
            className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${!type ? 'bg-primary text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
            All ({total})
          </Link>
          {TYPES.map((t) => (
            <Link key={t} href={`/search?q=${encodeURIComponent(q)}&type=${t}`}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-colors capitalize ${type === t ? 'bg-primary text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
              {TYPE_ICONS[t]} {t}
            </Link>
          ))}
        </div>
      )}

      {/* Results */}
      {q && results.length > 0 && (
        <div className="space-y-3">
          {results.map((r: any, i: number) => (
            <Link key={i} href={`/${TYPE_PATHS[r.type] ?? r.type}/${r.slug}`}
              className="card p-4 flex gap-4 items-start group hover:border-primary/20 border border-transparent transition-colors">
              {r.thumbnail ? (
                <Image src={r.thumbnail} alt="" width={64} height={64} className="w-16 h-16 object-cover rounded-lg shrink-0" aria-hidden="true" />
              ) : (
                <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center text-2xl shrink-0">{TYPE_ICONS[r.type]}</div>
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-medium text-accent uppercase tracking-wide capitalize">{r.type}</span>
                  {r.year && <span className="text-xs text-gray-400">{r.year}</span>}
                </div>
                <h2 className="font-semibold text-primary group-hover:text-accent transition-colors leading-snug">{r.title}</h2>
                {r.summary && <p className="text-sm text-gray-500 mt-1 line-clamp-2">{r.summary}</p>}
              </div>
            </Link>
          ))}
        </div>
      )}

      {q && results.length === 0 && (
        <div className="text-center py-16 text-gray-400">
          <p className="text-5xl mb-4">🔍</p>
          <p className="text-lg font-medium">No results for &ldquo;{q}&rdquo;</p>
          <p className="text-sm mt-2">Try different words or browse a section from the navigation.</p>
        </div>
      )}
    </div>
  )
}

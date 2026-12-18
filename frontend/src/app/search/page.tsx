import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { globalSearch } from '@/lib/cms'

export const metadata: Metadata = {
  title: 'Search',
  description: 'Search the Doma Community Platform archive.',
}

const TYPE_ICONS: Record<string, string> = {
  story: '📜', audio: '🎵', video: '🎬',
  photo: '📷', leader: '👤', news: '📰', event: '📅',
}
const TYPE_LABELS: Record<string, string> = {
  story: 'History', audio: 'Music', video: 'Videos',
  photo: 'Gallery', leader: 'Leaders', news: 'News', event: 'Events',
}
const TYPE_PATHS: Record<string, string> = {
  story: 'history', audio: 'music', video: 'videos',
  photo: 'gallery', leader: 'leaders', news: 'news', event: 'events',
}
const ALL_TYPES = ['story', 'audio', 'video', 'photo', 'leader', 'news', 'event']

export default async function SearchPage({
  searchParams,
}: {
  searchParams: { q?: string; type?: string }
}) {
  const q    = searchParams.q?.trim() ?? ''
  const type = searchParams.type

  let results: any[] = []
  let total = 0

  if (q) {
    const filters: Record<string, string> = {}
    if (type) filters.type = type
    try {
      const res = await globalSearch(q, filters) as any
      results = res?.data ?? []
      total   = res?.meta?.total ?? results.length
    } catch {
      // CMS unavailable — show empty state
    }
  }

  return (
    <div className="wrap sec">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-doma-green mb-2">Platform archive</p>
      <h1 className="font-heading text-3xl font-bold text-doma-green-dark sm:text-4xl mb-8">Search</h1>

      {/* Search form */}
      <form method="GET" action="/search" className="flex gap-3 mb-8">
        <input
          type="search" name="q" defaultValue={q}
          placeholder="Search history, music, leaders, news…"
          className="input-field flex-1"
          aria-label="Search query"
          autoFocus={!q}
        />
        <button type="submit" className="btn-green btn-md shrink-0">Search</button>
      </form>

      {/* Type filter chips */}
      {q && (
        <div className="flex flex-wrap gap-2 mb-8">
          <Link href={`/search?q=${encodeURIComponent(q)}`}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all duration-150 ${
              !type
                ? 'bg-doma-green text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}>
            All{total > 0 ? ` (${total})` : ''}
          </Link>
          {ALL_TYPES.map(t => (
            <Link key={t} href={`/search?q=${encodeURIComponent(q)}&type=${t}`}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all duration-150 ${
                type === t
                  ? 'bg-doma-sky text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}>
              {TYPE_ICONS[t]} {TYPE_LABELS[t]}
            </Link>
          ))}
        </div>
      )}

      {/* Results */}
      {q && results.length > 0 && (
        <div className="space-y-3 stagger">
          {results.map((r: any, i: number) => (
            <Link key={i} href={`/${TYPE_PATHS[r.type] ?? r.type}/${r.slug}`}
              className="card group flex gap-4 items-start p-4">
              {r.thumbnail ? (
                <Image src={r.thumbnail} alt="" width={64} height={64}
                  className="w-14 h-14 object-cover rounded-xl shrink-0" aria-hidden />
              ) : (
                <div className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl shrink-0 bg-slate-100">
                  {TYPE_ICONS[r.type]}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="chip chip-green text-[9px]">{TYPE_LABELS[r.type] ?? r.type}</span>
                  {r.year && <span className="text-xs text-slate-400">{r.year}</span>}
                </div>
                <h2 className="font-heading font-bold text-doma-green-dark group-hover:text-doma-sky transition-colors leading-snug line-clamp-2">
                  {r.title}
                </h2>
                {r.summary && (
                  <p className="text-sm text-slate-500 mt-1 line-clamp-2 leading-relaxed">{r.summary}</p>
                )}
              </div>
              <svg className="h-5 w-5 text-slate-300 group-hover:text-doma-sky transition-colors shrink-0 mt-0.5"
                fill="none" viewBox="0 0 20 20" aria-hidden>
                <path d="M7 5l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
          ))}
        </div>
      )}

      {/* Empty state */}
      {q && results.length === 0 && (
        <div className="rounded-2xl border-2 border-dashed border-slate-200 py-20 text-center animate-fade-in">
          <p className="text-5xl mb-4" aria-hidden>🔍</p>
          <p className="font-heading font-bold text-slate-700 text-xl">No results for &ldquo;{q}&rdquo;</p>
          <p className="text-sm text-slate-400 mt-2">Try different words or browse a section from the navigation.</p>
        </div>
      )}

      {/* Initial state */}
      {!q && (
        <div className="rounded-2xl border-2 border-dashed border-slate-200 py-20 text-center animate-fade-in">
          <p className="text-5xl mb-4" aria-hidden>🔍</p>
          <p className="font-heading font-bold text-slate-700 text-xl">Search the Doma archive</p>
          <p className="text-sm text-slate-400 mt-2">Type a name, place, or topic to get started.</p>
        </div>
      )}
    </div>
  )
}

import type { Metadata } from 'next'
import { Suspense } from 'react'
import Link from 'next/link'
import { getNewsArticles } from '@/lib/cms'
import LazyImage from '@/components/LazyImage'

export const metadata: Metadata = { title: 'News & Announcements', description: 'Latest news, announcements and community updates from Doma.' }

const OFFICIAL_SOURCES = [
  ['SSBC News', 'https://www.ssbc.gov.ss/'],
  ['Office of the President', 'https://www.op.gov.ss/'],
  ['SPLM Secretary General', 'https://splm.ss/secretary-general'],
  ['MICTPS Leadership', 'https://mictps.gov.ss/about-us/leadership/'],
  ['SSBC YouTube', 'https://www.youtube.com/@ssbcofficial'],
  ['SSBC News Facebook', 'https://www.facebook.com/search/pages/?q=SSBC+News'],
  ['Upper Nile Governor Facebook', 'https://www.facebook.com/search/pages/?q=Office+of+the+Governor+Upper+Nile+State'],
  ['James Koang Chuol Facebook', 'https://www.facebook.com/search/people/?q=James+Koang+Chuol'],
] as const

async function getSsbcHeadlines() {
  try {
    const response = await fetch('https://www.ssbc.gov.ss/', {
      next: { revalidate: 900 },
      signal: AbortSignal.timeout(6000),
    })
    if (!response.ok) return []
    const html = await response.text()
    const items: Array<{ title: string; url: string }> = []
    const seen = new Set<string>()
    const pattern = /href=["'](news-detail\.php\?cat=news&id=\d+)["'][^>]*>([\s\S]*?)<\/a>/gi
    let match: RegExpExecArray | null
    while ((match = pattern.exec(html)) && items.length < 6) {
      const url = `https://www.ssbc.gov.ss/${match[1]}`
      if (seen.has(url)) continue
      seen.add(url)
      const title = match[2].replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
      if (title) items.push({ title: title.slice(0, 180), url })
    }
    return items
  } catch {
    return []
  }
}

async function LiveHeadlinesSection() {
  const liveHeadlines = await getSsbcHeadlines()

  return (
    <section className="mb-10">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-doma-sky">Live national development</p>
          <h2 className="mt-1 font-heading text-2xl font-bold text-doma-green-dark">South Sudan Broadcasting Corporation</h2>
        </div>
        <a href="https://www.ssbc.gov.ss/" target="_blank" rel="noopener noreferrer" className="text-sm font-bold text-doma-sky hover:underline">Open SSBC</a>
      </div>

      {liveHeadlines.length > 0 ? (
        <div className="grid gap-3 md:grid-cols-2">
          {liveHeadlines.map((item) => (
            <a key={item.url} href={item.url} target="_blank" rel="noopener noreferrer" className="card p-5 transition hover:-translate-y-0.5">
              <span className="text-xs font-bold uppercase tracking-wide text-doma-gold">SSBC development</span>
              <h3 className="mt-2 font-heading font-bold leading-snug text-slate-900">{item.title}</h3>
              <p className="mt-3 text-xs font-bold text-doma-sky">Read official update →</p>
            </a>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-600">
          Live SSBC headlines could not be loaded. Visit <a href="https://www.ssbc.gov.ss/" target="_blank" rel="noopener noreferrer" className="font-bold text-doma-sky hover:underline">SSBC News</a> for current updates.
        </div>
      )}

      <div className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {OFFICIAL_SOURCES.map(([label, url]) => (
          <a key={label} href={url} target="_blank" rel="noopener noreferrer" className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-doma-sky-light hover:text-doma-sky">
            {label} →
          </a>
        ))}
      </div>
    </section>
  )
}

function LiveHeadlinesFallback() {
  return (
    <section className="mb-10" aria-busy="true" aria-label="Loading live national news">
      <div className="mb-4">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-doma-sky">Live national development</p>
        <h2 className="mt-1 font-heading text-2xl font-bold text-doma-green-dark">South Sudan Broadcasting Corporation</h2>
      </div>
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-600">
        Loading the latest headlines…
      </div>
    </section>
  )
}

export default async function NewsPage({ searchParams }: { searchParams: { page?: string } }) {
  const page = Number(searchParams.page ?? 1)
  const response = await getNewsArticles({ pagination: { page, pageSize: 12 } }) as any
  const articles = response?.data ?? []

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="section-title">News & Announcements</h1>

      <Suspense fallback={<LiveHeadlinesFallback />}>
        <LiveHeadlinesSection />
      </Suspense>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {articles.map((n: any) => (
          <Link key={n.id} href={`/news/${n.attributes.slug}`} className="card group">
            {n.attributes.featured_image?.data && (
              <div className="relative h-44">
                <LazyImage src={n.attributes.featured_image.data.attributes.url} alt={n.attributes.title} fill />
              </div>
            )}
            <div className="p-5">
              {n.attributes.category?.data && (
                <span className="text-xs font-medium text-accent uppercase tracking-wide">{n.attributes.category.data.attributes.name}</span>
              )}
              <h2 className="font-semibold text-primary group-hover:text-accent transition-colors mt-1 leading-snug line-clamp-2">{n.attributes.title}</h2>
              {n.attributes.summary && <p className="text-sm text-gray-500 mt-2 line-clamp-2">{n.attributes.summary}</p>}
              <p className="text-xs text-gray-400 mt-3">
                {n.attributes.publication_date
                  ? new Date(n.attributes.publication_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
                  : ''}
              </p>
            </div>
          </Link>
        ))}
      </div>

      {articles.length === 0 && (
        <div className="text-center py-16 text-gray-400"><p className="text-5xl mb-4">📰</p><p>No articles published yet.</p></div>
      )}
    </div>
  )
}

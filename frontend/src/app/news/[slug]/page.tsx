import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getNewsArticle } from '@/lib/cms'
import LazyImage from '@/components/LazyImage'
import ShareButtons from '@/components/ShareButtons'

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const res = await getNewsArticle(params.slug) as any
  const article = res?.data?.[0]
  if (!article) return { title: 'Article not found' }
  return {
    title: article.attributes.title,
    description: article.attributes.summary,
    openGraph: { images: article.attributes.featured_image?.data?.attributes?.url ? [article.attributes.featured_image.data.attributes.url] : [] },
  }
}

export default async function ArticlePage({ params }: { params: { slug: string } }) {
  const res = await getNewsArticle(params.slug) as any
  const article = res?.data?.[0]
  if (!article) notFound()

  const a = article.attributes
  const pageUrl = `${process.env.NEXT_PUBLIC_SITE_URL}/news/${a.slug}`

  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <nav className="text-sm text-gray-400 mb-6">
        <a href="/news" className="hover:text-primary">News</a> / <span className="text-gray-600">{a.title}</span>
      </nav>

      {a.category?.data && (
        <span className="text-xs font-semibold text-accent uppercase tracking-wide">{a.category.data.attributes.name}</span>
      )}

      <h1 className="text-3xl md:text-4xl font-heading font-bold text-primary mt-2 mb-4 leading-tight">{a.title}</h1>

      <div className="flex flex-wrap gap-4 text-sm text-gray-500 mb-6">
        {a.publication_date && (
          <span>📅 {new Date(a.publication_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
        )}
        {a.author?.data && <span>✍️ {a.author.data.attributes.username}</span>}
      </div>

      {a.featured_image?.data && (
        <div className="relative h-72 rounded-xl overflow-hidden mb-8">
          <LazyImage src={a.featured_image.data.attributes.url} alt={a.title} fill priority />
        </div>
      )}

      {a.summary && <p className="text-lg text-gray-600 mb-6 leading-relaxed border-l-4 border-accent pl-4">{a.summary}</p>}

      {a.body && <div className="prose prose-lg max-w-none mb-8" dangerouslySetInnerHTML={{ __html: a.body }} />}

      {/* Correction notice */}
      {a.correction_note && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6 text-sm">
          <p className="font-semibold text-yellow-800">Correction</p>
          {a.correction_date && (
            <p className="text-yellow-700 text-xs mb-1">Updated {new Date(a.correction_date).toLocaleDateString('en-GB')}</p>
          )}
          <p className="text-yellow-700">{a.correction_note}</p>
        </div>
      )}

      <ShareButtons url={pageUrl} title={a.title} />
    </article>
  )
}

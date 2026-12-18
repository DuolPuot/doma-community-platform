import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getStory } from '@/lib/cms'
import LazyImage from '@/components/LazyImage'
import VerificationBadge from '@/components/VerificationBadge'
import ShareButtons from '@/components/ShareButtons'
import MediaPlayer from '@/components/MediaPlayer'

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const res = await getStory(params.slug) as any
  const story = res?.data?.[0]
  if (!story) return { title: 'Story not found' }
  return {
    title: story.attributes.title,
    description: story.attributes.summary,
    openGraph: { images: story.attributes.featured_image?.data?.attributes?.url ? [story.attributes.featured_image.data.attributes.url] : [] },
  }
}

export default async function StoryPage({ params }: { params: { slug: string } }) {
  const res = await getStory(params.slug) as any
  const story = res?.data?.[0]
  if (!story) notFound()

  const a = story.attributes
  const pageUrl = `${process.env.NEXT_PUBLIC_SITE_URL}/history/${a.slug}`

  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      {/* Breadcrumb */}
      <nav className="text-sm text-gray-400 mb-6">
        <a href="/history" className="hover:text-primary">History</a> / <span className="text-gray-600">{a.title}</span>
      </nav>

      {a.featured_image?.data && (
        <div className="relative h-72 rounded-xl overflow-hidden mb-8">
          <LazyImage src={a.featured_image.data.attributes.url} alt={a.title} fill priority />
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3 mb-4">
        <VerificationBadge status={a.verification_status} />
        {a.date_period && <span className="text-sm text-gray-400">📅 {a.date_period}</span>}
        {a.place && <span className="text-sm text-gray-400">📍 {a.place}</span>}
        {a.language && <span className="text-sm text-gray-400">🗣 {a.language}</span>}
      </div>

      <h1 className="text-3xl font-heading font-bold text-primary mb-3">{a.title}</h1>

      {a.author_narrator && <p className="text-sm text-gray-500 mb-6">By {a.author_narrator}</p>}
      {a.summary && <p className="text-lg text-gray-600 mb-6 leading-relaxed border-l-4 border-accent pl-4">{a.summary}</p>}

      {a.body && (
        <div
          className="prose prose-lg max-w-none mb-8"
          dangerouslySetInnerHTML={{ __html: a.body }}
        />
      )}

      {/* Related audio */}
      {a.related_media?.data?.filter((m: any) => m.attributes.mime?.startsWith('audio')).map((m: any) => (
        <div key={m.id} className="mb-4">
          <MediaPlayer src={m.attributes.url} title={m.attributes.name} />
        </div>
      ))}

      {/* Source */}
      {a.source && (
        <div className="bg-gray-50 rounded-lg p-4 mb-6 text-sm text-gray-600">
          <span className="font-semibold">Source:</span> {a.source}
        </div>
      )}

      <ShareButtons url={pageUrl} title={a.title} />
    </article>
  )
}

import type { Metadata } from 'next'
import Link from 'next/link'
import { getStories } from '@/lib/cms'
import LazyImage from '@/components/LazyImage'
import VerificationBadge from '@/components/VerificationBadge'

export const metadata: Metadata = { title: 'Our History', description: 'Explore the history, oral traditions and community stories of Doma.' }

function storyTopic(tag: any) {
  return tag.attributes.slug || tag.attributes.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

function StoryCard({ story }: { story: any }) {
  const attributes = story.attributes

  return (
    <Link href={`/history/${attributes.slug}`} className="card group">
      {attributes.featured_image?.data && (
        <div className="relative h-48">
          <LazyImage src={attributes.featured_image.data.attributes.url} alt={attributes.title} fill />
        </div>
      )}
      <div className="p-5">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h2 className="font-semibold text-primary group-hover:text-accent transition-colors leading-snug">{attributes.title}</h2>
          <VerificationBadge status={attributes.verification_status} />
        </div>
        {attributes.date_period && <p className="text-xs text-gray-400 mb-2">{attributes.date_period}</p>}
        {attributes.summary && <p className="text-sm text-gray-600 line-clamp-3">{attributes.summary}</p>}
        {attributes.author_narrator && <p className="text-xs text-gray-400 mt-3">By {attributes.author_narrator}</p>}
      </div>
    </Link>
  )
}

export default async function HistoryPage({ searchParams }: { searchParams: { view?: string; topic?: string } }) {
  const view = searchParams.view === 'topics' ? 'topics' : 'timeline'
  const selectedTopic = searchParams.topic
  const response = await getStories({ pagination: { pageSize: 20 }, sort: ['date_period:asc'] }) as any
  const stories = response?.data ?? []
  const topics = new Map<string, { name: string; stories: any[] }>()

  stories.forEach((story: any) => {
    const tags = story.attributes.tags?.data ?? []
    const storyTags = tags.length
      ? tags.map((tag: any) => ({ key: storyTopic(tag), name: tag.attributes.name }))
      : [{ key: 'uncategorized', name: 'Uncategorized' }]

    storyTags.forEach(({ key, name }: { key: string; name: string }) => {
      const topic = topics.get(key) ?? { name, stories: [] }
      topic.stories.push(story)
      topics.set(key, topic)
    })
  })

  const topicEntries = Array.from(topics.entries())
  const visibleTopics = topicEntries.filter(([key]) => !selectedTopic || selectedTopic === key)

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="section-title">Our History</h1>
      <p className="text-gray-600 mb-8 max-w-2xl">Written histories, oral traditions, cultural records and community stories from Doma, Ulang County, Upper Nile State, South Sudan.</p>

      <nav className="flex gap-3 mb-8" aria-label="History view">
        {(['timeline', 'topics'] as const).map((v) => (
          <Link key={v} href={`/history?view=${v}`}
            aria-current={view === v ? 'page' : undefined}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${view === v ? 'bg-primary text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
            {v === 'timeline' ? '📅 Timeline' : '📚 Topics'}
          </Link>
        ))}
      </nav>

      {view === 'topics' && topics.size > 0 && (
        <nav className="mb-8 flex flex-wrap gap-2" aria-label="Filter history by topic">
          <Link href="/history?view=topics" aria-current={!selectedTopic ? 'page' : undefined}
            className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${!selectedTopic ? 'bg-primary text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
            All topics
          </Link>
          {topicEntries.map(([key, topic]) => (
            <Link key={key} href={`/history?view=topics&topic=${encodeURIComponent(key)}`}
              aria-current={selectedTopic === key ? 'page' : undefined}
              className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${selectedTopic === key ? 'bg-primary text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
              {topic.name}
            </Link>
          ))}
        </nav>
      )}

      {view === 'timeline' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {stories.map((story: any) => <StoryCard key={story.id} story={story} />)}
        </div>
      ) : (
        <div className="space-y-10">
          {visibleTopics.map(([key, topic]) => (
            <section key={key} aria-labelledby={`topic-${key}`}>
              <h2 id={`topic-${key}`} className="mb-5 font-heading text-xl font-bold text-primary">{topic.name}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {topic.stories.map((story: any) => <StoryCard key={`${key}-${story.id}`} story={story} />)}
              </div>
            </section>
          ))}
        </div>
      )}

      {(view === 'timeline' ? stories.length === 0 : visibleTopics.length === 0) && (
        <div className="text-center py-16 text-gray-400">
          <p className="text-5xl mb-4" aria-hidden="true">📜</p>
          <p>{stories.length === 0 ? 'No stories published yet. Check back soon.' : 'No stories found for this topic.'}</p>
        </div>
      )}
    </div>
  )
}

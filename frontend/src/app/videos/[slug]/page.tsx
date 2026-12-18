import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getVideo, getCmsAssetUrl, getYouTubeEmbedUrl, getVideoThumbnailUrl } from '@/lib/cms'
import VideoPlayer from '@/components/VideoPlayer'
import ShareButtons from '@/components/ShareButtons'

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const res = await getVideo(params.slug) as any
  const video = res?.data?.[0]
  if (!video) return { title: 'Video not found' }
  const thumbnail = getVideoThumbnailUrl(video.attributes.thumbnail_url)
  return {
    title: video.attributes.title,
    description: video.attributes.description,
    openGraph: { images: thumbnail ? [thumbnail] : [] },
  }
}

export default async function VideoPage({ params }: { params: { slug: string } }) {
  const res = await getVideo(params.slug) as any
  const video = res?.data?.[0]
  if (!video) notFound()

  const a = video.attributes
  const pageUrl = `${process.env.NEXT_PUBLIC_SITE_URL}/videos/${a.slug}`
  const thumbnail = getVideoThumbnailUrl(a.thumbnail_url)

  const qualities: { label: string; url: string }[] = []
  const uploadedVideoUrl = getCmsAssetUrl(a.video_file?.data?.attributes?.url)
  const lowResUrl = a.low_res_url && !getYouTubeEmbedUrl(a.low_res_url)
    ? getCmsAssetUrl(a.low_res_url)
    : undefined
  const standardResUrl = a.standard_res_url && !getYouTubeEmbedUrl(a.standard_res_url)
    ? getCmsAssetUrl(a.standard_res_url)
    : undefined
  if (lowResUrl) qualities.push({ label: '360p', url: lowResUrl })
  if (standardResUrl) qualities.push({ label: '720p', url: standardResUrl })
  if (qualities.length === 0) {
    const originalUrl = a.original_file_url && !getYouTubeEmbedUrl(a.original_file_url)
      ? getCmsAssetUrl(a.original_file_url)
      : uploadedVideoUrl
    if (originalUrl) qualities.push({ label: 'Original', url: originalUrl })
  }
  const embedUrl = qualities.length === 0
    ? [a.original_file_url, a.low_res_url, a.standard_res_url]
        .map(getYouTubeEmbedUrl)
        .find((url): url is string => Boolean(url))
    : undefined

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <nav className="text-sm text-gray-400 mb-6">
        <a href="/videos" className="hover:text-primary">Videos</a> / <span className="text-gray-600">{a.title}</span>
      </nav>

      {(qualities.length > 0 || embedUrl) && (
        <div className="mb-8">
          <VideoPlayer
            qualities={qualities}
            embedUrl={embedUrl}
            poster={thumbnail}
            title={a.title}
            downloadAllowed={a.download_allowed}
          />
        </div>
      )}

      <h1 className="text-3xl font-heading font-bold text-primary mb-3">{a.title}</h1>

      <div className="flex flex-wrap gap-3 mb-5 text-sm text-gray-500">
        {a.category && <span className="badge bg-primary/10 text-primary">{a.category.replace(/_/g, ' ')}</span>}
        {a.recording_date && <span>📅 {new Date(a.recording_date).toLocaleDateString('en-GB')}</span>}
        {a.location && <span>📍 {a.location}</span>}
        {a.language && <span>🗣 {a.language}</span>}
      </div>

      {a.description && <p className="text-gray-600 leading-relaxed mb-5">{a.description}</p>}
      {a.people_shown && <p className="text-sm text-gray-500 mb-5"><strong>People shown:</strong> {a.people_shown}</p>}
      {a.event_name && <p className="text-sm text-gray-500 mb-5"><strong>Event:</strong> {a.event_name}</p>}
      {a.rights && <p className="text-xs text-gray-400 mb-6">Rights: {a.rights}</p>}

      <ShareButtons url={pageUrl} title={a.title} />
    </div>
  )
}

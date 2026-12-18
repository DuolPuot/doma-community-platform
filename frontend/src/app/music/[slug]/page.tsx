import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getAudioTrack, getCmsAssetUrl } from '@/lib/cms'
import LazyImage from '@/components/LazyImage'
import MediaPlayer from '@/components/MediaPlayer'
import ShareButtons from '@/components/ShareButtons'

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const res = await getAudioTrack(params.slug) as any
  const track = res?.data?.[0]
  if (!track) return { title: 'Track not found' }
  return { title: track.attributes.title, description: track.attributes.description }
}

export default async function TrackPage({ params }: { params: { slug: string } }) {
  const res = await getAudioTrack(params.slug) as any
  const track = res?.data?.[0]
  if (!track) notFound()

  const a = track.attributes
  const pageUrl = `${process.env.NEXT_PUBLIC_SITE_URL}/music/${a.slug}`
  const uploadedAudioUrl = getCmsAssetUrl(a.audio_file?.data?.attributes?.url)
  const playbackUrl = a.web_copy_url || a.original_file_url || uploadedAudioUrl

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <nav className="text-sm text-gray-400 mb-6">
        <a href="/music" className="hover:text-primary">Music & Audio</a> / <span className="text-gray-600">{a.title}</span>
      </nav>

      <div className="flex flex-col sm:flex-row gap-6 mb-8">
        {a.artwork?.data ? (
          <div className="relative w-32 h-32 rounded-xl overflow-hidden shrink-0">
            <LazyImage src={a.artwork.data.attributes.url} alt={a.title} fill />
          </div>
        ) : (
          <div className="w-32 h-32 rounded-xl bg-primary/10 flex items-center justify-center text-5xl shrink-0">🎵</div>
        )}
        <div>
          <h1 className="text-3xl font-heading font-bold text-primary mb-2">{a.title}</h1>
          {a.singer && <p className="text-gray-600 mb-1">🎤 {a.singer}</p>}
          {a.songwriter && <p className="text-gray-500 text-sm mb-1">Written by {a.songwriter}</p>}
          {a.year && <p className="text-gray-400 text-sm">{a.year}</p>}
          <div className="flex flex-wrap gap-2 mt-2">
            {a.language && <span className="badge bg-blue-100 text-blue-800">{a.language}</span>}
            {a.category && <span className="badge bg-primary/10 text-primary">{a.category.replace(/_/g, ' ')}</span>}
            {a.genre && <span className="badge bg-gray-100 text-gray-700">{a.genre}</span>}
          </div>
        </div>
      </div>

      {/* Player */}
      {playbackUrl && (
        <div className="mb-8">
          <MediaPlayer
            src={playbackUrl}
            title={a.title}
            downloadAllowed={a.download_allowed}
            downloadUrl={a.download_allowed ? (a.original_file_url || uploadedAudioUrl || a.web_copy_url) : undefined}
          />
        </div>
      )}

      {a.description && <p className="text-gray-600 leading-relaxed mb-6">{a.description}</p>}
      {a.rights && <p className="text-xs text-gray-400 mb-6">Rights: {a.rights}</p>}

      <ShareButtons url={pageUrl} title={a.title} />
    </div>
  )
}

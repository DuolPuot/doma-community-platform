import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getAlbum, getCmsAssetUrl } from '@/lib/cms'
import LazyImage from '@/components/LazyImage'

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const res = await getAlbum(params.slug) as any
  const album = res?.data?.[0]
  if (!album) return { title: 'Album not found' }
  return { title: album.attributes.title, description: album.attributes.description }
}

export default async function AlbumPage({ params }: { params: { slug: string } }) {
  const res = await getAlbum(params.slug) as any
  const album = res?.data?.[0]
  if (!album) notFound()

  const a = album.attributes
  const photos = (a.photos?.data ?? []).filter((photo: any) => photo.attributes.privacy_status === 'public')

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <nav className="text-sm text-gray-400 mb-6">
        <a href="/gallery" className="hover:text-primary">Gallery</a> / <span className="text-gray-600">{a.title}</span>
      </nav>

      <h1 className="section-title">{a.title}</h1>
      {a.description && <p className="text-gray-600 mb-8">{a.description}</p>}

      <div className="columns-2 sm:columns-3 lg:columns-4 gap-3 space-y-3">
        {photos.map((p: any) => (
          <div key={p.id} className="break-inside-avoid rounded-lg overflow-hidden shadow-sm group relative">
            {p.attributes.image_file?.data ? (
              <LazyImage
                src={getCmsAssetUrl(p.attributes.image_file.data.attributes.url) ?? p.attributes.image_file.data.attributes.url}
                alt={p.attributes.caption || 'Community photo'}
                width={400}
                height={300}
                className="w-full h-auto"
              />
            ) : (
              <div className="bg-gray-100 h-32 flex items-center justify-center text-3xl" aria-hidden="true">📷</div>
            )}
            {p.attributes.caption && (
              <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-xs p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                {p.attributes.caption}
              </div>
            )}
          </div>
        ))}
      </div>

      {photos.length === 0 && (
        <div className="text-center py-16 text-gray-400"><p className="text-5xl mb-4">📷</p><p>No public photos in this album yet.</p></div>
      )}
    </div>
  )
}

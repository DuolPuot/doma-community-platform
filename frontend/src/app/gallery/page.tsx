import type { Metadata } from 'next'
import Link from 'next/link'
import { getAlbums, getPhotos, getCmsAssetUrl } from '@/lib/cms'
import LazyImage from '@/components/LazyImage'

export const metadata: Metadata = { title: 'Photo Gallery', description: 'Browse photographs of Doma\'s people, places, events and cultural life.' }

export default async function GalleryPage() {
  const [albumResponse, photoResponse] = await Promise.all([
    getAlbums({ pagination: { pageSize: 24 } }),
    getPhotos({
      filters: {
        privacy_status: { $eq: 'public' },
        album: { $null: true },
      },
      pagination: { pageSize: 24 },
    }),
  ]) as any
  const albums = albumResponse?.data ?? []
  const photos = photoResponse?.data ?? []

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="section-title">Photo Gallery</h1>
      <p className="text-gray-600 mb-8">Browse public community photos and albums from Doma.</p>

      {albums.length > 0 && (
        <section aria-labelledby="gallery-albums-heading" className="mb-12">
          <h2 id="gallery-albums-heading" className="mb-5 font-heading text-2xl font-bold text-doma-green-dark">Albums</h2>
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
            {albums.map((a: any) => {
              const coverPhotoUrl = a.attributes.cover_photo?.data?.attributes?.url

              return (
                <Link key={a.id} href={`/gallery/${a.attributes.slug}`} className="card group">
                  <div className="relative h-40">
                    {coverPhotoUrl ? (
                      <LazyImage src={getCmsAssetUrl(coverPhotoUrl) ?? coverPhotoUrl} alt={a.attributes.title} fill />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gray-100 text-4xl" aria-hidden="true">📷</div>
                    )}
                    <div className="absolute inset-0 bg-black/20 opacity-0 transition-opacity group-hover:opacity-100" />
                  </div>
                  <div className="p-3">
                    <p className="line-clamp-1 text-sm font-medium text-doma-green-dark transition-colors group-hover:text-doma-sky">{a.attributes.title}</p>
                    {a.attributes.category && (
                      <p className="mt-0.5 text-xs capitalize text-gray-400">{a.attributes.category.replace(/_/g, ' ')}</p>
                    )}
                  </div>
                </Link>
              )
            })}
          </div>
        </section>
      )}

      {photos.length > 0 && (
        <section aria-labelledby="community-photos-heading">
          <div className="mb-5">
            <h2 id="community-photos-heading" className="font-heading text-2xl font-bold text-doma-green-dark">Community photos</h2>
            <p className="mt-1 text-sm text-gray-600">Public photos that haven’t been added to an album.</p>
          </div>
          <div className="columns-2 gap-4 sm:columns-3 lg:columns-4">
            {photos.map((photo: any) => {
              const attributes = photo.attributes
              const image = attributes.image_file?.data?.attributes
              if (!image?.url) return null

              return (
                <figure key={photo.id} className="mb-4 break-inside-avoid overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                  <LazyImage
                    src={getCmsAssetUrl(image.url) ?? image.url}
                    alt={attributes.caption || 'Public Doma community photo'}
                    width={600}
                    height={450}
                    className="w-full"
                  />
                  {(attributes.caption || attributes.location || attributes.date_period) && (
                    <figcaption className="space-y-1 px-4 py-3">
                      {attributes.caption && <p className="text-sm font-semibold text-doma-green-dark">{attributes.caption}</p>}
                      {(attributes.location || attributes.date_period) && (
                        <p className="text-xs text-gray-500">{[attributes.location, attributes.date_period].filter(Boolean).join(' · ')}</p>
                      )}
                    </figcaption>
                  )}
                </figure>
              )
            })}
          </div>
        </section>
      )}

      {albums.length === 0 && photos.length === 0 && (
        <div className="py-16 text-center text-gray-400"><p className="mb-4 text-5xl" aria-hidden="true">📷</p><p>No public photos or albums yet.</p></div>
      )}
    </div>
  )
}

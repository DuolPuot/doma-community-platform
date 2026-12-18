import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getLeader } from '@/lib/cms'
import LazyImage from '@/components/LazyImage'
import VerificationBadge from '@/components/VerificationBadge'
import ShareButtons from '@/components/ShareButtons'

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const res = await getLeader(params.slug) as any
  const leader = res?.data?.[0]
  if (!leader) return { title: 'Leader not found' }
  return { title: leader.attributes.full_name, description: leader.attributes.biography?.substring(0, 160) }
}

export default async function LeaderPage({ params }: { params: { slug: string } }) {
  const res = await getLeader(params.slug) as any
  const leader = res?.data?.[0]
  if (!leader) notFound()

  const a = leader.attributes
  const pageUrl = `${process.env.NEXT_PUBLIC_SITE_URL}/leaders/${a.slug}`

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <nav className="text-sm text-gray-400 mb-6">
        <Link href="/leaders" className="hover:text-primary">Leadership</Link> / <span className="text-gray-600">{a.full_name}</span>
      </nav>

      <div className="flex flex-col sm:flex-row gap-6 mb-8">
        {a.portrait?.data ? (
          <div className="relative w-32 h-32 rounded-full overflow-hidden shrink-0 shadow-md">
            <LazyImage src={a.portrait.data.attributes.url} alt={a.full_name} fill />
          </div>
        ) : (
          <div className="w-32 h-32 rounded-full bg-primary/10 flex items-center justify-center text-5xl shrink-0">👤</div>
        )}
        <div className="flex-1">
          <h1 className="text-3xl font-heading font-bold text-primary leading-tight">{a.full_name}</h1>
          {a.public_title && <p className="text-lg text-accent font-medium mt-1">{a.public_title}</p>}
          <div className="flex flex-wrap gap-2 mt-3">
            <VerificationBadge status={a.verification_status} />
            {a.is_current && <span className="badge bg-green-100 text-green-700">Current</span>}
            <span className="badge bg-primary/10 text-primary capitalize">{a.leadership_category?.replace(/_/g, ' ')}</span>
          </div>
        </div>
      </div>

      {/* Key details */}
      <div className="bg-gray-50 rounded-xl p-5 mb-8 grid grid-cols-2 gap-4 text-sm">
        {a.institution && <div><span className="font-semibold text-gray-700">Institution</span><p className="text-gray-600">{a.institution}</p></div>}
        {a.position && <div><span className="font-semibold text-gray-700">Position</span><p className="text-gray-600">{a.position}</p></div>}
        {a.locality && <div><span className="font-semibold text-gray-700">Locality</span><p className="text-gray-600">{a.locality}</p></div>}
        <div>
          <span className="font-semibold text-gray-700">Period</span>
          <p className="text-gray-600">{a.start_year || 'Unknown'} – {a.is_current ? 'Present' : (a.end_year || 'Unknown')}</p>
        </div>
      </div>

      {/* Predecessor / Successor */}
      {(a.predecessor?.data || a.successor?.data) && (
        <div className="flex gap-6 mb-8 text-sm">
          {a.predecessor?.data && (
            <div>
              <span className="text-xs text-gray-400 uppercase tracking-wide">Preceded by</span>
              <Link href={`/leaders/${a.predecessor.data.attributes.slug}`} className="block font-medium text-primary hover:text-accent mt-0.5">
                {a.predecessor.data.attributes.full_name}
              </Link>
            </div>
          )}
          {a.successor?.data && (
            <div>
              <span className="text-xs text-gray-400 uppercase tracking-wide">Succeeded by</span>
              <Link href={`/leaders/${a.successor.data.attributes.slug}`} className="block font-medium text-primary hover:text-accent mt-0.5">
                {a.successor.data.attributes.full_name}
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Biography */}
      {a.biography && (
        <div className="mb-8">
          <h2 className="text-xl font-heading font-bold text-primary mb-3">Biography</h2>
          <div className="prose prose-lg max-w-none" dangerouslySetInnerHTML={{ __html: a.biography }} />
        </div>
      )}

      {a.achievements && (
        <div className="mb-8">
          <h2 className="text-xl font-heading font-bold text-primary mb-3">Achievements & Contributions</h2>
          <p className="text-gray-600 leading-relaxed">{a.achievements}</p>
        </div>
      )}

      {a.sources && (
        <div className="bg-gray-50 rounded-lg p-4 mb-8 text-sm text-gray-600">
          <span className="font-semibold">Sources:</span> {a.sources}
        </div>
      )}

      <ShareButtons url={pageUrl} title={a.full_name} />
    </div>
  )
}

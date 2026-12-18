import type { Metadata } from 'next'
import Link from 'next/link'
import { getLeaders } from '@/lib/cms'
import LazyImage from '@/components/LazyImage'
import VerificationBadge from '@/components/VerificationBadge'

export const metadata: Metadata = { title: 'Community Leadership', description: 'Discover past and present leaders of Doma across political, traditional, religious, government, community and other categories.' }

const CATEGORIES = [
  { key: 'all', label: 'All Leaders' },
  { key: 'political', label: 'Political' },
  { key: 'government_admin', label: 'Government & Admin' },
  { key: 'community_org', label: 'Community' },
  { key: 'religious', label: 'Religious' },
  { key: 'traditional', label: 'Traditional' },
  { key: 'other', label: 'Other' },
]

export default async function LeadersPage({ searchParams }: { searchParams: { category?: string; current?: string } }) {
  const category = searchParams.category ?? 'all'
  const currentOnly = searchParams.current === 'true'

  const filters: Record<string, unknown> = {}
  if (category !== 'all') filters.leadership_category = { $eq: category }
  if (currentOnly) filters.is_current = true

  const response = await getLeaders({ filters, pagination: { pageSize: 30 } }) as any
  const leaders = response?.data ?? []

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="section-title">Community Leadership</h1>
      <p className="text-gray-600 mb-8 max-w-2xl">A structured historical and current directory of Doma&apos;s leaders across all categories and periods.</p>

      {/* Category filter */}
      <div className="flex flex-wrap gap-2 mb-4">
        {CATEGORIES.map((c) => (
          <Link key={c.key} href={`/leaders?category=${c.key}${currentOnly ? '&current=true' : ''}`}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${category === c.key ? 'bg-primary text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
            {c.label}
          </Link>
        ))}
      </div>

      {/* Current/former toggle */}
      <div className="flex gap-3 mb-8">
        <Link href={`/leaders?category=${category}`}
          className={`text-sm px-3 py-1.5 rounded-full transition-colors ${!currentOnly ? 'bg-accent text-primary-dark font-semibold' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
          All
        </Link>
        <Link href={`/leaders?category=${category}&current=true`}
          className={`text-sm px-3 py-1.5 rounded-full transition-colors ${currentOnly ? 'bg-accent text-primary-dark font-semibold' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
          Current Leaders Only
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
        {leaders.map((l: any) => (
          <Link key={l.id} href={`/leaders/${l.attributes.slug}`} className="card group p-4 flex flex-col items-center text-center gap-2">
            {l.attributes.portrait?.data ? (
              <div className="relative w-20 h-20 rounded-full overflow-hidden">
                <LazyImage src={l.attributes.portrait.data.attributes.url} alt={l.attributes.full_name} fill />
              </div>
            ) : (
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center text-3xl">👤</div>
            )}
            <div>
              <p className="font-semibold text-sm text-primary group-hover:text-accent transition-colors leading-tight">{l.attributes.full_name}</p>
              {l.attributes.public_title && <p className="text-xs text-gray-500 mt-0.5">{l.attributes.public_title}</p>}
              {l.attributes.locality && <p className="text-xs text-gray-400">{l.attributes.locality}</p>}
            </div>
            <VerificationBadge status={l.attributes.verification_status} />
            {l.attributes.is_current && <span className="badge bg-green-100 text-green-700">Current</span>}
          </Link>
        ))}
      </div>

      {leaders.length === 0 && (
        <div className="text-center py-16 text-gray-400"><p className="text-5xl mb-4">👤</p><p>No leaders found for this filter.</p></div>
      )}
    </div>
  )
}

import type { Metadata } from 'next'
import Link from 'next/link'
import { getEvents } from '@/lib/cms'

export const metadata: Metadata = { title: 'Events', description: 'Upcoming and past community events from Doma.' }

export default async function EventsPage() {
  const response = await getEvents({ pagination: { pageSize: 20 } }) as any
  const events = response?.data ?? []
  const now = new Date()
  const upcoming = events.filter((e: any) => new Date(e.attributes.event_date) >= now)
  const past     = events.filter((e: any) => new Date(e.attributes.event_date) <  now)

  function EventCard({ e }: { e: any }) {
    const a = e.attributes
    const date = new Date(a.event_date)
    return (
      <div className="card p-5">
        <div className="flex gap-4">
          <div className="shrink-0 w-14 h-14 bg-primary rounded-lg flex flex-col items-center justify-center text-white">
            <span className="text-xs font-medium">{date.toLocaleDateString('en-GB', { month: 'short' })}</span>
            <span className="text-xl font-bold leading-none">{date.getDate()}</span>
          </div>
          <div>
            <h2 className="font-semibold text-primary">{a.name}</h2>
            {a.location && <p className="text-sm text-gray-500 mt-0.5">📍 {a.location}</p>}
            {a.organiser && <p className="text-sm text-gray-400 mt-0.5">Organised by {a.organiser}</p>}
            {a.description && <div className="text-sm text-gray-600 mt-2 line-clamp-2 prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: a.description }} />}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="section-title">Community Events</h1>

      {upcoming.length > 0 && (
        <section className="mb-10">
          <h2 className="text-xl font-heading font-semibold text-primary mb-4">Upcoming Events</h2>
          <div className="space-y-4">{upcoming.map((e: any) => <EventCard key={e.id} e={e} />)}</div>
        </section>
      )}

      {past.length > 0 && (
        <section>
          <h2 className="text-xl font-heading font-semibold text-gray-500 mb-4">Past Events</h2>
          <div className="space-y-4 opacity-75">{past.map((e: any) => <EventCard key={e.id} e={e} />)}</div>
        </section>
      )}

      {events.length === 0 && (
        <div className="text-center py-16 text-gray-400"><p className="text-5xl mb-4">📅</p><p>No events listed yet.</p></div>
      )}
    </div>
  )
}

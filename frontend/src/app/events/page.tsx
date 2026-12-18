import type { Metadata } from 'next'
import { getEvents } from '@/lib/cms'

export const metadata: Metadata = {
  title: 'Events',
  description: 'Upcoming and past community events from Doma.',
}

export default async function EventsPage() {
  const response = await getEvents({ pagination: { pageSize: 20 } }) as any
  const events   = response?.data ?? []
  const now      = new Date()
  const upcoming = events.filter((e: any) => new Date(e.attributes.event_date) >= now)
  const past     = events.filter((e: any) => new Date(e.attributes.event_date) <  now)

  function EventCard({ e, dim = false }: { e: any; dim?: boolean }) {
    const a    = e.attributes
    const date = new Date(a.event_date)
    const mon  = date.toLocaleDateString('en-GB', { month: 'short' })
    const day  = date.getDate()
    return (
      <article className={`card group flex gap-4 p-5 ${dim ? 'opacity-70' : ''}`}>
        {/* Date badge */}
        <div className="shrink-0 w-14 h-14 rounded-xl flex flex-col items-center justify-center text-white text-center"
          style={{ background: 'linear-gradient(135deg, #15803d, #0369a1)' }}>
          <span className="text-[9px] font-bold uppercase tracking-wider opacity-80">{mon}</span>
          <span className="text-2xl font-black leading-none">{day}</span>
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="font-heading font-bold text-doma-green-dark group-hover:text-doma-sky transition-colors line-clamp-2 leading-snug">
            {a.name}
          </h2>
          <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1.5">
            {a.location && (
              <p className="text-xs text-slate-500 flex items-center gap-1">
                <span aria-hidden>📍</span> {a.location}
              </p>
            )}
            {a.organiser && (
              <p className="text-xs text-slate-400 flex items-center gap-1">
                <span aria-hidden>👤</span> {a.organiser}
              </p>
            )}
          </div>
          {a.description && (
            <div className="mt-2 text-sm text-slate-600 line-clamp-2 prose prose-sm max-w-none"
              dangerouslySetInnerHTML={{ __html: a.description }} />
          )}
        </div>
      </article>
    )
  }

  return (
    <div className="wrap sec">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-doma-green mb-2">What&apos;s happening</p>
      <h1 className="font-heading text-3xl font-bold text-doma-green-dark sm:text-4xl mb-10">Community Events</h1>

      {events.length === 0 && (
        <div className="rounded-2xl border-2 border-dashed border-slate-200 py-20 text-center animate-fade-in">
          <p className="text-5xl mb-4" aria-hidden>📅</p>
          <p className="font-heading font-bold text-slate-600 text-lg">No events listed yet.</p>
          <p className="text-sm text-slate-400 mt-1">Check back soon for upcoming community events.</p>
        </div>
      )}

      {upcoming.length > 0 && (
        <section className="mb-12">
          <h2 className="font-heading text-xl font-bold text-doma-green-dark mb-5 flex items-center gap-2">
            <span className="w-1 h-6 rounded-full bg-doma-green inline-block" aria-hidden />
            Upcoming Events
          </h2>
          <div className="space-y-4 stagger">
            {upcoming.map((e: any) => <EventCard key={e.id} e={e} />)}
          </div>
        </section>
      )}

      {past.length > 0 && (
        <section>
          <h2 className="font-heading text-xl font-bold text-slate-400 mb-5 flex items-center gap-2">
            <span className="w-1 h-6 rounded-full bg-slate-300 inline-block" aria-hidden />
            Past Events
          </h2>
          <div className="space-y-4">
            {past.map((e: any) => <EventCard key={e.id} e={e} dim />)}
          </div>
        </section>
      )}
    </div>
  )
}

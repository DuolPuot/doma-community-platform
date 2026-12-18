'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import {
  HiBell,
  HiCalendar,
  HiCog,
  HiCollection,
  HiDocumentText,
  HiLogout,
  HiMusicNote,
  HiPhotograph,
  HiSearch,
  HiUsers,
  HiVideoCamera,
  HiViewGrid,
} from 'react-icons/hi'

type SessionUser = {
  id: number
  username: string
  email: string
  firstName: string
  lastName: string
  jobTitle: string
  cmsAccess: boolean
  role: { name?: string; type?: string } | null
}

type DashboardCounts = Record<string, number>
type Submission = {
  id: number
  attributes?: {
    content_type?: string
    status?: string
    submitted_data?: { title?: string }
  }
}

type Notification = {
  id: number
  attributes?: {
    title?: string
    message?: string
    read?: boolean
  }
}

const NAV_ITEMS = [
  { label: 'Overview', icon: HiViewGrid, href: '/dashboard', active: true },
  { label: 'Stories', icon: HiDocumentText, href: '/history' },
  { label: 'News', icon: HiCollection, href: '/news' },
  { label: 'Events', icon: HiCalendar, href: '/events' },
  { label: 'Media', icon: HiMusicNote, href: '/music' },
  { label: 'Videos', icon: HiVideoCamera, href: '/videos' },
  { label: 'Gallery', icon: HiPhotograph, href: '/gallery' },
  { label: 'Leadership', icon: HiUsers, href: '/leaders' },
]

export default function DashboardPage() {
  const [user, setUser] = useState<SessionUser | null>(null)
  const [counts, setCounts] = useState<DashboardCounts>({})
  const [submissions, setSubmissions] = useState<Submission[]>([])
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [profile, setProfile] = useState({ firstName: '', lastName: '', jobTitle: '' })
  const [profileNotice, setProfileNotice] = useState('')
  const [isSavingProfile, setIsSavingProfile] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    async function load() {
      try {
        const session = await fetch('/api/auth/session', { cache: 'no-store' })
        if (!session.ok) {
          window.location.assign('/login')
          return
        }
        const sessionResult = await session.json()
        if (active) {
          setUser(sessionResult.user)
          setProfile({
            firstName: sessionResult.user.firstName || '',
            lastName: sessionResult.user.lastName || '',
            jobTitle: sessionResult.user.jobTitle || '',
          })
        }

        const stats = await fetch('/api/dashboard/stats', { cache: 'no-store' })
        if (stats.ok) {
          const result = await stats.json()
          if (active) setCounts(result.counts || {})
        }

        const submissionsResponse = await fetch('/api/submissions/mine', { cache: 'no-store' })
        if (submissionsResponse.ok) {
          const result = await submissionsResponse.json()
          if (active) setSubmissions(result.submissions || [])
        }

        const notificationsResponse = await fetch('/api/notifications', { cache: 'no-store' })
        if (notificationsResponse.ok) {
          const result = await notificationsResponse.json()
          if (active) setNotifications(result.notifications || [])
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    load()
    return () => { active = false }
  }, [])

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    window.location.assign('/login')
  }

  async function reviewSubmission(id: number, status: string) {
    const response = await fetch(`/api/submissions/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, reviewerNote: '' }),
    })
    if (response.ok) {
      setSubmissions((items) => items.map((item) =>
        item.id === id
          ? { ...item, attributes: { ...item.attributes, status } }
          : item,
      ))
    }
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setProfileNotice('')
    setIsSavingProfile(true)
    try {
      const response = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Your profile could not be updated.')
      setProfile({
        firstName: result.user.firstName,
        lastName: result.user.lastName,
        jobTitle: result.user.jobTitle,
      })
      setUser((current) => current ? { ...current, ...result.user } : current)
      setProfileNotice('Profile saved.')
    } catch (error) {
      setProfileNotice(error instanceof Error ? error.message : 'Your profile could not be updated.')
    } finally {
      setIsSavingProfile(false)
    }
  }

  async function markNotificationsRead() {
    const response = await fetch('/api/notifications', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ readAll: true }),
    })
    if (response.ok) {
      setNotifications((items) => items.map((item) => ({
        ...item,
        attributes: { ...item.attributes, read: true },
      })))
    }
  }

  const cards = [
    { label: 'Stories', value: counts.stories ?? 0, change: 'Archive', icon: HiDocumentText, tone: 'green' },
    { label: 'News articles', value: counts.news ?? 0, change: 'Published', icon: HiCollection, tone: 'sky' },
    { label: 'Events', value: counts.events ?? 0, change: 'Community', icon: HiCalendar, tone: 'gold' },
    { label: 'Media items', value: (counts.media ?? 0) + (counts.videos ?? 0), change: 'Audio & video', icon: HiMusicNote, tone: 'purple' },
  ]

  const isContentManager = ['doma-demo-editor', 'doma-demo-api-admin'].includes(user?.role?.type || '')
  const displayName = [user?.firstName, user?.lastName].filter(Boolean).join(' ') || user?.username || 'Member'

  const cardTones: Record<string, string> = {
    green: 'bg-doma-green-pale text-doma-green border-doma-green-light/30',
    sky: 'bg-doma-sky-pale text-doma-sky border-doma-sky-light/30',
    gold: 'bg-doma-gold-pale text-doma-gold border-doma-gold-light/30',
    purple: 'bg-violet-50 text-violet-600 border-violet-200',
  }

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-slate-50">
      <aside className="fixed left-0 top-0 z-20 hidden h-screen w-64 border-r border-slate-200 bg-white lg:flex lg:flex-col">
        <div className="px-5 py-6">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">Doma workspace</p>
        </div>
        <nav className="flex-1 space-y-1 px-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.label}
                href={item.href}
                className={item.active
                  ? 'flex items-center gap-3 rounded-xl border border-doma-sky-light/30 bg-doma-sky-pale px-3 py-2.5 text-sm font-bold text-doma-sky'
                  : 'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-500 transition hover:bg-slate-50 hover:text-slate-800'}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                {item.label}
              </Link>
            )
          })}
          {user?.cmsAccess && (
            <a
              href={`${(process.env.NEXT_PUBLIC_CMS_URL || 'http://localhost:1337').replace(/\/$/, '')}/admin`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-500 transition hover:bg-slate-50 hover:text-slate-800"
            >
              <HiCog className="h-5 w-5" aria-hidden="true" />
              CMS
            </a>
          )}
        </nav>
        <div className="m-3 rounded-2xl border border-slate-200 p-3">
          <p className="truncate text-sm font-bold text-slate-800">{displayName}</p>
          <p className="mt-0.5 truncate text-xs text-slate-500">{user?.role?.name || 'Authenticated'}</p>
          <button type="button" onClick={logout} className="mt-3 flex w-full items-center gap-2 rounded-lg px-2 py-2 text-xs font-bold text-slate-500 hover:bg-slate-50 hover:text-red-600">
            <HiLogout className="h-4 w-4" aria-hidden="true" />
            Sign out
          </button>
        </div>
      </aside>

      <main className="lg:ml-64">
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-5 backdrop-blur lg:px-8">
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-400">Workspace</span>
            <span className="text-slate-300">/</span>
            <span className="text-sm font-bold text-slate-800">Dashboard</span>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" aria-label="Search" className="hidden h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm text-slate-400 sm:flex">
              <HiSearch className="h-4 w-4" />
              Search
            </button>
            <button type="button" aria-label="Notifications" className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500">
              <HiBell className="h-4 w-4" />
              {notifications.filter((item) => !item.attributes?.read).length > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-black text-white">
                  {notifications.filter((item) => !item.attributes?.read).length}
                </span>
              )}
            </button>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-doma-sky-mid to-violet-600 text-sm font-black text-white">
              {(user?.firstName?.[0] || user?.username?.[0] || 'D').toUpperCase()}
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-6xl px-5 py-8 lg:px-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-400">Community workspace</p>
              <h1 className="mt-2 font-heading text-3xl font-black text-slate-900">
                Welcome back, <span className="text-doma-sky">{displayName}</span>
              </h1>
              <p className="mt-2 text-sm text-slate-500">
                {isContentManager ? 'Manage and review Doma community content.' : 'Your Doma Community account and personal workspace.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              {user?.role?.type === 'doma-demo-api-admin' && (
                <Link
                  href="/admin/settings/users"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 transition hover:border-doma-sky-light hover:text-doma-sky"
                >
                  <HiUsers className="h-4 w-4" aria-hidden="true" />
                  Manage users
                </Link>
              )}
              {user?.cmsAccess && (
                <a
                  href={`${(process.env.NEXT_PUBLIC_CMS_URL || 'http://localhost:1337').replace(/\/$/, '')}/admin`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-sky rounded-xl px-5 py-3"
                >
                  <HiCog className="h-4 w-4" aria-hidden="true" />
                  Open Strapi CMS
                </a>
              )}
            </div>
          </div>

          {loading ? (
            <div className="mt-8 grid animate-pulse gap-4 sm:grid-cols-2">
              {[0, 1, 2, 3].map((item) => <div key={item} className="h-36 rounded-2xl bg-slate-200" />)}
            </div>
          ) : (
            <>
              {isContentManager && <section className="mt-8 grid gap-4 sm:grid-cols-2">
                {cards.map((card) => {
                  const Icon = card.icon
                  return (
                    <article key={card.label} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-sm font-semibold text-slate-500">{card.label}</p>
                          <p className="mt-3 text-4xl font-black tracking-tight text-slate-900">{card.value}</p>
                        </div>
                        <div className={`flex h-11 w-11 items-center justify-center rounded-xl border ${cardTones[card.tone]}`}>
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </div>
                      </div>
                      <p className="mt-5 text-xs font-bold text-slate-400">{card.change}</p>
                    </article>
                  )
                })}
              </section>}

              {isContentManager && <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
                <div className="flex items-center justify-between border-b border-slate-100 pb-5">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-400">Content overview</p>
                    <h2 className="mt-1 text-lg font-black text-slate-900">Published collection totals</h2>
                  </div>
                  {user?.cmsAccess && <a href={`${(process.env.NEXT_PUBLIC_CMS_URL || 'http://localhost:1337').replace(/\/$/, '')}/admin`} target="_blank" rel="noreferrer" className="text-sm font-bold text-doma-sky">
                    Manage in CMS →
                  </a>}
                </div>
                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                  {[
                    ['Stories', counts.stories ?? 0, 'bg-violet-500'],
                    ['News', counts.news ?? 0, 'bg-doma-sky-mid'],
                    ['Leadership', counts.leaders ?? 0, 'bg-doma-gold-mid'],
                    ['Photos', counts.photos ?? 0, 'bg-doma-green-mid'],
                  ].map(([label, value, color]) => (
                    <div key={String(label)}>
                      <div className="flex items-end justify-between">
                        <span className="text-sm font-semibold text-slate-600">{label}</span>
                        <span className="text-xl font-black text-slate-900">{value}</span>
                      </div>
                      <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                        <div className={`h-full rounded-full ${color}`} style={{ width: `${Math.min(100, Number(value) * 12)}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </section>}

              <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
                <div className="flex items-center justify-between border-b border-slate-100 pb-5">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-400">Community intake</p>
                    <h2 className="mt-1 text-lg font-black text-slate-900">Recent submissions</h2>
                  </div>
                  {user?.cmsAccess && isContentManager && <a href={`${(process.env.NEXT_PUBLIC_CMS_URL || 'http://localhost:1337').replace(/\/$/, '')}/admin/content-manager/collectionType/api::submission.submission`} target="_blank" rel="noreferrer" className="text-sm font-bold text-doma-sky">
                    Review submissions →
                  </a>}
                </div>
                {submissions.length === 0 ? (
                  <p className="mt-5 text-sm text-slate-500">No submissions have been received.</p>
                ) : (
                  <div className="mt-4 divide-y divide-slate-100">
                    {submissions.slice(0, 8).map((submission) => (
                      <div key={submission.id} className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-slate-800">
                            {submission.attributes?.submitted_data?.title || submission.attributes?.content_type || 'Untitled submission'}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">{submission.attributes?.content_type}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
                            {submission.attributes?.status || 'pending'}
                          </span>
                          {['doma-demo-editor', 'doma-demo-api-admin'].includes(user?.role?.type || '') && (
                            <select
                              aria-label={`Review submission ${submission.id}`}
                              value={submission.attributes?.status || 'pending'}
                              onChange={(event) => reviewSubmission(submission.id, event.target.value)}
                              className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs font-bold text-slate-700"
                            >
                              <option value="pending">Pending</option>
                              <option value="under_review">Under review</option>
                              <option value="approved">Approved</option>
                              <option value="changes_requested">Changes requested</option>
                              <option value="rejected">Rejected</option>
                            </select>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
              <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
                <div className="border-b border-slate-100 pb-4">
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-400">Account settings</p>
                  <h2 className="mt-1 text-lg font-black text-slate-900">Your profile</h2>
                </div>
                <form onSubmit={saveProfile} className="mt-5 grid gap-4 sm:grid-cols-2">
                  <label className="text-sm font-semibold text-slate-700">
                    First name
                    <input required maxLength={80} value={profile.firstName} onChange={(event) => setProfile({ ...profile, firstName: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-doma-sky-mid" />
                  </label>
                  <label className="text-sm font-semibold text-slate-700">
                    Last name
                    <input required maxLength={80} value={profile.lastName} onChange={(event) => setProfile({ ...profile, lastName: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-doma-sky-mid" />
                  </label>
                  <label className="text-sm font-semibold text-slate-700">
                    Job title
                    <input maxLength={120} value={profile.jobTitle} onChange={(event) => setProfile({ ...profile, jobTitle: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-doma-sky-mid" />
                  </label>
                  <label className="text-sm font-semibold text-slate-700">
                    Email address
                    <input disabled value={user?.email || ''} className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-500" />
                  </label>
                  <div className="flex items-center justify-between gap-3 sm:col-span-2">
                    <div>
                      <p role="status" className="text-sm text-slate-600">{profileNotice}</p>
                      <Link href="/forgot-password" className="mt-1 inline-block text-xs font-bold text-doma-sky hover:underline">
                        Reset password
                      </Link>
                    </div>
                    <button type="submit" disabled={isSavingProfile} className="btn-sky rounded-xl px-4 py-2.5 text-sm disabled:opacity-60">
                      {isSavingProfile ? 'Saving…' : 'Save profile'}
                    </button>
                  </div>
                </form>
              </section>
              {notifications.length > 0 && (
                <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-400">Notifications</p>
                    {notifications.some((item) => !item.attributes?.read) && (
                      <button type="button" onClick={markNotificationsRead} className="text-xs font-bold text-doma-sky hover:underline">
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="mt-4 divide-y divide-slate-100">
                    {notifications.slice(0, 5).map((notification) => (
                      <div key={notification.id} className="py-3">
                        <p className="text-sm font-bold text-slate-800">{notification.attributes?.title}</p>
                        <p className="mt-1 text-xs leading-relaxed text-slate-500">{notification.attributes?.message}</p>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  )
}

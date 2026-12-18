import type { Metadata } from 'next'
import Link from 'next/link'
import { getStories, getNewsArticles, getAudioTracks, getVideos, getAlbums, getPhotos, getLeaders, getCmsAssetUrl, getVideoThumbnailUrl } from '@/lib/cms'
import LazyImage from '@/components/LazyImage'
import { FaFacebook, FaTelegram } from 'react-icons/fa'

export const metadata: Metadata = {
  title: 'Doma Community Platform — Chie-Kueth, South Sudan',
  description: 'Digital home of the Doma community — history, music, videos, photos, leadership and news from Ulang County, South Sudan.',
}

/* ─────────────────────────────────────────────────────────
   SECTION HEADER
───────────────────────────────────────────────────────── */
function SH({ title, href, color = '#0a3d1e' }: { title: string; href: string; color?: string }) {
  return (
    <div className="sec-head">
      <div className="flex items-center gap-3">
        <div className="w-1 h-7 rounded-full flex-shrink-0" style={{ background: color }} />
        <h2 className="sec-title">{title}</h2>
      </div>
      <Link href={href} className="sec-link">
        View all
        <svg className="w-4 h-4" fill="none" viewBox="0 0 16 16">
          <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </Link>
    </div>
  )
}

function EmptySection({ label }: { label: string }) {
  return (
    <p className="rounded-xl border border-dashed border-slate-200 bg-white/70 px-4 py-6 text-center text-sm text-slate-500">
      No {label} have been published yet. Check back soon.
    </p>
  )
}

/* ─────────────────────────────────────────────────────────
   PAGE
───────────────────────────────────────────────────────── */
export default async function HomePage() {
  const [rs, rn, rt, rv, ra, rp, rl] = await Promise.allSettled([
    getStories({ pagination: { pageSize: 3 } }),
    getNewsArticles({ pagination: { pageSize: 4 } }),
    getAudioTracks({ pagination: { pageSize: 4 } }),
    getVideos({ pagination: { pageSize: 3 } }),
    getAlbums({ pagination: { pageSize: 4 } }),
    getPhotos({
      filters: {
        privacy_status: { $eq: 'public' },
        album: { $null: true },
      },
      pagination: { pageSize: 4 },
    }),
    getLeaders({ pagination: { pageSize: 4 } }),
  ])

  const S = rs.status === 'fulfilled' ? (rs.value as any).data ?? [] : []
  const N = rn.status === 'fulfilled' ? (rn.value as any).data ?? [] : []
  const T = rt.status === 'fulfilled' ? (rt.value as any).data ?? [] : []
  const V = rv.status === 'fulfilled' ? (rv.value as any).data ?? [] : []
  const A = ra.status === 'fulfilled' ? (ra.value as any).data ?? [] : []
  const P = rp.status === 'fulfilled' ? (rp.value as any).data ?? [] : []
  const L = rl.status === 'fulfilled' ? (rl.value as any).data ?? [] : []
  const unavailableSections = [
    { name: 'History', result: rs },
    { name: 'News', result: rn },
    { name: 'Music', result: rt },
    { name: 'Videos', result: rv },
    { name: 'Gallery', result: ra },
    { name: 'Photos', result: rp },
    { name: 'Leadership', result: rl },
  ].filter(({ result }) => result.status === 'rejected').map(({ name }) => name)

  return (
    <>

      {/* ════════════════════════════════════════
          HERO
      ════════════════════════════════════════ */}
      <section
        className="relative overflow-hidden grid-lines"
        style={{
          background: 'linear-gradient(155deg, #061910 0%, #0a3d1e 30%, #0d5a2d 55%, #0c4a6e 85%, #0369a1 100%)',
          minHeight: '88vh',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Background glows — purely decorative */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full opacity-20" style={{ background: 'radial-gradient(#38bdf8, transparent 70%)', filter: 'blur(48px)' }} />
          <div className="absolute bottom-0 -left-24 w-80 h-80 rounded-full opacity-15" style={{ background: 'radial-gradient(#fbbf24, transparent 70%)', filter: 'blur(48px)' }} />
        </div>

        {/* Hero content */}
        <div className="wrap relative z-10 flex-1 flex items-center py-20 md:py-28">
          <div className="max-w-2xl mx-auto text-center w-full">

            {/* Location pill */}
            <div
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold tracking-widest uppercase mb-7"
              style={{ background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.3)', color: '#fcd34d' }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-doma-gold-light animate-pulse-dot inline-block" />
              Ulang County · Upper Nile State · South Sudan
            </div>

            {/* Emblem */}
            <div className="flex justify-center mb-6">
              <div
                className="w-20 h-20 rounded-full flex items-center justify-center font-heading font-black text-doma-ink text-4xl animate-float"
                style={{
                  background: 'linear-gradient(135deg, #fcd34d 0%, #f59e0b 100%)',
                  boxShadow: '0 0 0 6px rgba(245,158,11,0.15), 0 8px 32px rgba(245,158,11,0.4)',
                }}
              >D</div>
            </div>

            {/* Headline */}
            <h1
              className="font-heading font-black text-white mb-3 text-balance"
              style={{ fontSize: 'clamp(2.2rem, 5.5vw, 3.8rem)', lineHeight: 1.1, letterSpacing: '-0.02em' }}
            >
              Doma Community{' '}
              <span className="text-gold-grad">Platform</span>
            </h1>

            <p className="font-heading italic font-bold text-lg mb-2" style={{ color: '#fcd34d' }}>
              Chie-Kueth — Family of Kueth
            </p>
            <p className="text-xs tracking-[0.2em] uppercase mb-7" style={{ color: 'rgba(255,255,255,0.4)' }}>
              Ulang County · Upper Nile State · Republic of South Sudan
            </p>

            <p className="text-base md:text-lg leading-relaxed mb-9 text-balance" style={{ color: 'rgba(255,255,255,0.68)' }}>
              A community-managed digital home preserving the history, identity, culture,
              music, leadership and current affairs of Doma for current and future generations.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center mb-8">
              <Link href="/history" className="btn-gold btn-lg">📜 Explore Our History</Link>
              <Link href="/contribute" className="btn-ghost btn-lg">✍️ Contribute Content</Link>
            </div>

            {/* Social */}
            <div className="flex justify-center gap-6">
              {process.env.NEXT_PUBLIC_FACEBOOK_URL && (
                <a href={process.env.NEXT_PUBLIC_FACEBOOK_URL} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm transition-colors hover:text-white" style={{ color: 'rgba(255,255,255,0.4)' }}>
                  <FaFacebook className="h-4 w-4" /> Facebook
                </a>
              )}
              {process.env.NEXT_PUBLIC_TELEGRAM_URL && (
                <a href={process.env.NEXT_PUBLIC_TELEGRAM_URL} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm transition-colors hover:text-white" style={{ color: 'rgba(255,255,255,0.4)' }}>
                  <FaTelegram className="h-4 w-4" /> Telegram
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Stats ribbon */}
        <div className="glass-dark relative z-10">
          <div className="wrap py-4">
            <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-white/[0.07]">
              {[
                { n: '1,000+', label: 'Community Members' },
                { n: 'Ulang',  label: 'County, South Sudan' },
                { n: '24 / 7', label: 'Gatwech Kueth Bot' },
                { n: 'Free',   label: 'Open Platform' },
              ].map((s, i) => (
                <div key={i} className="flex flex-col items-center py-4 px-6 text-center gap-0.5">
                  <p className="font-heading font-black text-2xl" style={{ color: '#fcd34d' }}>{s.n}</p>
                  <p className="text-[11px]" style={{ color: 'rgba(255,255,255,0.42)' }}>{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Wave into page */}
        <svg viewBox="0 0 1440 40" className="w-full block" xmlns="http://www.w3.org/2000/svg">
          <path d="M0,20 C240,40 480,0 720,20 C960,40 1200,0 1440,20 L1440,40 L0,40Z" fill="#f8fafc" />
        </svg>
      </section>

      {unavailableSections.length > 0 && (
        <div className="wrap pt-6">
          <p role="status" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            Some community sections could not be loaded: {unavailableSections.join(', ')}. Please try again later.
          </p>
        </div>
      )}

      {/* ════════════════════════════════════════
          SECTION: HISTORY
      ════════════════════════════════════════ */}
      <section className="wrap sec">
        <SH title="Our History" href="/history" color="#0a3d1e" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {(S.length ? S : []).map((item: any, i: number) => {
            const live    = S.length > 0
            const href    = live ? `/history/${item.attributes.slug}` : '/history'
            const title   = live ? item.attributes.title : item.title
            const summary = live ? item.attributes.summary : item.summary
            const period  = live ? item.attributes.date_period : item.period
            const imgUrl  = live ? item.attributes.featured_image?.data?.attributes?.url : null
            const icon    = live ? '📜' : item.icon
            const from    = live ? '#0a3d1e' : item.from
            const to      = live ? '#15803d' : item.to
            return (
              <Link key={live ? item.id : i} href={href} className="card group flex flex-col">
                {/* Header image / illustrated banner */}
                <div className="relative h-48 flex-shrink-0 overflow-hidden" style={{ background: `linear-gradient(155deg, ${from}, ${to})` }}>
                  {imgUrl
                    ? <LazyImage src={imgUrl} alt={title} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
                    : <>
                        <div className="absolute inset-0 dots" />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="text-6xl opacity-70 drop-shadow-lg">{icon}</span>
                        </div>
                      </>
                  }
                  <div className="absolute inset-0 ov-bottom" />
                  {period && (
                    <span className="absolute bottom-3 left-3 chip chip-gold text-[9px]">{period}</span>
                  )}
                </div>
                {/* Body */}
                <div className="p-5 flex flex-col flex-1">
                  <h3 className="font-heading font-bold text-doma-green-dark text-base leading-snug mb-2 group-hover:text-doma-sky transition-colors duration-200 line-clamp-2">
                    {title}
                  </h3>
                  {summary && (
                    <p className="text-sm text-slate-500 leading-relaxed line-clamp-2 flex-1">{summary}</p>
                  )}
                  <span className="inline-flex items-center gap-1.5 mt-4 text-xs font-semibold text-doma-green group-hover:text-doma-sky transition-colors">
                    Read story
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 14 14">
                      <path d="M2.5 7h9M8 3.5l3.5 3.5L8 10.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </div>
              </Link>
            )
          })}
        </div>
        {S.length === 0 && <EmptySection label="history stories" />}
      </section>

      {/* ════════════════════════════════════════
          SECTION: NEWS  (sky-tinted stripe)
      ════════════════════════════════════════ */}
      <section style={{ background: 'linear-gradient(180deg, #f8fafc 0%, #e8f4fd 50%, #f8fafc 100%)' }}>
        <div className="wrap sec">
          <SH title="Latest News" href="/news" color="#0369a1" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {(N.length ? N : []).map((item: any, i: number) => {
              const live    = N.length > 0
              const href    = live ? `/news/${item.attributes.slug}` : '/news'
              const title   = live ? item.attributes.title : item.title
              const cat     = live ? item.attributes.category?.data?.attributes?.name : item.cat
              const imgUrl  = live ? item.attributes.featured_image?.data?.attributes?.url : null
              const dateStr = live
                ? item.attributes.publication_date
                  ? new Date(item.attributes.publication_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
                  : ''
                : item.date
              const accent = live ? '#0369a1' : item.accent
              return (
                <Link key={live ? item.id : i} href={href} className="card group flex flex-col">
                  {/* Accent bar */}
                  <div className="h-1 w-full flex-shrink-0 group-hover:h-1.5 transition-all duration-300" style={{ background: accent }} />
                  {/* Image or coloured banner */}
                  <div className="relative h-32 flex-shrink-0 overflow-hidden" style={{ background: `${accent}18` }}>
                    {imgUrl
                      ? <LazyImage src={imgUrl} alt={title} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
                      : <div className="w-full h-full flex items-center justify-center text-5xl opacity-15">📰</div>
                    }
                  </div>
                  {/* Body */}
                  <div className="p-4 flex-1 flex flex-col">
                    {cat && (
                      <span className="text-[9px] font-black uppercase tracking-widest mb-2" style={{ color: accent }}>{cat}</span>
                    )}
                    <h3 className="font-semibold text-sm text-slate-800 group-hover:text-doma-sky transition-colors duration-200 line-clamp-3 leading-snug flex-1 mb-3">
                      {title}
                    </h3>
                    <p className="text-[11px] text-slate-400">{dateStr}</p>
                  </div>
                </Link>
              )
            })}
          </div>
          {N.length === 0 && <EmptySection label="community news articles" />}
        </div>
      </section>

      {/* ════════════════════════════════════════
          SECTION: MUSIC
      ════════════════════════════════════════ */}
      <section className="wrap sec">
        <SH title="Music & Audio" href="/music" color="#d97706" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
          {(T.length ? T : []).map((item: any, i: number) => {
            const live   = T.length > 0
            const href   = live ? `/music/${item.attributes.slug}` : '/music'
            const title  = live ? item.attributes.title : item.title
            const artist = live ? item.attributes.singer : item.artist
            const artUrl = live ? item.attributes.artwork?.data?.attributes?.url : null
            const bg     = live ? '#0a3d1e' : item.bg
            return (
              <Link key={live ? item.id : i} href={href}
                className="card group p-5 flex flex-col items-center text-center gap-3"
                style={{ border: `1.5px solid ${bg}18` }}
              >
                {/* Artwork */}
                <div
                  className="relative w-16 h-16 rounded-full overflow-hidden flex-shrink-0 transition-all duration-300 group-hover:scale-105"
                  style={{ boxShadow: `0 0 0 4px ${bg}30` }}
                >
                  {artUrl
                    ? <LazyImage src={artUrl} alt={title} fill className="object-cover" />
                    : <div className="w-full h-full flex items-center justify-center text-2xl" style={{ background: `linear-gradient(135deg, ${bg}50, ${bg}90)` }}>🎵</div>
                  }
                </div>
                {/* Play button */}
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center pl-0.5 transition-all duration-200 group-hover:scale-110"
                  style={{ background: 'linear-gradient(135deg, #fcd34d, #f59e0b)', boxShadow: '0 2px 10px rgba(245,158,11,0.3)' }}
                >
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="#0a1a0d">
                    <path d="M2.5 1.5l8 4.5-8 4.5V1.5z" />
                  </svg>
                </div>
                <div className="min-w-0 w-full">
                  <p className="font-semibold text-sm text-slate-800 group-hover:text-doma-sky transition-colors line-clamp-2 leading-snug">{title}</p>
                  {artist && <p className="text-xs text-slate-400 mt-0.5">{artist}</p>}
                </div>
              </Link>
            )
          })}
        </div>
        {T.length === 0 && <EmptySection label="music and audio tracks" />}
      </section>

      {/* ════════════════════════════════════════
          SECTION: VIDEOS  (green-tinted stripe)
      ════════════════════════════════════════ */}
      <section style={{ background: 'linear-gradient(180deg, #f8fafc 0%, #ecfdf5 50%, #f8fafc 100%)' }}>
        <div className="wrap sec">
          <SH title="Videos" href="/videos" color="#15803d" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {(V.length ? V : []).map((item: any, i: number) => {
              const live   = V.length > 0
              const href   = live ? `/videos/${item.attributes.slug}` : '/videos'
              const title  = live ? item.attributes.title : item.title
              const thumb  = live ? getVideoThumbnailUrl(item.attributes.thumbnail_url) : null
              const label  = live ? null : item.label
              const from   = live ? '#0a3d1e' : item.from
              const to     = live ? '#0369a1' : item.to
              return (
                <Link key={live ? item.id : i} href={href}
                  className="group rounded-2xl overflow-hidden transition-all duration-300 hover:-translate-y-1.5 hover:shadow-card-hover block"
                  style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.1)' }}
                >
                  <div className="relative h-48 overflow-hidden dots" style={{ background: `linear-gradient(155deg, ${from}, ${to})` }}>
                    {thumb
                      ? <LazyImage src={thumb} alt={title} fill className="object-cover group-hover:scale-105 transition-transform duration-500 opacity-85" />
                      : <>
                          {label && (
                            <span className="absolute top-3 left-3 chip chip-sky text-[9px]"
                              style={{ background: 'rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.85)', borderColor: 'rgba(255,255,255,0.2)' }}>
                              {label}
                            </span>
                          )}
                        </>
                    }
                    <div className="absolute inset-0 ov-bottom" />
                    {/* Play button */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div
                        className="w-14 h-14 rounded-full flex items-center justify-center pl-1 transition-all duration-250 group-hover:scale-110"
                        style={{ background: 'rgba(245,158,11,0.9)', boxShadow: '0 4px 24px rgba(245,158,11,0.45)' }}
                      >
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="#0a1a0d">
                          <path d="M5 3.5l12 6.5-12 6.5V3.5z" />
                        </svg>
                      </div>
                    </div>
                    {/* Title inside image */}
                    <div className="absolute bottom-0 left-0 right-0 p-4">
                      <h3 className="font-heading font-bold text-sm text-white leading-snug line-clamp-2">{title}</h3>
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
          {V.length === 0 && <EmptySection label="videos" />}
        </div>
      </section>

      {/* ════════════════════════════════════════
          SECTION: GALLERY
      ════════════════════════════════════════ */}
      <section className="wrap sec">
        <SH title="Photo Gallery" href="/gallery" color="#0369a1" />
        {P.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
            {P.map((photo: any) => {
              const attributes = photo.attributes
              const imageUrl = attributes.image_file?.data?.attributes?.url
              if (!imageUrl) return null

              const title = attributes.caption || 'Public Doma community photo'
              return (
                <Link key={`photo-${photo.id}`} href="/gallery"
                  className="group rounded-xl overflow-hidden transition-all duration-300 hover:-translate-y-1.5 hover:shadow-card-hover"
                  style={{ boxShadow: '0 2px 10px rgba(0,0,0,0.08)' }}
                >
                  <div className="relative overflow-hidden" style={{ height: '9rem', background: '#e0f2fe' }}>
                    <LazyImage
                      src={getCmsAssetUrl(imageUrl) ?? imageUrl}
                      alt={title}
                      fill
                      className="object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 ov-bottom opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  </div>
                  <div className="bg-white px-3 py-2.5">
                    <p className="text-sm font-semibold text-slate-800 group-hover:text-doma-sky transition-colors line-clamp-1">{title}</p>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {(A.length ? A : []).map((item: any, i: number) => {
            const live   = A.length > 0
            const href   = live ? `/gallery/${item.attributes.slug}` : '/gallery'
            const title  = live ? item.attributes.title : item.title
            const imgUrl = live ? item.attributes.cover_photo?.data?.attributes?.url : null
            const from   = live ? '#e0f2fe' : item.from
            const to     = live ? '#dcfce7' : item.to
            const icon   = live ? '📷' : item.icon
            return (
              <Link key={live ? item.id : i} href={href}
                className="group rounded-xl overflow-hidden transition-all duration-300 hover:-translate-y-1.5 hover:shadow-card-hover"
                style={{ boxShadow: '0 2px 10px rgba(0,0,0,0.08)' }}
              >
                <div className="relative overflow-hidden" style={{ height: '9rem', background: `linear-gradient(135deg, ${from}, ${to})` }}>
                  {imgUrl
                    ? <LazyImage src={getCmsAssetUrl(imgUrl) ?? imgUrl} alt={title} fill className="object-cover group-hover:scale-110 transition-transform duration-500" />
                    : <div className="w-full h-full flex items-center justify-center text-5xl transition-transform duration-300 group-hover:scale-110">{icon}</div>
                  }
                  <div className="absolute inset-0 ov-bottom opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <div className="absolute bottom-0 left-0 right-0 p-2.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <span className="text-[10px] font-semibold text-white">View album →</span>
                  </div>
                </div>
                <div className="bg-white px-3 py-2.5">
                  <p className="text-sm font-semibold text-slate-800 group-hover:text-doma-sky transition-colors line-clamp-1">{title}</p>
                </div>
              </Link>
            )
          })}
        </div>
        {P.length === 0 && A.length === 0 && <EmptySection label="photos and albums" />}
      </section>

      {/* ════════════════════════════════════════
          SECTION: LEADERS  (gold-tinted stripe)
      ════════════════════════════════════════ */}
      <section style={{ background: 'linear-gradient(180deg, #f8fafc 0%, #fefce8 50%, #f8fafc 100%)' }}>
        <div className="wrap sec">
          <SH title="Community Leadership" href="/leaders" color="#d97706" />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
            {(L.length ? L : []).map((item: any, i: number) => {
              const live   = L.length > 0
              const href   = live ? `/leaders/${item.attributes.slug}` : '/leaders'
              const name   = live ? item.attributes.full_name : item.name
              const role   = live ? item.attributes.public_title : item.role
              const imgUrl = live ? item.attributes.portrait?.data?.attributes?.url : null
              const ini    = live ? name.split(' ').map((w: string) => w[0]).slice(0, 2).join('') : item.ini
              const from   = live ? '#0a3d1e' : item.from
              const to     = live ? '#15803d' : item.to
              return (
                <Link key={live ? item.id : i} href={href}
                  className="card group p-5 flex flex-col items-center text-center gap-3"
                  style={{ border: '1.5px solid rgba(245,158,11,0.15)' }}
                >
                  <div
                    className="relative w-18 h-18 rounded-full overflow-hidden flex-shrink-0 transition-transform duration-300 group-hover:scale-105"
                    style={{ width: '4.5rem', height: '4.5rem', boxShadow: '0 0 0 3px rgba(245,158,11,0.3), 0 4px 16px rgba(0,0,0,0.12)' }}
                  >
                    {imgUrl
                      ? <LazyImage src={imgUrl} alt={name} fill className="object-cover" />
                      : <div className="w-full h-full flex items-center justify-center font-heading font-black text-xl text-white"
                          style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}>{ini}</div>
                    }
                  </div>
                  <div className="min-w-0 w-full">
                    <p className="font-heading font-bold text-sm text-slate-800 group-hover:text-doma-sky transition-colors leading-snug">{name}</p>
                    {role && <p className="text-xs text-slate-400 mt-1 leading-snug">{role}</p>}
                  </div>
                </Link>
              )
            })}
          </div>
          {L.length === 0 && <EmptySection label="leadership records" />}
        </div>
      </section>

      {/* ════════════════════════════════════════
          BOT FEATURE CARD
      ════════════════════════════════════════ */}
      <section className="wrap sec-sm pb-16">
        <div
          className="rounded-3xl overflow-hidden relative"
          style={{
            background: 'linear-gradient(135deg, #061910 0%, #0a3d1e 40%, #0c4a6e 80%, #0369a1 100%)',
            boxShadow: '0 20px 60px rgba(10,61,30,0.25)',
          }}
        >
          <div className="absolute inset-0 dots pointer-events-none" />
          <div className="relative z-10 p-8 md:p-12 lg:grid lg:grid-cols-2 lg:gap-16 items-center">

            {/* Text side */}
            <div className="mb-10 lg:mb-0">
              <div
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-black tracking-widest uppercase mb-5"
                style={{ background: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.3)', color: '#fcd34d' }}
              >🤖 Gatwech Kueth Bot</div>
              <h2 className="font-heading font-black text-3xl md:text-4xl text-white mb-4 leading-tight text-balance">
                Ask Anything About Doma
              </h2>
              <p className="text-base leading-relaxed mb-6" style={{ color: 'rgba(255,255,255,0.6)' }}>
                Your 24/7 community guide. Ask about history, leaders, music or culture — directly on this site or in your Telegram group.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link href="/contact" className="btn-gold btn-md">💬 Contact Us</Link>
                <Link href="/about" className="btn-ghost btn-md">Learn More</Link>
              </div>
              <div className="flex flex-wrap gap-2 mt-5">
                {['📜 History', '👤 Leaders', '🎵 Music', '🌍 Culture', '📰 News'].map(f => (
                  <span key={f} className="text-[11px] font-medium px-3 py-1.5 rounded-full"
                    style={{ background: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.55)', border: '1px solid rgba(255,255,255,0.1)' }}>
                    {f}
                  </span>
                ))}
              </div>
            </div>

            <div
              className="mx-auto flex min-h-72 max-w-sm flex-col items-center justify-center rounded-2xl px-8 py-10 text-center lg:mx-0"
              style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)', backdropFilter: 'blur(16px)' }}
            >
              <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full font-heading text-2xl font-black"
                style={{ background: 'linear-gradient(135deg, #fcd34d, #f59e0b)', color: '#0a1a0d', boxShadow: '0 12px 32px rgba(245,158,11,0.25)' }}>
                GK
              </div>
              <p className="mb-2 text-lg font-bold text-white">Gatwech Kueth</p>
              <p className="text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,0.65)' }}>
                Use the community chat button on this page to ask about Doma history, culture, leaders and more.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════
          CONTRIBUTE CTA
      ════════════════════════════════════════ */}
      <section className="wrap pb-20">
        <div
          className="rounded-2xl text-center relative overflow-hidden py-14 md:py-20 px-6"
          style={{ background: 'linear-gradient(135deg, #0369a1 0%, #0a3d1e 100%)' }}
        >
          <div className="absolute inset-0 grid-lines pointer-events-none" />
          <div className="relative z-10 max-w-lg mx-auto">
            <p className="text-4xl mb-5">✍️</p>
            <h2 className="font-heading font-black text-3xl md:text-4xl text-white mb-4 text-balance">
              Be Part of the Story
            </h2>
            <p className="text-base leading-relaxed mb-8 text-balance" style={{ color: 'rgba(255,255,255,0.65)' }}>
              Help preserve Doma&apos;s heritage. Share your photos, stories and memories so
              future generations know where they come from.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/contribute" className="btn-gold btn-lg">Contribute Content</Link>
              <Link href="/about" className="btn-ghost btn-lg">Learn More</Link>
            </div>
          </div>
        </div>
      </section>

    </>
  )
}

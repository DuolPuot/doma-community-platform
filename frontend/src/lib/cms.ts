/**
 * CMS API client — thin wrapper around the Strapi REST API.
 * All public data fetching goes through these functions.
 */

const CMS_URL = process.env.NEXT_PUBLIC_CMS_URL || 'http://localhost:1337'

export function getCmsAssetUrl(url: string | null | undefined): string | undefined {
  if (!url) return undefined
  return new URL(url, `${CMS_URL.replace(/\/+$/, '')}/`).toString()
}

function getYouTubeVideoDetails(url: string): { isYouTube: boolean; videoId?: string } {
  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    return { isYouTube: false }
  }

  const host = parsed.hostname.toLowerCase()
  const isYouTube = host === 'youtu.be'
    || host === 'youtube.com'
    || host.endsWith('.youtube.com')
    || host === 'youtube-nocookie.com'
    || host.endsWith('.youtube-nocookie.com')
  if (!isYouTube) return { isYouTube: false }

  const videoId = host === 'youtu.be'
    ? parsed.pathname.split('/').filter(Boolean)[0]
    : parsed.searchParams.get('v') || parsed.pathname.match(/^\/(?:embed|shorts|live)\/([^/?]+)/)?.[1]

  return {
    isYouTube: true,
    videoId: videoId && /^[\w-]{11}$/.test(videoId) ? videoId : undefined,
  }
}

export function getYouTubeEmbedUrl(url: string | null | undefined): string | undefined {
  if (!url) return undefined
  const { videoId } = getYouTubeVideoDetails(url)
  return videoId ? `https://www.youtube-nocookie.com/embed/${videoId}` : undefined
}

export function getVideoThumbnailUrl(url: string | null | undefined): string | undefined {
  if (!url) return undefined
  const details = getYouTubeVideoDetails(url)
  if (!details.isYouTube) return url
  return details.videoId ? `https://img.youtube.com/vi/${details.videoId}/hqdefault.jpg` : undefined
}

type FetchOptions = {
  filters?: Record<string, unknown>
  populate?: string | string[]
  sort?: string | string[]
  pagination?: { page?: number; pageSize?: number }
  publicationState?: 'live' | 'preview'
}

function appendNestedParams(params: URLSearchParams, value: unknown, key: string) {
  if (value === undefined || value === null) return

  if (Array.isArray(value)) {
    value.forEach((item, index) => appendNestedParams(params, item, `${key}[${index}]`))
    return
  }

  if (typeof value === 'object') {
    Object.entries(value).forEach(([childKey, childValue]) => {
      appendNestedParams(params, childValue, `${key}[${childKey}]`)
    })
    return
  }

  params.set(key, String(value))
}

function buildQueryString(opts: FetchOptions): string {
  const params = new URLSearchParams()

  if (opts.filters) {
    Object.entries(opts.filters).forEach(([key, value]) => {
      appendNestedParams(params, value, `filters[${key}]`)
    })
  }

  if (opts.pagination) {
    if (opts.pagination.page) params.set('pagination[page]', String(opts.pagination.page))
    if (opts.pagination.pageSize) params.set('pagination[pageSize]', String(opts.pagination.pageSize))
  }

  if (opts.publicationState) params.set('publicationState', opts.publicationState)

  if (Array.isArray(opts.sort)) {
    opts.sort.forEach((s, i) => params.set(`sort[${i}]`, s))
  } else if (opts.sort) {
    params.set('sort', opts.sort)
  }

  if (Array.isArray(opts.populate)) {
    opts.populate.forEach((p, i) => params.set(`populate[${i}]`, p))
  } else if (opts.populate) {
    params.set('populate', opts.populate)
  }

  return params.toString() ? `?${params.toString()}` : ''
}

async function fetchAPI<T>(endpoint: string, opts: FetchOptions = {}): Promise<T> {
  const qs = buildQueryString(opts)
  const url = `${CMS_URL}/api${endpoint}${qs}`

  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    next: { revalidate: 60 }, // ISR — revalidate every 60 seconds
    signal: AbortSignal.timeout(10000),
  })

  if (!res.ok) {
    throw new Error(`CMS fetch error: ${res.status} ${res.statusText} — ${url}`)
  }

  return res.json()
}

// ── Stories ──────────────────────────────────────────────────────────────────
export const getStories = (opts?: FetchOptions) =>
  fetchAPI('/stories', { populate: ['featured_image', 'tags'], sort: ['createdAt:desc'], ...opts })

export const getStory = (slug: string) =>
  fetchAPI(`/stories?filters[slug][$eq]=${slug}&populate=*`)

// ── Audio ─────────────────────────────────────────────────────────────────────
export const getAudioTracks = (opts?: FetchOptions) =>
  fetchAPI('/audio-tracks', { populate: ['artwork', 'tags'], sort: ['createdAt:desc'], ...opts })

export const getAudioTrack = (slug: string) =>
  fetchAPI(`/audio-tracks?filters[slug][$eq]=${slug}&populate=*`)

// ── Videos ───────────────────────────────────────────────────────────────────
export const getVideos = (opts?: FetchOptions) =>
  fetchAPI('/videos', { populate: ['tags'], sort: ['createdAt:desc'], ...opts })

export const getVideo = (slug: string) =>
  fetchAPI(`/videos?filters[slug][$eq]=${slug}&populate=*`)

// ── Photos & Albums ───────────────────────────────────────────────────────────
export const getAlbums = (opts?: FetchOptions) =>
  fetchAPI('/albums', { populate: ['cover_photo'], sort: ['createdAt:desc'], ...opts })

export const getPhotos = (opts?: FetchOptions) =>
  fetchAPI('/photos', { populate: ['image_file'], sort: ['createdAt:desc'], ...opts })

export const getAlbum = (slug: string) =>
  fetchAPI(`/albums?filters[slug][$eq]=${slug}&populate[photos][populate]=image_file&populate[cover_photo]=true`)

// ── Leaders ───────────────────────────────────────────────────────────────────
export const getLeaders = (opts?: FetchOptions) =>
  fetchAPI('/leaders', { populate: ['portrait', 'tags'], sort: ['full_name:asc'], ...opts })

export const getLeader = (slug: string) =>
  fetchAPI(`/leaders?filters[slug][$eq]=${slug}&populate=*`)

// ── News ──────────────────────────────────────────────────────────────────────
export const getNewsArticles = (opts?: FetchOptions) =>
  fetchAPI('/news-articles', { populate: ['featured_image', 'category', 'author'], sort: ['publication_date:desc'], ...opts })

export const getNewsArticle = (slug: string) =>
  fetchAPI(`/news-articles?filters[slug][$eq]=${slug}&populate=*`)

// ── Events ────────────────────────────────────────────────────────────────────
export const getEvents = (opts?: FetchOptions) =>
  fetchAPI('/events', { populate: ['featured_image'], sort: ['event_date:asc'], ...opts })

// ── Search ────────────────────────────────────────────────────────────────────
export async function globalSearch(q: string, filters?: Record<string, string>) {
  const params = new URLSearchParams({ q, ...filters })
  return fetchAPI(`/search?${params.toString()}`)
}

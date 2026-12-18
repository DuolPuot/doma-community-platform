import { NextRequest, NextResponse } from 'next/server'

const CMS_URL = process.env.CMS_URL || process.env.NEXT_PUBLIC_CMS_URL || 'http://localhost:1337'
const SESSION_COOKIE = 'doma_session'

const COLLECTIONS = [
  { key: 'stories', path: 'stories' },
  { key: 'news', path: 'news-articles' },
  { key: 'events', path: 'events' },
  { key: 'media', path: 'audio-tracks' },
  { key: 'videos', path: 'videos' },
  { key: 'leaders', path: 'leaders' },
  { key: 'photos', path: 'photos' },
] as const

export async function GET(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value
  if (!token) {
    return NextResponse.json({ error: 'Not signed in.' }, { status: 401 })
  }

  let sessionResponse: Response
  try {
    sessionResponse = await fetch(`${CMS_URL}/api/users/me?populate=role`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    })
  } catch {
    return NextResponse.json({ error: 'The dashboard service is unavailable.' }, { status: 503 })
  }

  if (!sessionResponse.ok) {
    return NextResponse.json({ error: 'Your session has expired.' }, { status: 401 })
  }

  const counts: Record<string, number> = {}
  await Promise.all(COLLECTIONS.map(async ({ key, path }) => {
    try {
      const response = await fetch(
        `${CMS_URL}/api/${path}?pagination[pageSize]=1&fields[0]=id`,
        { cache: 'no-store', signal: AbortSignal.timeout(10000) },
      )
      if (!response.ok) {
        counts[key] = 0
        return
      }
      const result = await response.json()
      counts[key] = result?.meta?.pagination?.total ?? 0
    } catch {
      counts[key] = 0
    }
  }))

  return NextResponse.json({ counts })
}

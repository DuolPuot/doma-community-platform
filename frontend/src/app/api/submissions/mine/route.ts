import { NextRequest, NextResponse } from 'next/server'

const CMS_URL = process.env.CMS_URL || process.env.NEXT_PUBLIC_CMS_URL || 'http://localhost:1337'
const SESSION_COOKIE = 'doma_session'

export async function GET(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value
  if (!token) {
    return NextResponse.json({ error: 'Not signed in.' }, { status: 401 })
  }

  try {
    const sessionResponse = await fetch(`${CMS_URL}/api/users/me`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    })
    if (!sessionResponse.ok) {
      return NextResponse.json({ error: 'Your session has expired.' }, { status: 401 })
    }
    const sessionUser = await sessionResponse.json()
    if (!sessionUser?.id) {
      return NextResponse.json({ error: 'Your submission history could not be identified.' }, { status: 401 })
    }

    const reviewer = ['doma-demo-editor', 'doma-demo-api-admin'].includes(sessionUser?.role?.type)
    const filter = reviewer
      ? ''
      : `&filters[contributor][id][$eq]=${sessionUser.id}`

    const response = await fetch(
      `${CMS_URL}/api/submissions?sort[0]=createdAt:desc&pagination[pageSize]=25&populate=*${filter}`,
      {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
        signal: AbortSignal.timeout(10000),
      },
    )
    if (!response.ok) {
      return NextResponse.json({ error: 'Submissions could not be loaded.' }, { status: response.status })
    }
    const result = await response.json()
    return NextResponse.json({ submissions: result.data || [] })
  } catch (error) {
    console.error('[Submissions API] Could not reach Strapi.', error)
    return NextResponse.json({ error: 'The submission service is unavailable.' }, { status: 503 })
  }
}

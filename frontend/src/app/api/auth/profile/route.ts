import { NextRequest, NextResponse } from 'next/server'

const CMS_URL = process.env.CMS_URL || process.env.NEXT_PUBLIC_CMS_URL || 'http://localhost:1337'
const SESSION_COOKIE = 'doma_session'

export async function PUT(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value
  if (!token) return NextResponse.json({ error: 'Sign in to update your profile.' }, { status: 401 })

  const body = await request.json().catch(() => null) as {
    firstName?: unknown
    lastName?: unknown
    jobTitle?: unknown
  } | null
  if (
    typeof body?.firstName !== 'string' ||
    typeof body.lastName !== 'string' ||
    typeof body.jobTitle !== 'string'
  ) {
    return NextResponse.json({ error: 'Enter valid profile details.' }, { status: 400 })
  }

  try {
    const response = await fetch(`${CMS_URL}/api/profile/me`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        first_name: body.firstName,
        last_name: body.lastName,
        job_title: body.jobTitle,
      }),
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    })
    const result = await response.json().catch(() => null)
    if (!response.ok) {
      return NextResponse.json(
        { error: result?.error?.message || 'Your profile could not be updated.' },
        { status: response.status === 400 ? 400 : response.status === 401 ? 401 : 502 },
      )
    }

    return NextResponse.json({
      user: {
        id: result.id,
        username: result.username,
        email: result.email,
        firstName: result.first_name || '',
        lastName: result.last_name || '',
        jobTitle: result.job_title || '',
        cmsAccess: result.cms_access === true,
      },
    })
  } catch (error) {
    console.error('[Auth API] Could not reach Strapi to update profile.', error)
    return NextResponse.json({ error: 'The profile service is unavailable.' }, { status: 503 })
  }
}

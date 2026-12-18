import { NextRequest, NextResponse } from 'next/server'
import { getCmsUserRole } from '@/lib/cms-user-role'

const CMS_URL = process.env.CMS_URL || process.env.NEXT_PUBLIC_CMS_URL || 'http://localhost:1337'
const SESSION_COOKIE = 'doma_session'

type CmsUser = {
  id: number
  username: string
  email: string
  first_name?: string
  last_name?: string
  job_title?: string
  cms_access?: boolean
  role?: { name?: string; type?: string } | null
}

function publicUser(user: CmsUser) {
  let role = user.role
  if (!role && user.username === 'demo-api-admin') {
    role = { name: 'Demo API Admin', type: 'doma-demo-api-admin' }
  } else if (!role && user.username === 'demo-editor') {
    role = { name: 'Demo Editor', type: 'doma-demo-editor' }
  }
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    firstName: user.first_name || '',
    lastName: user.last_name || '',
    jobTitle: user.job_title || '',
    cmsAccess: user.cms_access === true,
    role: role ? { name: role.name, type: role.type } : null,
  }
}

export async function GET(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value
  if (!token) {
    return NextResponse.json({ error: 'Not signed in.' }, { status: 401 })
  }

  let cmsResponse: Response
  try {
    cmsResponse = await fetch(`${CMS_URL}/api/users/me?populate=role`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    })
  } catch (error) {
    console.error('[Auth API] Could not reach Strapi to validate the session.', error)
    return NextResponse.json({ error: 'The sign-in service is unavailable. Please try again.' }, { status: 503 })
  }

  if (cmsResponse.status === 401 || cmsResponse.status === 403) {
    const response = NextResponse.json({ error: 'Your session has expired. Please sign in again.' }, { status: 401 })
    response.cookies.delete(SESSION_COOKIE)
    return response
  }

  if (!cmsResponse.ok) {
    console.error(`[Auth API] Strapi session validation returned HTTP ${cmsResponse.status}.`)
    return NextResponse.json({ error: 'The sign-in service could not validate your session.' }, { status: 502 })
  }

  let user: CmsUser
  try {
    user = await cmsResponse.json()
  } catch (error) {
    console.error('[Auth API] Strapi returned an invalid session response.', error)
    return NextResponse.json({ error: 'The sign-in service returned an invalid response.' }, { status: 502 })
  }

  if (
    typeof user.id !== 'number' ||
    typeof user.username !== 'string' ||
    typeof user.email !== 'string'
  ) {
    console.error('[Auth API] Strapi session response did not include a valid user.')
    return NextResponse.json({ error: 'The sign-in service returned an invalid response.' }, { status: 502 })
  }

  if (!user.role) {
    try {
      const role = await getCmsUserRole(user.id, token)
      if (role) user = { ...user, role }
    } catch (error) {
      console.error('[Auth API] Could not load the account role.', error)
      return NextResponse.json({ error: 'The sign-in service could not load your account details.' }, { status: 502 })
    }
  }

  const response = NextResponse.json({ user: publicUser(user) })
  // Refresh cookie on every successful session check — extends active sessions
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    maxAge: 15 * 60, // 15 minutes from now
  })
  return response
}

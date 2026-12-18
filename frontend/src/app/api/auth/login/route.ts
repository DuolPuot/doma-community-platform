import { NextRequest, NextResponse } from 'next/server'
import { getCmsUserRole } from '@/lib/cms-user-role'

// Simple in-memory rate limiter — max 10 login attempts per IP per 15 min
const loginAttempts = new Map<string, { count: number; resetAt: number }>()

function checkRateLimit(ip: string): boolean {
  const now = Date.now()
  const window = 15 * 60 * 1000 // 15 minutes
  const max = 10
  const entry = loginAttempts.get(ip)
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + window })
    return true // allowed
  }
  if (entry.count >= max) return false // blocked
  entry.count++
  return true
}

const CMS_URL = process.env.CMS_URL || process.env.NEXT_PUBLIC_CMS_URL || 'http://localhost:1337'
const SESSION_COOKIE = 'doma_session'
const SESSION_MAX_AGE = 15 * 60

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

export async function POST(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    || request.headers.get('x-real-ip')
    || 'unknown'
  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: 'Too many sign-in attempts. Please wait 15 minutes before trying again.' },
      { status: 429 }
    )
  }

  let body: unknown

  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Enter your email and password.' }, { status: 400 })
  }

  if (
    !body ||
    typeof body !== 'object' ||
    !('identifier' in body) ||
    !('password' in body) ||
    typeof body.identifier !== 'string' ||
    typeof body.password !== 'string' ||
    !body.identifier.trim() ||
    !body.password ||
    body.identifier.length > 255 ||
    body.password.length > 1024
  ) {
    return NextResponse.json({ error: 'Enter a valid email and password.' }, { status: 400 })
  }

  let cmsResponse: Response
  try {
    cmsResponse = await fetch(`${CMS_URL}/api/auth/local`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        identifier: body.identifier.trim(),
        password: body.password,
      }),
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    })
  } catch (error) {
    console.error('[Auth API] Could not reach Strapi for sign-in.', error)
    return NextResponse.json({ error: 'The sign-in service is unavailable. Please try again.' }, { status: 503 })
  }

  if (cmsResponse.status === 400 || cmsResponse.status === 401) {
    return NextResponse.json({ error: 'Email or password is incorrect.' }, { status: 401 })
  }

  if (!cmsResponse.ok) {
    console.error(`[Auth API] Strapi sign-in returned HTTP ${cmsResponse.status}.`)
    return NextResponse.json({ error: 'The sign-in service could not complete your request.' }, { status: 502 })
  }

  let result: { jwt?: unknown; user?: CmsUser }
  try {
    result = await cmsResponse.json()
  } catch (error) {
    console.error('[Auth API] Strapi returned an invalid sign-in response.', error)
    return NextResponse.json({ error: 'The sign-in service returned an invalid response.' }, { status: 502 })
  }

  if (
    typeof result.jwt !== 'string' ||
    !result.user ||
    typeof result.user.id !== 'number' ||
    typeof result.user.username !== 'string' ||
    typeof result.user.email !== 'string'
  ) {
    console.error('[Auth API] Strapi sign-in response did not include a valid user session.')
    return NextResponse.json({ error: 'The sign-in service returned an invalid response.' }, { status: 502 })
  }

  let user = result.user
  if (!user.role) {
    try {
      const role = await getCmsUserRole(user.id, result.jwt)
      if (role) user = { ...user, role }
    } catch (error) {
      console.error('[Auth API] Could not load the account role after sign-in.', error)
      return NextResponse.json({ error: 'The sign-in service could not load your account details.' }, { status: 502 })
    }
  }

  const response = NextResponse.json({ user: publicUser(user) })
  response.cookies.set(SESSION_COOKIE, result.jwt, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE,
  })

  return response
}

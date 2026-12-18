import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { parse as parseEnv } from 'dotenv'
import { NextResponse } from 'next/server'
import { getCmsUserRole } from '@/lib/cms-user-role'

const CMS_URL = process.env.CMS_URL || process.env.NEXT_PUBLIC_CMS_URL || 'http://localhost:1337'
const SESSION_COOKIE = 'doma_session'
const SESSION_MAX_AGE = 15 * 60

type CmsUser = {
  id: number
  username: string
  email: string
  role?: { name?: string; type?: string } | null
}

export async function POST() {
  if (process.env.NODE_ENV !== 'development') {
    return NextResponse.json({ error: 'Demo sign-in is only available when local demo accounts are enabled.' }, { status: 404 })
  }

  let demoEnabled = process.env.DEMO_ACCOUNTS_ENABLED
  let identifier = process.env.DEMO_API_ADMIN_USERNAME
  let password = process.env.DEMO_API_ADMIN_PASSWORD
  if (demoEnabled === undefined || !password) {
    let cmsEnv: Record<string, string>
    try {
      const envContents = await readFile(resolve(process.cwd(), '..', 'cms', '.env'), 'utf8')
      cmsEnv = parseEnv(envContents)
    } catch (error) {
      console.error('[Auth API] Could not load local demo account configuration.', error)
      return NextResponse.json({ error: 'Local demo account configuration could not be loaded.' }, { status: 503 })
    }

    demoEnabled = demoEnabled ?? cmsEnv.DEMO_ACCOUNTS_ENABLED
    identifier = identifier || cmsEnv.DEMO_API_ADMIN_USERNAME
    password = password || cmsEnv.DEMO_API_ADMIN_PASSWORD
  }

  if (demoEnabled !== 'true') {
    return NextResponse.json({ error: 'Demo sign-in is disabled. Enable local demo accounts in cms/.env.' }, { status: 404 })
  }

  identifier = identifier || 'demo-api-admin'
  if (!password) {
    return NextResponse.json({ error: 'The demo Super Admin account is not configured.' }, { status: 503 })
  }

  let cmsResponse: Response
  try {
    cmsResponse = await fetch(`${CMS_URL}/api/auth/local`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, password }),
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    })
  } catch (error) {
    console.error('[Auth API] Could not reach Strapi for demo sign-in.', error)
    return NextResponse.json({ error: 'The sign-in service is unavailable. Please try again.' }, { status: 503 })
  }

  if (!cmsResponse.ok) {
    console.error(`[Auth API] Strapi demo sign-in returned HTTP ${cmsResponse.status}.`)
    return NextResponse.json({ error: 'The demo Super Admin account could not sign in. Check its local configuration.' }, { status: 503 })
  }

  let result: { jwt?: unknown; user?: CmsUser }
  try {
    result = await cmsResponse.json()
  } catch (error) {
    console.error('[Auth API] Strapi returned an invalid demo sign-in response.', error)
    return NextResponse.json({ error: 'The sign-in service returned an invalid response.' }, { status: 502 })
  }

  if (
    typeof result.jwt !== 'string' ||
    !result.user ||
    typeof result.user.id !== 'number' ||
    typeof result.user.username !== 'string' ||
    typeof result.user.email !== 'string'
  ) {
    console.error('[Auth API] Strapi demo sign-in response did not include a valid user session.')
    return NextResponse.json({ error: 'The sign-in service returned an invalid response.' }, { status: 502 })
  }

  let role = result.user.role
  if (!role?.type) {
    try {
      role = await getCmsUserRole(result.user.id)
    } catch (error) {
      console.error('[Auth API] Could not verify the demo account role.', error)
      return NextResponse.json({ error: 'The sign-in service could not verify the demo account role.' }, { status: 502 })
    }
  }
  if (role?.type !== 'doma-demo-api-admin') {
    return NextResponse.json({ error: 'The configured demo account does not have the Super Admin role.' }, { status: 403 })
  }

  const response = NextResponse.json({ signedIn: true })
  response.cookies.set(SESSION_COOKIE, result.jwt, {
    httpOnly: true,
    secure: false,
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE,
  })

  return response
}

import { NextRequest, NextResponse } from 'next/server'

const CMS_URL = process.env.CMS_URL || process.env.NEXT_PUBLIC_CMS_URL || 'http://localhost:1337'

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null) as { email?: unknown } | null
  const email = typeof body?.email === 'string' ? body.email.trim() : ''
  if (!email || email.length > 255) {
    return NextResponse.json({ error: 'Enter your email address.' }, { status: 400 })
  }

  try {
    const response = await fetch(`${CMS_URL}/api/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    })
    if (!response.ok) {
      console.error(`[Auth API] Forgot-password request returned HTTP ${response.status}.`)
    }
  } catch (error) {
    console.error('[Auth API] Could not reach Strapi for password reset.', error)
  }

  return NextResponse.json({
    received: true,
    message: 'If an account uses that email, password-reset instructions will be sent.',
  })
}

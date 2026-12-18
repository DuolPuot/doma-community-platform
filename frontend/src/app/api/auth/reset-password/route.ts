import { NextRequest, NextResponse } from 'next/server'

const CMS_URL = process.env.CMS_URL || process.env.NEXT_PUBLIC_CMS_URL || 'http://localhost:1337'

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null) as {
    code?: unknown
    password?: unknown
    passwordConfirmation?: unknown
  } | null
  const code = typeof body?.code === 'string' ? body.code.trim() : ''
  const password = typeof body?.password === 'string' ? body.password : ''
  const passwordConfirmation = typeof body?.passwordConfirmation === 'string' ? body.passwordConfirmation : ''

  if (!code) return NextResponse.json({ error: 'The reset link is invalid or incomplete.' }, { status: 400 })
  if (password.length < 12) return NextResponse.json({ error: 'Use a password of at least 12 characters.' }, { status: 400 })
  if (password !== passwordConfirmation) return NextResponse.json({ error: 'Passwords do not match.' }, { status: 400 })

  try {
    const response = await fetch(`${CMS_URL}/api/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, password, passwordConfirmation }),
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    })
    const result = await response.json().catch(() => null)
    if (!response.ok) {
      return NextResponse.json({
        error: result?.error?.message || 'The reset link is invalid or has expired.',
      }, { status: 400 })
    }
    return NextResponse.json({ reset: true })
  } catch (error) {
    console.error('[Auth API] Could not reach Strapi for password reset.', error)
    return NextResponse.json({ error: 'The password-reset service is unavailable.' }, { status: 503 })
  }
}

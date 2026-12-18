import { NextRequest, NextResponse } from 'next/server'

const CMS_URL = process.env.CMS_URL || process.env.NEXT_PUBLIC_CMS_URL || 'http://localhost:1337'
const CMS_API_TOKEN = process.env.CMS_API_TOKEN

export async function POST(request: NextRequest) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid message.' }, { status: 400 })
  }

  if (!body || typeof body !== 'object') {
    return NextResponse.json({ error: 'Invalid message.' }, { status: 400 })
  }
  const values = body as Record<string, unknown>
  const name = typeof values.name === 'string' ? values.name.trim() : ''
  const email = typeof values.email === 'string' ? values.email.trim() : ''
  const message = typeof values.message === 'string' ? values.message.trim() : ''
  const website = typeof values.website === 'string' ? values.website.trim() : ''

  if (website) return NextResponse.json({ error: 'Message rejected.' }, { status: 400 })
  if (!name || name.length > 100) return NextResponse.json({ error: 'Enter your name.' }, { status: 400 })
  if (!email || email.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 })
  }
  if (!message || message.length > 5000) {
    return NextResponse.json({ error: 'Enter a message.' }, { status: 400 })
  }
  if (!CMS_API_TOKEN) {
    return NextResponse.json({ error: 'Message delivery is not configured.' }, { status: 503 })
  }

  try {
    const response = await fetch(`${CMS_URL}/api/submissions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${CMS_API_TOKEN}`,
      },
      body: JSON.stringify({
        data: {
          content_type: 'contact',
          status: 'pending',
          submitted_data: {
            name,
            email,
            message,
            source: 'public-contact-form',
            submittedAt: new Date().toISOString(),
          },
        },
      }),
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    })

    if (!response.ok) {
      console.error(`[Contact API] Strapi returned HTTP ${response.status}.`)
      return NextResponse.json({ error: 'Your message could not be saved.' }, { status: 502 })
    }
    return NextResponse.json({ received: true }, { status: 201 })
  } catch (error) {
    console.error('[Contact API] Could not reach Strapi.', error)
    return NextResponse.json({ error: 'The contact service is unavailable.' }, { status: 503 })
  }
}

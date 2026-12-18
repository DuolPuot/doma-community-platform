import { NextRequest, NextResponse } from 'next/server'

const CMS_URL = process.env.CMS_URL || process.env.NEXT_PUBLIC_CMS_URL || 'http://localhost:1337'
const CMS_API_TOKEN = process.env.CMS_API_TOKEN

export async function POST(request: NextRequest) {
  let body: unknown

  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid submission.' }, { status: 400 })
  }

  if (!body || typeof body !== 'object') {
    return NextResponse.json({ error: 'Invalid submission.' }, { status: 400 })
  }

  const values = body as Record<string, unknown>
  const contentType = typeof values.contentType === 'string' ? values.contentType.trim() : ''
  const title = typeof values.title === 'string' ? values.title.trim() : ''
  const details = typeof values.details === 'string' ? values.details.trim() : ''
  const contact = typeof values.contact === 'string' ? values.contact.trim() : ''
  const consent = values.consent === true
  const website = typeof values.website === 'string' ? values.website.trim() : ''

  if (website) {
    return NextResponse.json({ error: 'Submission rejected.' }, { status: 400 })
  }
  if (!contentType || contentType.length > 80) {
    return NextResponse.json({ error: 'Choose a contribution type.' }, { status: 400 })
  }
  if (!title || title.length > 160) {
    return NextResponse.json({ error: 'Enter a short title.' }, { status: 400 })
  }
  if (!details || details.length > 5000) {
    return NextResponse.json({ error: 'Enter your submission details.' }, { status: 400 })
  }
  if (!consent) {
    return NextResponse.json({ error: 'Consent is required.' }, { status: 400 })
  }
  if (!CMS_API_TOKEN) {
    return NextResponse.json({ error: 'Submission delivery is not configured.' }, { status: 503 })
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
          content_type: contentType,
          status: 'pending',
          submitted_data: {
            title,
            details,
            contact: contact || null,
            source: 'public-contribution-form',
            submittedAt: new Date().toISOString(),
          },
        },
      }),
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    })

    if (!response.ok) {
      console.error(`[Submissions API] Strapi returned HTTP ${response.status}.`)
      return NextResponse.json({ error: 'Your submission could not be saved.' }, { status: 502 })
    }

    return NextResponse.json({ received: true }, { status: 201 })
  } catch (error) {
    console.error('[Submissions API] Could not reach Strapi.', error)
    return NextResponse.json({ error: 'The submission service is unavailable.' }, { status: 503 })
  }
}

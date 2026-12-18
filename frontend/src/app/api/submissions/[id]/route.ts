import { NextRequest, NextResponse } from 'next/server'

const CMS_URL = process.env.CMS_URL || process.env.NEXT_PUBLIC_CMS_URL || 'http://localhost:1337'
const CMS_API_TOKEN = process.env.CMS_API_TOKEN
const SESSION_COOKIE = 'doma_session'
const REVIEW_STATUSES = ['pending', 'under_review', 'approved', 'rejected', 'changes_requested']

export async function PUT(request: NextRequest, context: { params: { id: string } }) {
  const token = request.cookies.get(SESSION_COOKIE)?.value
  if (!token) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 })
  if (!CMS_API_TOKEN) return NextResponse.json({ error: 'CMS API access is not configured.' }, { status: 503 })

  const sessionResponse = await fetch(`${CMS_URL}/api/users/me?populate=role`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
    signal: AbortSignal.timeout(10000),
  }).catch(() => null)
  if (!sessionResponse?.ok) return NextResponse.json({ error: 'Your session has expired.' }, { status: 401 })
  const sessionUser = await sessionResponse.json()
  if (!['doma-demo-editor', 'doma-demo-api-admin'].includes(sessionUser?.role?.type)) {
    return NextResponse.json({ error: 'Reviewer access is required.' }, { status: 403 })
  }

  const body = await request.json().catch(() => null) as { status?: unknown; reviewerNote?: unknown } | null
  const status = typeof body?.status === 'string' ? body.status : ''
  const reviewerNote = typeof body?.reviewerNote === 'string' ? body.reviewerNote.trim().slice(0, 5000) : ''
  if (!REVIEW_STATUSES.includes(status)) {
    return NextResponse.json({ error: 'Choose a valid review status.' }, { status: 400 })
  }

  const id = Number(context.params.id)
  if (!Number.isInteger(id) || id < 1) {
    return NextResponse.json({ error: 'Select a valid submission.' }, { status: 400 })
  }

  try {
    const response = await fetch(`${CMS_URL}/api/submissions/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${CMS_API_TOKEN}`,
      },
      body: JSON.stringify({
        data: {
          status,
          reviewer: sessionUser.id,
          reviewer_note: reviewerNote,
        },
      }),
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    })
    const result = await response.json().catch(() => null)
    if (!response.ok) {
      return NextResponse.json({ error: result?.error?.message || 'The submission could not be updated.' }, { status: 502 })
    }
    return NextResponse.json({ submission: result?.data || result })
  } catch (error) {
    console.error('[Submissions API] Could not update submission.', error)
    return NextResponse.json({ error: 'The review service is unavailable.' }, { status: 503 })
  }
}

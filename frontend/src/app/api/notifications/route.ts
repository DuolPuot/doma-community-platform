import { NextRequest, NextResponse } from 'next/server'

const CMS_URL = process.env.CMS_URL || process.env.NEXT_PUBLIC_CMS_URL || 'http://localhost:1337'
const SESSION_COOKIE = 'doma_session'

export async function GET(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value
  if (!token) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 })

  try {
    const sessionResponse = await fetch(`${CMS_URL}/api/users/me`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    })
    if (!sessionResponse.ok) return NextResponse.json({ error: 'Your session has expired.' }, { status: 401 })
    const user = await sessionResponse.json()

    const response = await fetch(
      `${CMS_URL}/api/notifications?sort[0]=createdAt:desc&pagination[pageSize]=20&filters[recipient][id][$eq]=${user.id}`,
      {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
        signal: AbortSignal.timeout(10000),
      },
    )
    if (!response.ok) return NextResponse.json({ error: 'Notifications could not be loaded.' }, { status: 502 })
    const result = await response.json()
    return NextResponse.json({ notifications: result.data || [] })
  } catch (error) {
    console.error('[Notifications API] Could not reach Strapi.', error)
    return NextResponse.json({ error: 'The notification service is unavailable.' }, { status: 503 })
  }
}

export async function PUT(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value
  if (!token) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 })

  const body = await request.json().catch(() => null) as { id?: unknown; readAll?: unknown } | null
  const id = typeof body?.id === 'number' ? body.id : 0
  const readAll = body?.readAll === true
  if (!id && !readAll) {
    return NextResponse.json({ error: 'Select a notification.' }, { status: 400 })
  }

  try {
    const sessionResponse = await fetch(`${CMS_URL}/api/users/me`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    })
    if (!sessionResponse.ok) return NextResponse.json({ error: 'Your session has expired.' }, { status: 401 })
    const user = await sessionResponse.json()

    let ids: number[] = []
    if (readAll) {
      const listResponse = await fetch(
        `${CMS_URL}/api/notifications?pagination[pageSize]=100&filters[recipient][id][$eq]=${user.id}&filters[read][$eq]=false`,
        {
          headers: { Authorization: `Bearer ${token}` },
          cache: 'no-store',
          signal: AbortSignal.timeout(10000),
        },
      )
      if (!listResponse.ok) return NextResponse.json({ error: 'Notifications could not be loaded.' }, { status: 502 })
      const list = await listResponse.json()
      ids = (list.data || []).map((item: { id: number }) => item.id)
    } else {
      const notificationResponse = await fetch(
        `${CMS_URL}/api/notifications/${id}?populate=recipient`,
        {
          headers: { Authorization: `Bearer ${token}` },
          cache: 'no-store',
          signal: AbortSignal.timeout(10000),
        },
      )
      if (!notificationResponse.ok) {
        return NextResponse.json({ error: 'Notification not found.' }, { status: 404 })
      }
      const notification = await notificationResponse.json()
      if (notification?.data?.attributes?.recipient?.data?.id !== user.id &&
          notification?.data?.recipient?.id !== user.id) {
        return NextResponse.json({ error: 'Notification access is denied.' }, { status: 403 })
      }
      ids = [id]
    }

    await Promise.all(ids.map(async (notificationId) => {
      await fetch(`${CMS_URL}/api/notifications/${notificationId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ data: { read: true } }),
        cache: 'no-store',
        signal: AbortSignal.timeout(10000),
      })
    }))

    return NextResponse.json({ read: true, ids })
  } catch (error) {
    console.error('[Notifications API] Could not update notifications.', error)
    return NextResponse.json({ error: 'Notifications could not be updated.' }, { status: 503 })
  }
}

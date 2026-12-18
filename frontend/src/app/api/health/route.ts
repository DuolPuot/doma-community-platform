import { NextResponse } from 'next/server'

export async function GET() {
  const cmsUrl = process.env.CMS_URL || process.env.NEXT_PUBLIC_CMS_URL
  let cms: 'up' | 'down' = 'down'

  if (cmsUrl) {
    try {
      const response = await fetch(`${cmsUrl}/api/categories?pagination[pageSize]=1`, {
        cache: 'no-store',
        signal: AbortSignal.timeout(5000),
      })
      cms = response.ok ? 'up' : 'down'
    } catch {
      cms = 'down'
    }
  }

  return NextResponse.json(
    { status: cms === 'up' ? 'ok' : 'degraded', cms },
    { status: cms === 'up' ? 200 : 503 },
  )
}

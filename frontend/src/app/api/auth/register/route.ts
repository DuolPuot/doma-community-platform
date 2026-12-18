import { NextResponse } from 'next/server'

export async function POST() {
  return NextResponse.json(
    { error: 'Accounts are created by a Doma Super Admin. Contact your administrator for an invitation.' },
    { status: 403 },
  )
}

import { NextRequest, NextResponse } from 'next/server'
import { randomBytes } from 'crypto'
import { getCmsUserRole } from '@/lib/cms-user-role'

const CMS_URL = process.env.CMS_URL || process.env.NEXT_PUBLIC_CMS_URL || 'http://localhost:1337'
const CMS_API_TOKEN = process.env.CMS_API_TOKEN
const SESSION_COOKIE = 'doma_session'

type CmsUser = {
  id: number
  username?: string | null
  email?: string | null
  first_name?: string
  last_name?: string
  job_title?: string
  cms_access?: boolean
  confirmed?: boolean
  blocked?: boolean
  role?: { id?: number; name?: string; type?: string } | null
}

function roleName(role?: CmsUser['role']) {
  if (role?.type === 'doma-demo-api-admin') return 'Super Admin'
  if (role?.type === 'doma-demo-editor') return 'Editor'
  if (role?.type === 'authenticated') return 'Author'
  return role?.name || 'Member'
}

function publicUser(user: CmsUser) {
  const email = typeof user.email === 'string' ? user.email : ''
  const username = typeof user.username === 'string' ? user.username : ''
  const identity = username || email.split('@')[0]
  const parts = identity ? identity.split(/[._\s-]+/) : []
  return {
    id: user.id,
    firstName: user.first_name || (parts[0] ? parts[0][0].toUpperCase() + parts[0].slice(1) : 'User'),
    lastName: user.last_name || (parts.length > 1 ? parts.slice(1).map((part) => part[0].toUpperCase() + part.slice(1)).join(' ') : `ID ${user.id}`),
    jobTitle: user.job_title || '',
    email,
    role: roleName(user.role),
    username,
    cmsAccess: user.cms_access === true,
    status: !email || !username
      ? 'Incomplete'
      : user.confirmed === false || user.blocked
        ? 'Invited'
        : 'Active',
  }
}

async function requireAdmin(request: NextRequest) {
  const sessionToken = request.cookies.get(SESSION_COOKIE)?.value
  if (!sessionToken) return null

  const response = await fetch(`${CMS_URL}/api/users/me?populate=role`, {
    headers: { Authorization: `Bearer ${sessionToken}` },
    cache: 'no-store',
    signal: AbortSignal.timeout(10000),
  })
  if (!response.ok) return null

  const user = await response.json()
  if (!user || typeof user.id !== 'number') return null

  let role = user.role
  if (!role?.type) {
    try {
      role = await getCmsUserRole(user.id)
    } catch (error) {
      console.error('[Admin Users API] Could not verify the administrator role.', error)
      return null
    }
  }
  if (role?.type !== 'doma-demo-api-admin') return null
  return user
}

function cmsHeaders() {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${CMS_API_TOKEN}`,
  }
}

async function roleId(roleNameValue: string) {
  const response = await fetch(`${CMS_URL}/api/users-permissions/roles`, {
    headers: cmsHeaders(),
    cache: 'no-store',
    signal: AbortSignal.timeout(10000),
  })
  if (!response.ok) throw new Error(`Could not load roles (HTTP ${response.status}).`)
  const result = await response.json()
  const roles = result.roles || []
  const roleTypes: Record<string, string> = {
    'Super Admin': 'doma-demo-api-admin',
    Editor: 'doma-demo-editor',
    Author: 'authenticated',
  }
  const type = roleTypes[roleNameValue]
  if (!type) throw new Error('Choose a valid user role.')
  const role = roles.find((item: { type: string }) => item.type === type)
  if (!role) throw new Error(`The ${roleNameValue} role is unavailable in Strapi.`)
  return role.id
}

async function writeAuditLog(actorId: number, action: string, userId: number, detail: Record<string, unknown>) {
  try {
    const response = await fetch(`${CMS_URL}/api/audit-logs`, {
      method: 'POST',
      headers: cmsHeaders(),
      body: JSON.stringify({
        data: {
          action,
          content_type: 'user',
          content_id: String(userId),
          detail,
          performed_by: actorId,
          performed_at: new Date().toISOString(),
        },
      }),
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    })
    if (!response.ok) throw new Error(`CMS returned HTTP ${response.status}.`)
    return null
  } catch (error) {
    console.error(`[Admin Users API] User ${action} succeeded, but its audit record failed.`, error)
    return 'User changes were saved, but the audit record could not be written. Contact the system administrator.'
  }
}

async function sendAccountInvite(email: string) {
  try {
    const response = await fetch(`${CMS_URL}/api/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    })
    if (!response.ok) throw new Error(`CMS returned HTTP ${response.status}.`)
    return null
  } catch (error) {
    console.error('[Admin Users API] Account was created, but its activation email could not be sent.', error)
    return 'The account was created, but the password-setup email could not be sent. Check the CMS email configuration and resend a password reset.'
  }
}

export async function GET(request: NextRequest) {
  if (!CMS_API_TOKEN) {
    return NextResponse.json({ error: 'CMS API access is not configured.' }, { status: 503 })
  }
  if (!(await requireAdmin(request))) {
    return NextResponse.json({ error: 'Administrator access is required.' }, { status: 403 })
  }

  try {
    const response = await fetch(`${CMS_URL}/api/users?populate=role&sort=username:ASC&pagination[pageSize]=100`, {
      headers: cmsHeaders(),
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    })
    if (!response.ok) throw new Error(`CMS returned HTTP ${response.status}.`)
    const users = await response.json()
    return NextResponse.json({ users: (Array.isArray(users) ? users : []).map(publicUser) })
  } catch (error) {
    console.error('[Admin Users API] Could not load users.', error)
    return NextResponse.json({ error: 'Users could not be loaded.' }, { status: 502 })
  }
}

export async function POST(request: NextRequest) {
  if (!CMS_API_TOKEN) {
    return NextResponse.json({ error: 'CMS API access is not configured.' }, { status: 503 })
  }
  const actor = await requireAdmin(request)
  if (!actor) {
    return NextResponse.json({ error: 'Administrator access is required.' }, { status: 403 })
  }

  const body = await request.json().catch(() => null) as Record<string, unknown> | null
  const firstName = typeof body?.firstName === 'string' ? body.firstName.trim() : ''
  const lastName = typeof body?.lastName === 'string' ? body.lastName.trim() : ''
  const jobTitle = typeof body?.jobTitle === 'string' ? body.jobTitle.trim() : ''
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : ''
  const username = typeof body?.username === 'string' ? body.username.trim() : ''
  const roleNameValue = typeof body?.role === 'string' ? body.role : 'Author'
  const cmsAccess = body?.cmsAccess === true
  if (!email || !email.includes('@')) return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 })
  if (!firstName || firstName.length > 80 || !lastName || lastName.length > 80 || jobTitle.length > 120) {
    return NextResponse.json({ error: 'Enter valid first name, last name and job title values.' }, { status: 400 })
  }
  if (body?.cmsAccess !== undefined && typeof body.cmsAccess !== 'boolean') {
    return NextResponse.json({ error: 'CMS access must be enabled or disabled.' }, { status: 400 })
  }
  try {
    const role = await roleId(roleNameValue)
    const response = await fetch(`${CMS_URL}/api/users`, {
      method: 'POST',
      headers: cmsHeaders(),
      body: JSON.stringify({
        username: username || email,
        email,
        password: randomBytes(32).toString('hex'),
        first_name: firstName,
        last_name: lastName,
        job_title: jobTitle,
        cms_access: cmsAccess,
        confirmed: true,
        blocked: false,
        role,
      }),
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    })
    const result = await response.json().catch(() => null)
    if (!response.ok) {
      const message = result?.error?.message || result?.message?.[0]?.messages?.[0]?.message || 'The user could not be created.'
      return NextResponse.json({ error: message }, { status: response.status === 400 ? 400 : 502 })
    }
    const auditWarning = await writeAuditLog(actor.id, 'user.create', result.id, {
      email,
      role: roleNameValue,
      cmsAccess,
    })
    const inviteWarning = await sendAccountInvite(email)
    return NextResponse.json({ user: publicUser(result), auditWarning, inviteWarning }, { status: 201 })
  } catch (error) {
    console.error('[Admin Users API] Could not create user.', error)
    return NextResponse.json({ error: error instanceof Error ? error.message : 'The user could not be created.' }, { status: 502 })
  }
}

export async function PUT(request: NextRequest) {
  if (!CMS_API_TOKEN) {
    return NextResponse.json({ error: 'CMS API access is not configured.' }, { status: 503 })
  }
  const actor = await requireAdmin(request)
  if (!actor) {
    return NextResponse.json({ error: 'Administrator access is required.' }, { status: 403 })
  }

  const body = await request.json().catch(() => null) as Record<string, unknown> | null
  const id = typeof body?.id === 'number' ? body.id : 0
  const firstName = typeof body?.firstName === 'string' ? body.firstName.trim() : ''
  const lastName = typeof body?.lastName === 'string' ? body.lastName.trim() : ''
  const jobTitle = typeof body?.jobTitle === 'string' ? body.jobTitle.trim() : ''
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : ''
  const username = typeof body?.username === 'string' ? body.username.trim() : ''
  const roleNameValue = typeof body?.role === 'string' ? body.role : 'Author'
  const cmsAccess = body?.cmsAccess === true
  if (body?.websitePassword !== undefined && typeof body.websitePassword !== 'string') {
    return NextResponse.json({ error: 'Enter a valid website password.' }, { status: 400 })
  }
  if (body?.websitePasswordConfirmation !== undefined && typeof body.websitePasswordConfirmation !== 'string') {
    return NextResponse.json({ error: 'Confirm the website password.' }, { status: 400 })
  }
  const websitePassword = typeof body?.websitePassword === 'string' ? body.websitePassword : ''
  const websitePasswordConfirmation = typeof body?.websitePasswordConfirmation === 'string'
    ? body.websitePasswordConfirmation
    : ''
  const passwordUpdateRequested = websitePassword.length > 0 || websitePasswordConfirmation.length > 0
  if (!id) return NextResponse.json({ error: 'Select a valid user.' }, { status: 400 })
  if (!email || !email.includes('@')) return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 })
  if (!firstName || firstName.length > 80 || !lastName || lastName.length > 80 || jobTitle.length > 120) {
    return NextResponse.json({ error: 'Enter valid first name, last name and job title values.' }, { status: 400 })
  }
  if (body?.cmsAccess !== undefined && typeof body.cmsAccess !== 'boolean') {
    return NextResponse.json({ error: 'CMS access must be enabled or disabled.' }, { status: 400 })
  }
  if (passwordUpdateRequested && (websitePassword.length < 12 || websitePassword.length > 1024)) {
    return NextResponse.json({ error: 'Use a website password between 12 and 1024 characters.' }, { status: 400 })
  }
  if (passwordUpdateRequested && websitePassword !== websitePasswordConfirmation) {
    return NextResponse.json({ error: 'The website password confirmation does not match.' }, { status: 400 })
  }

  try {
    const role = await roleId(roleNameValue)
    const response = await fetch(`${CMS_URL}/api/users/${id}`, {
      method: 'PUT',
      headers: cmsHeaders(),
      body: JSON.stringify({
        username: username || email,
        email,
        first_name: firstName,
        last_name: lastName,
        job_title: jobTitle,
        cms_access: cmsAccess,
        role,
        ...(passwordUpdateRequested ? { password: websitePassword } : {}),
      }),
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    })
    const result = await response.json().catch(() => null)
    if (!response.ok) {
      const message = result?.error?.message || 'The user could not be updated.'
      return NextResponse.json({ error: message }, { status: response.status === 400 ? 400 : 502 })
    }
    const auditWarning = await writeAuditLog(actor.id, 'user.update', id, {
      email,
      role: roleNameValue,
      cmsAccess,
      websitePasswordUpdated: passwordUpdateRequested,
    })
    return NextResponse.json({
      user: publicUser(result),
      auditWarning,
      passwordUpdated: passwordUpdateRequested,
    })
  } catch (error) {
    console.error('[Admin Users API] Could not update user.', error)
    return NextResponse.json({ error: error instanceof Error ? error.message : 'The user could not be updated.' }, { status: 502 })
  }
}

export async function DELETE(request: NextRequest) {
  if (!CMS_API_TOKEN) {
    return NextResponse.json({ error: 'CMS API access is not configured.' }, { status: 503 })
  }
  const actor = await requireAdmin(request)
  if (!actor) {
    return NextResponse.json({ error: 'Administrator access is required.' }, { status: 403 })
  }

  const body = await request.json().catch(() => null) as Record<string, unknown> | null
  const id = typeof body?.id === 'number' ? body.id : 0
  if (!id) return NextResponse.json({ error: 'Select a valid user.' }, { status: 400 })

  try {
    const response = await fetch(`${CMS_URL}/api/users/${id}`, {
      method: 'DELETE',
      headers: cmsHeaders(),
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    })
    if (!response.ok) {
      const result = await response.json().catch(() => null)
      const message = result?.error?.message || 'The user could not be removed.'
      return NextResponse.json({ error: message }, { status: response.status === 400 ? 400 : 502 })
    }
    const auditWarning = await writeAuditLog(actor.id, 'user.delete', id, {})
    return NextResponse.json({ deleted: true, auditWarning })
  } catch (error) {
    console.error('[Admin Users API] Could not delete user.', error)
    return NextResponse.json({ error: 'The user could not be removed.' }, { status: 502 })
  }
}

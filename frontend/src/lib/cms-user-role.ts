type CmsUserRole = {
  name?: string
  type: string
}

export async function getCmsUserRole(userId: number, userJwt?: string): Promise<CmsUserRole | null> {
  const token = userJwt || process.env.CMS_API_TOKEN
  if (!token) return null

  const cmsUrl = process.env.CMS_URL || process.env.NEXT_PUBLIC_CMS_URL || 'http://localhost:1337'
  const endpoint = userJwt
    ? '/api/users/me?populate=role'
    : `/api/users/${userId}?populate=role`
  const response = await fetch(`${cmsUrl}${endpoint}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
    signal: AbortSignal.timeout(10000),
  })
  if (!response.ok) {
    throw new Error(`Could not load the user's role (HTTP ${response.status}).`)
  }

  const result: unknown = await response.json()
  if (
    typeof result !== 'object' ||
    result === null ||
    !('id' in result) ||
    result.id !== userId
  ) {
    throw new Error('CMS returned an invalid user record while loading its role.')
  }

  const role = 'role' in result ? result.role : null
  if (
    typeof role !== 'object' ||
    role === null ||
    !('type' in role) ||
    typeof role.type !== 'string'
  ) {
    return null
  }

  return {
    name: 'name' in role && typeof role.name === 'string' ? role.name : undefined,
    type: role.type,
  }
}

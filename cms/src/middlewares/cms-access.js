'use strict'

async function findCmsMember(strapi, adminUser) {
  const memberQuery = strapi.query('plugin::users-permissions.user')
  const linkedMember = await memberQuery.findOne({
    where: { cms_admin_user_id: adminUser.id },
  })
  if (linkedMember) return linkedMember

  const email = typeof adminUser.email === 'string'
    ? adminUser.email.trim().toLowerCase()
    : ''
  if (!email) return null

  const member = await memberQuery.findOne({ where: { email } })
  if (!member) return null
  if (member.cms_admin_user_id !== null && member.cms_admin_user_id !== undefined) {
    return member.cms_admin_user_id === adminUser.id ? member : null
  }
  if (member.cms_access !== true) return member

  return memberQuery.update({
    where: { id: member.id },
    data: { cms_admin_user_id: adminUser.id },
  })
}

module.exports = (config, { strapi }) => {
  return async (ctx, next) => {
    if (ctx.path === '/api/auth/local/register' && ctx.method === 'POST') {
      return ctx.forbidden('Doma accounts are created by an administrator.')
    }

    if (!ctx.path.startsWith('/admin')) return next()

    if (ctx.path === '/admin/login' && ctx.method === 'POST') {
      const email = typeof ctx.request.body?.email === 'string'
        ? ctx.request.body.email.trim().toLowerCase()
        : ''
      if (email) {
        const adminUser = await strapi.query('admin::user').findOne({
          where: { email: { $eqi: email } },
        })
        const member = adminUser
          ? await findCmsMember(strapi, adminUser)
          : await strapi.query('plugin::users-permissions.user').findOne({ where: { email } })
        if (!member || member.cms_access !== true) {
          return ctx.forbidden('CMS access has not been granted to this account.')
        }
      }
      return next()
    }

    const authorization = ctx.get('authorization')
    if (authorization.startsWith('Bearer ')) {
      const token = authorization.slice(7)
      const { payload, isValid } = strapi.service('admin::token').decodeJwtToken(token)
      if (!isValid || !payload?.id) return next()

      const adminUser = await strapi.query('admin::user').findOne({
        where: { id: payload.id },
      })
      if (!adminUser) return ctx.unauthorized('The CMS account no longer exists.')

      const member = await findCmsMember(strapi, adminUser)
      if (!member || member.cms_access !== true) {
        return ctx.forbidden('CMS access has not been granted to this account.')
      }
    }

    return next()
  }
}

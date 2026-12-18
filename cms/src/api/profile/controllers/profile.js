'use strict'

module.exports = {
  async update(ctx) {
    const user = ctx.state.user
    if (!user) return ctx.unauthorized('Sign in to update your profile.')

    const body = ctx.request.body || {}
    const firstName = typeof body.first_name === 'string' ? body.first_name.trim() : ''
    const lastName = typeof body.last_name === 'string' ? body.last_name.trim() : ''
    const jobTitle = typeof body.job_title === 'string' ? body.job_title.trim() : ''

    if (!firstName || firstName.length > 80) {
      return ctx.badRequest('First name is required and must be 80 characters or fewer.')
    }
    if (!lastName || lastName.length > 80) {
      return ctx.badRequest('Last name is required and must be 80 characters or fewer.')
    }
    if (jobTitle.length > 120) {
      return ctx.badRequest('Job title must be 120 characters or fewer.')
    }

    const updatedUser = await strapi.entityService.update(
      'plugin::users-permissions.user',
      user.id,
      { data: { first_name: firstName, last_name: lastName, job_title: jobTitle } },
    )

    ctx.body = {
      id: updatedUser.id,
      username: updatedUser.username,
      email: updatedUser.email,
      first_name: updatedUser.first_name,
      last_name: updatedUser.last_name,
      job_title: updatedUser.job_title,
      cms_access: updatedUser.cms_access === true,
    }
  },
}

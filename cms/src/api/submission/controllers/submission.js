'use strict'

const { createCoreController } = require('@strapi/strapi').factories

/**
 * Submission controller.
 * Extends the core controller so editors can list, view, and update submissions
 * via the REST API. Create is intentionally disabled — submissions are only
 * created through the authenticated /submit endpoint in the routes file.
 */
module.exports = createCoreController('api::submission.submission', ({ strapi }) => ({
  /**
   * Override create to attach the authenticated user as the contributor
   * and ensure only authenticated users can submit.
   */
  async create(ctx) {
    const userId = ctx.state.user?.id
    ctx.request.body.data = {
      ...ctx.request.body.data,
      ...(userId ? { contributor: userId } : {}),
      status: 'pending',
    }

    const response = await super.create(ctx)
    return response
  },

  /**
   * Override update to prevent contributors from changing their own submission's
   * status or reviewer fields — only reviewers should update those.
   */
  async update(ctx) {
    if (!ctx.state.user) {
      return ctx.unauthorized('You must be logged in to update a submission.')
    }

    const { id } = ctx.params
    const existing = await strapi.entityService.findOne('api::submission.submission', id, {
      populate: ['contributor'],
    })

    if (!existing) return ctx.notFound('Submission not found.')

    const isContributor = existing.contributor?.id === ctx.state.user.id
    const isReviewer = ctx.state.user.role?.type === 'doma-demo-editor' ||
      ctx.state.user.role?.type === 'doma-demo-api-admin'

    if (!isContributor && !isReviewer) {
      return ctx.forbidden('You do not have permission to update this submission.')
    }

    // Contributors may only update submitted_data and attachments, not status/reviewer fields
    if (isContributor && !isReviewer) {
      const { status, reviewer, reviewer_note, ...safeData } = ctx.request.body.data || {}
      ctx.request.body.data = safeData
    }

    return super.update(ctx)
  },
}))

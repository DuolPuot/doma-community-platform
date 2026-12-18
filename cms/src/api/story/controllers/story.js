'use strict'
const { createCoreController } = require('@strapi/strapi').factories
const { writeAuditLog } = require('../../../utils/audit')

module.exports = createCoreController('api::story.story', ({ strapi }) => ({
  async delete(ctx) {
    const { id } = ctx.params
    await this.validateQuery(ctx)
    const sanitizedQuery = await this.sanitizeQuery(ctx)
    const story = await strapi.entityService.findOne('api::story.story', id, sanitizedQuery)

    if (!story) {
      return ctx.notFound('Story not found')
    }

    const archivedStory = await strapi.entityService.update('api::story.story', id, {
      data: { publishedAt: null },
    })
    await writeAuditLog('archive', 'story', id, null, null)

    const sanitizedStory = await this.sanitizeOutput(archivedStory, ctx)
    return this.transformResponse(sanitizedStory)
  },
}))

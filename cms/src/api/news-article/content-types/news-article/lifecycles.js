'use strict'

const { socialQueue } = require('../../../../utils/queues')
const { writeAuditLog } = require('../../../../utils/audit')

/**
 * News-article lifecycle hooks.
 * Enqueues a social cross-post job when an article transitions to published.
 * The channels included are controlled by the article's cross_post_* fields.
 */
module.exports = {
  async afterCreate(event) {
    await writeAuditLog('create', 'news-article', event.result.id, null, event.result)
    await maybeCrossPost(event.result, null)
  },

  async afterUpdate(event) {
    await writeAuditLog('update', 'news-article', event.result.id, event.params.data, event.result)
    // Only cross-post on the transition from draft → published
    const wasPublished = event.params.data?.publishedAt !== undefined && event.params.data.publishedAt !== null
    if (wasPublished) {
      await maybeCrossPost(event.result, event.params.data)
    }
  },
}

async function maybeCrossPost(article, updateData) {
  // article is freshly published only when it has a publishedAt
  if (!article.publishedAt) return

  const channels = []
  if (article.cross_post_telegram) channels.push('telegram')
  if (article.cross_post_facebook) channels.push('facebook')
  if (!channels.length) return

  await socialQueue.add({
    articleId: article.id,
    title: article.title,
    summary: article.summary || '',
    slug: article.slug,
    channels,
  })
  strapi.log.info(`[NewsArticle] Queued social cross-post for article ${article.id} → channels: ${channels.join(', ')}`)
}

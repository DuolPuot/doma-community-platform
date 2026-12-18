'use strict'

const { imageQueue } = require('../../../../utils/queues')
const { writeAuditLog } = require('../../../../utils/audit')

/**
 * Photo lifecycle hooks.
 * Enqueues an image-processing job whenever a photo is created or updated
 * with an original_url so that the worker can generate thumbnail + web copy.
 */
module.exports = {
  async afterCreate(event) {
    const { id, original_url } = event.result
    await writeAuditLog('create', 'photo', id, null, event.result)

    if (original_url) {
      await imageQueue.add({ photoId: id, originalUrl: original_url })
      strapi.log.info(`[Photo] Queued image processing for photo ${id}`)
    }
  },

  async afterUpdate(event) {
    const { id, original_url, processing_status } = event.result
    await writeAuditLog('update', 'photo', id, event.params.data, event.result)

    // Re-queue only when the URL changed and is not already processed
    const urlChanged = event.params.data?.original_url !== undefined
    if (urlChanged && original_url && processing_status !== 'ready') {
      await imageQueue.add({ photoId: id, originalUrl: original_url })
      strapi.log.info(`[Photo] Re-queued image processing for photo ${id}`)
    }
  },
}

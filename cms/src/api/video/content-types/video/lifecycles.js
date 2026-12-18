'use strict'

const { videoQueue } = require('../../../../utils/queues')
const { writeAuditLog } = require('../../../../utils/audit')

/**
 * Video lifecycle hooks.
 * Enqueues a video-processing job whenever a video is created or updated
 * with an original_file_url so that the worker can produce 360p + 720p MP4s
 * and extract a thumbnail frame.
 */
module.exports = {
  async afterCreate(event) {
    const { id, original_file_url } = event.result
    await writeAuditLog('create', 'video', id, null, event.result)

    if (original_file_url) {
      await videoQueue.add({ videoId: id, originalUrl: original_file_url })
      strapi.log.info(`[Video] Queued video processing for video ${id}`)
    }
  },

  async afterUpdate(event) {
    const { id, original_file_url, processing_status } = event.result
    await writeAuditLog('update', 'video', id, event.params.data, event.result)

    const urlChanged = event.params.data?.original_file_url !== undefined
    if (urlChanged && original_file_url && processing_status !== 'ready') {
      await videoQueue.add({ videoId: id, originalUrl: original_file_url })
      strapi.log.info(`[Video] Re-queued video processing for video ${id}`)
    }
  },
}

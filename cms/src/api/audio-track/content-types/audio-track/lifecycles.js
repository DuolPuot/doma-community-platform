'use strict'

const { audioQueue } = require('../../../../utils/queues')
const { writeAuditLog } = require('../../../../utils/audit')

/**
 * Audio-track lifecycle hooks.
 * Enqueues an audio-processing job whenever a track is created or updated
 * with an original_file_url so that the worker can transcode to 128kbps MP3.
 */
module.exports = {
  async afterCreate(event) {
    const { id, original_file_url } = event.result
    await writeAuditLog('create', 'audio-track', id, null, event.result)

    if (original_file_url) {
      await audioQueue.add({ trackId: id, originalUrl: original_file_url })
      strapi.log.info(`[AudioTrack] Queued audio processing for track ${id}`)
    }
  },

  async afterUpdate(event) {
    const { id, original_file_url, processing_status } = event.result
    await writeAuditLog('update', 'audio-track', id, event.params.data, event.result)

    const urlChanged = event.params.data?.original_file_url !== undefined
    if (urlChanged && original_file_url && processing_status !== 'ready') {
      await audioQueue.add({ trackId: id, originalUrl: original_file_url })
      strapi.log.info(`[AudioTrack] Re-queued audio processing for track ${id}`)
    }
  },
}

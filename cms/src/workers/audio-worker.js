'use strict'

/**
 * Audio processing worker
 * Transcodes original audio to 128kbps MP3 using FFmpeg,
 * uploads to Cloudinary, updates the audio-track record.
 */

const path = require('path')
const os = require('os')
const fs = require('fs')
const https = require('https')
const ffmpeg = require('fluent-ffmpeg')
const cloudinary = require('cloudinary').v2
const { audioQueue } = require('../utils/queues')

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_NAME,
  api_key: process.env.CLOUDINARY_KEY,
  api_secret: process.env.CLOUDINARY_SECRET,
})

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest)
    https.get(url, (res) => {
      res.pipe(file)
      file.on('finish', () => file.close(resolve))
    }).on('error', reject)
  })
}

function transcodeAudio(inputPath, outputPath) {
  return new Promise((resolve, reject) => {
    ffmpeg(inputPath)
      .audioCodec('libmp3lame')
      .audioBitrate('128k')
      .format('mp3')
      .on('end', resolve)
      .on('error', reject)
      .save(outputPath)
  })
}

audioQueue.process(async (job) => {
  const { trackId, originalUrl } = job.data
  strapi.log.info(`[AudioWorker] Processing track ${trackId}`)

  const tmpDir = os.tmpdir()
  const originalPath = path.join(tmpDir, `audio_${trackId}_original`)
  const mp3Path = path.join(tmpDir, `audio_${trackId}_web.mp3`)

  try {
    await downloadFile(originalUrl, originalPath)
    await transcodeAudio(originalPath, mp3Path)

    const result = await cloudinary.uploader.upload(mp3Path, {
      folder: 'doma/audio/web',
      resource_type: 'video', // Cloudinary uses 'video' resource_type for audio
    })

    await strapi.entityService.update('api::audio-track.audio-track', trackId, {
      data: {
        web_copy_url: result.secure_url,
        processing_status: 'ready',
      },
    })

    strapi.log.info(`[AudioWorker] Track ${trackId} processed successfully`)
  } catch (err) {
    strapi.log.error(`[AudioWorker] Failed to process track ${trackId}:`, err)
    await strapi.entityService.update('api::audio-track.audio-track', trackId, {
      data: { processing_status: 'failed' },
    })
    throw err
  } finally {
    ;[originalPath, mp3Path].forEach((f) => { try { fs.unlinkSync(f) } catch (_) {} })
  }
})

module.exports = audioQueue

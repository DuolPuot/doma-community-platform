'use strict'

/**
 * Video processing worker
 * - Extracts thumbnail at 5s
 * - Transcodes to 360p MP4 and 720p MP4
 * - Uploads all outputs to S3
 * - Updates video record
 */

const path = require('path')
const os = require('os')
const fs = require('fs')
const https = require('https')
const ffmpeg = require('fluent-ffmpeg')
const AWS = require('aws-sdk')
const { videoQueue } = require('../utils/queues')

const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION || 'us-east-1',
})

const BUCKET = process.env.AWS_S3_BUCKET_MEDIA

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest)
    https.get(url, (res) => {
      res.pipe(file)
      file.on('finish', () => file.close(resolve))
    }).on('error', reject)
  })
}

function extractThumbnail(inputPath, outputPath) {
  return new Promise((resolve, reject) => {
    ffmpeg(inputPath)
      .screenshots({ timestamps: ['5'], filename: path.basename(outputPath), folder: path.dirname(outputPath), size: '1280x720' })
      .on('end', resolve)
      .on('error', reject)
  })
}

function transcodeVideo(inputPath, outputPath, height) {
  return new Promise((resolve, reject) => {
    ffmpeg(inputPath)
      .videoCodec('libx264')
      .audioCodec('aac')
      .size(`?x${height}`)
      .outputOptions(['-crf 23', '-preset fast', '-movflags +faststart'])
      .format('mp4')
      .on('end', resolve)
      .on('error', reject)
      .save(outputPath)
  })
}

async function uploadToS3(filePath, key, contentType) {
  const fileStream = fs.createReadStream(filePath)
  const params = {
    Bucket: BUCKET,
    Key: key,
    Body: fileStream,
    ContentType: contentType,
    ACL: 'public-read',
  }
  const result = await s3.upload(params).promise()
  return result.Location
}

videoQueue.process(async (job) => {
  const { videoId, originalUrl } = job.data
  strapi.log.info(`[VideoWorker] Processing video ${videoId}`)

  const tmpDir = os.tmpdir()
  const originalPath = path.join(tmpDir, `video_${videoId}_original.mp4`)
  const thumbPath = path.join(tmpDir, `video_${videoId}_thumb.jpg`)
  const lowResPath = path.join(tmpDir, `video_${videoId}_360p.mp4`)
  const stdResPath = path.join(tmpDir, `video_${videoId}_720p.mp4`)

  try {
    await downloadFile(originalUrl, originalPath)
    await extractThumbnail(originalPath, thumbPath)
    await transcodeVideo(originalPath, lowResPath, 360)
    await transcodeVideo(originalPath, stdResPath, 720)

    const [thumbUrl, lowResUrl, stdResUrl] = await Promise.all([
      uploadToS3(thumbPath, `videos/${videoId}/thumb.jpg`, 'image/jpeg'),
      uploadToS3(lowResPath, `videos/${videoId}/360p.mp4`, 'video/mp4'),
      uploadToS3(stdResPath, `videos/${videoId}/720p.mp4`, 'video/mp4'),
    ])

    await strapi.entityService.update('api::video.video', videoId, {
      data: {
        thumbnail_url: thumbUrl,
        low_res_url: lowResUrl,
        standard_res_url: stdResUrl,
        processing_status: 'ready',
      },
    })

    strapi.log.info(`[VideoWorker] Video ${videoId} processed successfully`)
  } catch (err) {
    strapi.log.error(`[VideoWorker] Failed to process video ${videoId}:`, err)
    await strapi.entityService.update('api::video.video', videoId, {
      data: { processing_status: 'failed' },
    })
    throw err
  } finally {
    ;[originalPath, thumbPath, lowResPath, stdResPath].forEach((f) => {
      try { fs.unlinkSync(f) } catch (_) {}
    })
  }
})

module.exports = videoQueue

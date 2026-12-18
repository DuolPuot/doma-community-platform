'use strict'

/**
 * Image processing worker
 * Generates thumbnail (100x100) and web copy (max 800px wide) via Sharp,
 * uploads both to Cloudinary, then updates the photo record.
 */

const path = require('path')
const os = require('os')
const fs = require('fs')
const https = require('https')
const sharp = require('sharp')
const cloudinary = require('cloudinary').v2
const { imageQueue } = require('../utils/queues')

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

imageQueue.process(async (job) => {
  const { photoId, originalUrl } = job.data
  strapi.log.info(`[ImageWorker] Processing photo ${photoId}`)

  const tmpDir = os.tmpdir()
  const originalPath = path.join(tmpDir, `photo_${photoId}_original`)
  const thumbPath = path.join(tmpDir, `photo_${photoId}_thumb.jpg`)
  const webPath = path.join(tmpDir, `photo_${photoId}_web.jpg`)

  try {
    await downloadFile(originalUrl, originalPath)

    // Generate thumbnail 100x100
    await sharp(originalPath).resize(100, 100, { fit: 'cover' }).jpeg({ quality: 80 }).toFile(thumbPath)

    // Generate web copy max 800px wide
    await sharp(originalPath).resize(800, null, { fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 85 }).toFile(webPath)

    // Upload to Cloudinary
    const thumbResult = await cloudinary.uploader.upload(thumbPath, { folder: 'doma/photos/thumbnails' })
    const webResult = await cloudinary.uploader.upload(webPath, { folder: 'doma/photos/web' })

    // Update photo record
    await strapi.entityService.update('api::photo.photo', photoId, {
      data: {
        thumbnail_url: thumbResult.secure_url,
        web_url: webResult.secure_url,
        processing_status: 'ready',
      },
    })

    strapi.log.info(`[ImageWorker] Photo ${photoId} processed successfully`)
  } catch (err) {
    strapi.log.error(`[ImageWorker] Failed to process photo ${photoId}:`, err)
    await strapi.entityService.update('api::photo.photo', photoId, {
      data: { processing_status: 'failed' },
    })
    throw err
  } finally {
    ;[originalPath, thumbPath, webPath].forEach((f) => { try { fs.unlinkSync(f) } catch (_) {} })
  }
})

module.exports = imageQueue

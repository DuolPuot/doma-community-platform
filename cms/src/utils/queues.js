'use strict'

const Bull = require('bull')

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379'

const imageQueue = new Bull('image-processing', redisUrl)
const audioQueue = new Bull('audio-processing', redisUrl)
const videoQueue = new Bull('video-processing', redisUrl)
const socialQueue = new Bull('social-crosspost', redisUrl)

module.exports = { imageQueue, audioQueue, videoQueue, socialQueue }

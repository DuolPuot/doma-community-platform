'use strict'

/**
 * Social cross-post worker
 * Handles posting published content to Telegram channel and Facebook Page.
 */

const https = require('https')
const { socialQueue } = require('../utils/queues')

// ── Telegram ──────────────────────────────────────────────────────────────────
async function postToTelegram(text) {
  const token = process.env.TELEGRAM_BOT_TOKEN
  const chatId = process.env.TELEGRAM_GROUP_ID
  if (!token || !chatId) return { ok: false, error: 'Telegram not configured' }

  const body = JSON.stringify({ chat_id: chatId, text, parse_mode: 'HTML', disable_web_page_preview: false })

  return new Promise((resolve) => {
    const req = https.request(
      { hostname: 'api.telegram.org', path: `/bot${token}/sendMessage`, method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) } },
      (res) => {
        let data = ''
        res.on('data', (chunk) => { data += chunk })
        res.on('end', () => resolve(JSON.parse(data)))
      }
    )
    req.on('error', (err) => resolve({ ok: false, error: err.message }))
    req.write(body)
    req.end()
  })
}

// ── Facebook ──────────────────────────────────────────────────────────────────
async function postToFacebook(message, link) {
  const pageId = process.env.FACEBOOK_PAGE_ID
  const token = process.env.FACEBOOK_PAGE_TOKEN
  if (!pageId || !token) return { success: false, error: 'Facebook not configured' }

  const params = new URLSearchParams({ message, link, access_token: token })
  const path = `/${pageId}/feed?${params.toString()}`

  return new Promise((resolve) => {
    const req = https.request(
      { hostname: 'graph.facebook.com', path, method: 'POST' },
      (res) => {
        let data = ''
        res.on('data', (chunk) => { data += chunk })
        res.on('end', () => resolve(JSON.parse(data)))
      }
    )
    req.on('error', (err) => resolve({ success: false, error: err.message }))
    req.end()
  })
}

// ── Worker ────────────────────────────────────────────────────────────────────
socialQueue.process(async (job) => {
  const { articleId, title, summary, slug, channels } = job.data
  const frontendUrl = process.env.FRONTEND_URL || 'https://domacommunity.org'
  const link = `${frontendUrl}/news/${slug}`
  const text = `📢 <b>${title}</b>\n\n${summary || ''}\n\n🔗 ${link}`

  const results = {}

  if (channels.includes('telegram')) {
    results.telegram = await postToTelegram(text)
  }

  if (channels.includes('facebook')) {
    results.facebook = await postToFacebook(`${title}\n\n${summary || ''}`, link)
  }

  // Log results — failures surfaced in dashboard via social_post_log
  strapi.log.info(`[SocialWorker] Cross-post results for article ${articleId}:`, JSON.stringify(results))

  return results
})

module.exports = socialQueue

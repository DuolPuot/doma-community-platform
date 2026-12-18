'use strict'

require('dotenv').config()

// ── Env validation ────────────────────────────────────────────────────────────
const HARD = {
  TELEGRAM_BOT_TOKEN: 'Get from @BotFather → /newbot',
  TELEGRAM_GROUP_ID:  'Run /chatid in your Telegram group',
}
const SOFT = {
  CMS_API_TOKEN: 'Create Full-Access token in Strapi Admin → Settings → API Tokens',
}

const missing = Object.entries(HARD).filter(([k]) => {
  const v = process.env[k]?.trim()
  return !v || /^replace_with_/i.test(v)
})
if (missing.length) {
  console.error('\n❌  Cannot start — missing env vars:')
  missing.forEach(([k, h]) => console.error(`   ${k}  →  ${h}`))
  process.exit(1)
}

const softMissing = Object.entries(SOFT).filter(([k]) => {
  const v = process.env[k]?.trim()
  return !v || /^replace_with_/i.test(v)
})
if (softMissing.length) {
  console.warn('⚠️  CMS disabled (no quiz/platform search). Bot answers history & bylaws offline.')
}

// ── Dependencies ──────────────────────────────────────────────────────────────
const cron = require('node-cron')
const cms  = require('./cms')
const { bot, sendToGroup, sendQuizPoll } = require('./telegram')
const { morning, evening, formatAnswerReveal } = require('./messages')
const { connectWhatsApp, sendToWAGroup } = require('./whatsapp')
const officialNews = require('./official-news')
const { buildCommunityMessage } = require('./community-awareness')

const announcedNoticeUrls = new Set()
const announcedDevelopmentUrls = new Set()

async function announceLatestOfficialNotice() {
  try {
    const notices = await officialNews.getLatestAnnouncements(3)
    const newest = notices.find((notice) => !announcedNoticeUrls.has(notice.url))
    if (!newest) return

    announcedNoticeUrls.add(newest.url)
    const message =
      `Official NEC announcement:\n\n` +
      `*${newest.title}*\n` +
      `${newest.summary ? newest.summary + '\n\n' : ''}` +
      `${newest.url}\n\nSource: https://nec.gov.ss/en/announcements`
    await sendToGroup(message)
  } catch (err) {
    console.warn('[NEC announcement] Could not publish update:', err.message)
  }
}

// Check official NEC public notices every six hours and publish only new notices.
cron.schedule('0 */6 * * *', announceLatestOfficialNotice, {
  timezone: process.env.TZ || 'Africa/Juba',
})

async function announceLatestDevelopmentNews() {
  try {
    const items = await officialNews.getSsbcLatestNews(5)
    const newest = items.find((item) => !announcedDevelopmentUrls.has(item.url))
    if (!newest) return
    announcedDevelopmentUrls.add(newest.url)
    const message =
      `South Sudan development update from SSBC:\n\n` +
      `*${newest.title}*\n${newest.url}\n\nSource: https://www.ssbc.gov.ss/`
    await sendToGroup(message)
    await sendToWAGroup(message)
  } catch (err) {
    console.warn('[SSBC development] Could not publish update:', err.message)
  }
}

// Check SSBC for a new public development headline every twelve hours.
cron.schedule('30 */12 * * *', announceLatestDevelopmentNews, {
  timezone: process.env.TZ || 'Africa/Juba',
})

async function announceCommunityMessage(period) {
  try {
    const message = await buildCommunityMessage(period)
    await sendToGroup(message.text)
    console.log(`[community awareness] Delivered ${message.id}`)
  } catch (err) {
    console.error(`[community awareness] Could not publish ${period} message:`, err.message)
  }
}

const communityTimezone = process.env.TZ || 'Africa/Juba'
for (const [hour, period] of [[6, 'morning'], [14, 'afternoon'], [22, 'evening']]) {
  cron.schedule(`0 ${hour} * * *`, () => announceCommunityMessage(period), {
    timezone: communityTimezone,
  })
}
console.log(`[community awareness] Daily messages scheduled for 06:00, 14:00 and 22:00 (${communityTimezone}).`)

// ── Cron: 08:00 — morning greeting + quiz ────────────────────────────────────
cron.schedule('0 8 * * *', async () => {
  console.log('[cron] Morning routine starting')
  try {
    const msg = morning()
    await sendToGroup(msg)
    await sendToWAGroup(msg)

    const enabled = await cms.getSetting('quiz_enabled')
    if (enabled === 'false') return

    const question = await cms.getRandomQuizQuestion()
    if (!question) { console.warn('[cron] No quiz questions available'); return }

    const pollMsg = await sendQuizPoll(question)
    await cms.markQuestionUsed(question.id)
    await cms.createQuizResult({
      questionId:     question.id,
      channel:        'telegram',
      telegramPollId: pollMsg.poll?.id ?? null,
    })
    console.log('[cron] Quiz question delivered:', question.id)
  } catch (err) {
    console.error('[cron] Morning routine error:', err.message)
  }
}, { timezone: process.env.TZ || 'Africa/Juba' })

// ── Cron: 18:00 — evening greeting + answer reveal ───────────────────────────
cron.schedule('0 18 * * *', async () => {
  console.log('[cron] Evening routine starting')
  try {
    const msg = evening()
    await sendToGroup(msg)
    await sendToWAGroup(msg)

    const result = await cms.getTodayResults('telegram')
    if (!result) return
    await sendToGroup(formatAnswerReveal(result))
    await cms.updateQuizResult(result.id, {}, true)
    console.log('[cron] Answer revealed:', result.id)
  } catch (err) {
    console.error('[cron] Evening routine error:', err.message)
  }
}, { timezone: process.env.TZ || 'Africa/Juba' })

// ── Launch Telegram ───────────────────────────────────────────────────────────
console.log('🚀 Starting Gatwech Kueth Bot...')

bot.telegram.getMe()
  .then((me) => {
    console.log(`✅ Telegram: @${me.username} running`)
    console.log(`   Group    : ${process.env.TELEGRAM_GROUP_ID}`)
    console.log(`   Timezone : ${process.env.TZ || 'Africa/Juba'}`)
  })
  .catch((err) => console.error('❌ Telegram API error:', err.message))

let telegramRestartAttempt = 0

async function launchTelegram() {
  try {
    await bot.launch({
      allowedUpdates: ['message', 'chat_member', 'poll_answer'],
      dropPendingUpdates: false,
    })
  } catch (err) {
    telegramRestartAttempt += 1
    const delayMs = Math.min(30000, 2000 * (2 ** Math.min(telegramRestartAttempt - 1, 4)))
    console.error(`[Telegram] Polling interrupted: ${err.message}. Retrying in ${delayMs / 1000}s.`)
    setTimeout(launchTelegram, delayMs)
  }
}

launchTelegram()

// ── Launch WhatsApp ───────────────────────────────────────────────────────────
if (process.env.WA_ENABLED === 'true') {
  console.log('📱 Starting WhatsApp connection...')
  connectWhatsApp().catch(err => console.error('[WhatsApp] Startup error:', err.message))
} else {
  console.log('⚠️  WhatsApp disabled. Set WA_ENABLED=true in .env to enable.')
}

// ── Graceful shutdown ─────────────────────────────────────────────────────────
process.once('SIGINT',  () => { console.log('\nStopping...'); bot.stop('SIGINT')  })
process.once('SIGTERM', () => { console.log('\nStopping...'); bot.stop('SIGTERM') })

process.on('unhandledRejection', (reason) => console.error('[unhandledRejection]', reason))
process.on('uncaughtException',  (err)    => console.error('[uncaughtException]',  err.message))

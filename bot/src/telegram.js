'use strict'

require('dotenv').config()
const { Telegraf } = require('telegraf')
const axios = require('axios')
const cms = require('./cms')
const { findKnowledgeAnswer } = require('./knowledge')
const { welcome, introductionReply, notFound } = require('./messages')
const {
  conversationReply,
  isQuestionOrRequest,
  buildContextualReplyPrompt,
  shouldRespondToMessage,
  stripBotMention,
} = require('./conversation')
const { generalChatReply, jokeReply } = require('./general-chat')
const { generalKnowledgeReply } = require('./general-knowledge')
const { askAI } = require('./ai')
const { sendProgressiveReply } = require('./progressive-reply')
const officialNews = require('./official-news')
const { findUlangDocumentAnswer } = require('./ulang-document')
const { getWelcomeMessages } = require('./welcome')
const {
  startQuiz, getActiveQuiz, clearActiveQuiz,
  checkAnswer, formatWithAnswer, totalQuestions,
} = require('./history-quiz')

const bot = new Telegraf(process.env.TELEGRAM_BOT_TOKEN)
const GROUP_ID   = process.env.TELEGRAM_GROUP_ID
const FRONTEND_URL = process.env.FRONTEND_URL || 'https://domacommunity.org'
const processedPollAnswers = new Set()
const conversationContext = new Map()

const TYPE_PATH = {
  story: 'history', audio: 'audio', video: 'videos',
  photo: 'photos',  leader: 'leaders', news: 'news', event: 'events',
}

// ── isDomaMSOnlyQuery ─────────────────────────────────────────────────────────
// Returns true ONLY when the query contains very specific Doma manuscript
// proper nouns or explicit DGY article numbers. Everything else goes to AI.

function isDomaMSOnlyQuery(query) {
  // Only specific DGY article/subarticle number references
  if (/\b(article\s*\d+|subarticle\s*[\d.]+)\b/i.test(query)) return true

  // Only the most specific Doma ancestor names — not general Nuer/ethnic terms
  const DOMA_ONLY = /\b(bulbek jiok|gaat.?bulbek|gaat.?kena|yut chaam|jiokthiang|gach bil|chie.?kueth|chie.?lang|chie.?yoal|cie.?nyalok|nhial dar|kueth koon|dar koon|terel yoal|kumdum yoal|penjang|doma global youth bylaws|dgy bylaw)\b/i
  return DOMA_ONLY.test(query)
}

// ── Geography / map helpers ───────────────────────────────────────────────────

/**
 * Detect whether the query is asking about a location.
 * Returns the extracted place name, or null if not a geo query.
 */
function extractGeoQuery(text) {
  const GEO_PATTERN = /\b(where is|show me|locate|map of|location of|find on map|coordinates of|which county|which state)\b/i
  if (!GEO_PATTERN.test(text)) return null
  return text
    .replace(/\b(where is|show me|locate|map of|location of|find on map|coordinates of)\b/gi, '')
    .replace(/[?!.]/g, '')
    .trim() || null
}

/**
 * Fetch real geographic coordinates from Nominatim (OpenStreetMap geocoder).
 * Returns { name, lat, lon, type, mapUrl } or null on failure.
 */
async function fetchGeoData(place) {
  try {
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(place)}&format=json&limit=1&addressdetails=1`
    const r = await axios.get(url, {
      timeout: 5000,
      headers: { 'User-Agent': 'DomaCommunityBot/1.0 (https://domacommunity.org)' },
    })
    if (r.data && r.data[0]) {
      const d = r.data[0]
      return {
        name:   d.display_name,
        lat:    d.lat,
        lon:    d.lon,
        type:   d.type,
        mapUrl: `https://www.openstreetmap.org/?mlat=${d.lat}&mlon=${d.lon}#map=10/${d.lat}/${d.lon}`,
      }

    }
  } catch (err) {
    console.warn('[geo] Nominatim lookup failed:', err.message)
  }
  return null
}

async function fetchPublicWebSearch(query) {
  try {
    const r = await axios.get('https://html.duckduckgo.com/html/', {
      params: { q: query },
      timeout: 8000,
      headers: { 'User-Agent': 'GatwechKuethBot/1.0 (community knowledge assistant)' },
    })
    const html = r.data || ''
    const results = []
    const resultPattern = /<a[^>]+class=["']result__a["'][^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi
    let match
    while ((match = resultPattern.exec(html)) && results.length < 3) {
      const title = match[2].replace(/<[^>]*>/g, '').replace(/&amp;/gi, '&').replace(/\s+/g, ' ').trim()
      let url = match[1]
      try {
        const decoded = new URL(url, 'https://duckduckgo.com')
        url = decoded.searchParams.get('uddg') || url
      } catch {}
      if (title && url) results.push({ title, url })
    }
    return results
  } catch (err) {
    console.warn('[web search] Lookup failed:', err.message)
    return []
  }
}

// ── Helpers ───────────────────────────────────────────────────────────────────

async function sendToGroup(text) {
  await bot.telegram.sendMessage(GROUP_ID, text, { parse_mode: 'Markdown' })
}

// ── Commands ──────────────────────────────────────────────────────────────────

bot.command('chatid', async (ctx) => {
  await ctx.reply(`This chat ID is: ${ctx.chat.id}`)
})

/** /invite — generates and sends the group invite link */
bot.command('invite', async (ctx) => {
  try {
    const link = await bot.telegram.exportChatInviteLink(GROUP_ID)
    await ctx.reply(
      `Here is the invite link to join the *Doma Heritage & Dialogue* group:\n\n${link}\n\nShare this with anyone you would like to invite. 🤝`,
      { parse_mode: 'Markdown' }
    )
  } catch (err) {
    console.error('[invite]', err.message)
    await ctx.reply(
      `I need the "Invite Users via Link" permission to generate a link.\n\nPlease ask the group owner to go to:\nGroup → Edit → Administrators → @Gat_WechBot → enable "Invite Users via Link" → Save`
    )
  }
})

/** /quiz — start a history quiz question */
bot.command('quiz', async (ctx) => {
  try {
    const question = startQuiz(ctx.chat.id)
    await ctx.reply(question, { parse_mode: 'Markdown' })
  } catch (err) {
    console.error('[quiz]', err.message)
  }
})

bot.start(async (ctx) => {
  try { await sendProgressiveReply(ctx, introductionReply()) }
  catch (err) { console.error('[start]', err.message) }
})

// ── Quiz polls ────────────────────────────────────────────────────────────────

async function sendQuizPoll(question) {
  const a = question.attributes
  let options, correctIndex
  if (a.question_type === 'true_false') {
    options = ['True', 'False']
    correctIndex = a.correct_answer === 'True' ? 0 : 1
  } else {
    options = [a.option_a, a.option_b, a.option_c, a.option_d].filter(Boolean)
    correctIndex = ({ A: 0, B: 1, C: 2, D: 3 })[a.correct_answer] ?? 0
  }
  return bot.telegram.sendPoll(GROUP_ID, a.question_text, options, {
    type: 'quiz', correct_option_id: correctIndex,
    is_anonymous: false, explanation: a.explanation,
  })
}

// ── New member welcome ────────────────────────────────────────────────────────

bot.on('chat_member', async (ctx) => {
  try {
    const { old_chat_member: prev, new_chat_member: curr } = ctx.update.chat_member
    const wasMember = ['member','administrator','creator'].includes(prev.status) || (prev.status === 'restricted' && prev.is_member)
    const isMember  = ['member','administrator','creator'].includes(curr.status) || (curr.status === 'restricted' && curr.is_member)
    if (!curr.user.is_bot && !wasMember && isMember) {
      await ctx.telegram.sendMessage(ctx.update.chat_member.chat.id,
        welcome(curr.user.first_name || curr.user.username || 'friend'))
    }
  } catch (err) { console.error('[welcome]', err.message) }
})

// ── Poll answers ──────────────────────────────────────────────────────────────

bot.on('poll_answer', async (ctx) => {
  try {
    const { poll_id, option_ids, user } = ctx.update.poll_answer
    const key = `${poll_id}:${user?.id || 'anon'}`
    if (processedPollAnswers.has(key)) return
    processedPollAnswers.add(key)
    const row = await cms.getQuizResultByPollId(poll_id)
    if (!row) return
    const a = row.attributes
    const qType = await cms.getQuizQuestionType(a.question?.data?.id)
    const patch = { total_votes: (a.total_votes || 0) + 1 }
    if (qType === 'true_false') {
      if (option_ids.includes(0)) patch.votes_true  = (a.votes_true  || 0) + 1
      if (option_ids.includes(1)) patch.votes_false = (a.votes_false || 0) + 1
    } else {
      ;['votes_a','votes_b','votes_c','votes_d'].forEach((k, i) => {
        if (option_ids.includes(i)) patch[k] = (a[k] || 0) + 1
      })
    }
    await cms.updateQuizResult(row.id, patch)
  } catch (err) { console.error('[poll_answer]', err.message) }
})

// ── Main message handler ──────────────────────────────────────────────────────

bot.on('text', async (ctx) => {
  try {
    const text = ctx.message?.text?.trim()
    if (!text || text.startsWith('/')) return
    if (!shouldRespondToMessage(ctx, text)) return
    if (/^[ABCDabcd]$/.test(text) || /^(true|false)$/i.test(text)) return

    const query    = stripBotMention(text, ctx.me || ctx.botInfo?.username)
    const userId   = ctx.from?.id
    const userName = ctx.from?.first_name || 'friend'
    const chatId   = ctx.chat.id
    const priorTopic = conversationContext.get(chatId)
    const repliedMessage = ctx.message?.reply_to_message
    const isReplyToBot = Boolean(
      repliedMessage?.from?.id &&
      ctx.botInfo?.id &&
      repliedMessage.from.id === ctx.botInfo.id,
    )

    // ── Quiz answer check ─────────────────────────────────────────────────
    // If there's an active quiz and the message looks like an answer (A/B/C/D)
    const activeQ = getActiveQuiz(chatId)
    if (activeQ) {
      const cleaned = query.trim().toUpperCase()
      if (/^[ABCD][\s.):]*$/.test(cleaned) || /^(option |answer |my answer is )?[ABCD]$/i.test(cleaned)) {
        const result = checkAnswer(activeQ, cleaned)
        if (result) {
          clearActiveQuiz(chatId)
          await sendProgressiveReply(ctx, result.text)
          return
        }
      }
    }

    // ── Quiz request detection ────────────────────────────────────────────
    const isQuizRequest = /\b(quiz|question|trivia|test me|ask me|give me .{0,15}question|random question|history question|doma question|challenge me|quiz me)\b/i.test(query)
    if (isQuizRequest) {
      const question = startQuiz(chatId)
      await sendProgressiveReply(ctx, question)
      return
    }

    // ── Verified Ulang Payams — never let general AI invent this list ───────
    const normalizedPayamQuery = query.toLowerCase().replace(/[?.!,]/g, '').replace(/\s+/g, ' ').trim()
    const asksPayams =
      /\b(how many|list|mention|what are|which)\b/i.test(normalizedPayamQuery) ||
      /\b(payams?|payam|sub-?divisions?|administrative breakdown)\b/i.test(normalizedPayamQuery)
    const asksUlangCounty =
      /\b(ulang|county)\b/i.test(normalizedPayamQuery)
    const asksOnlyTheCount =
      /^(how many|number|numbers|number of|only the number|write the number|just the number)\b/i.test(normalizedPayamQuery)
      || (/^.{0,60}\b(numbers?|number)\b.{0,60}$/i.test(normalizedPayamQuery) && priorTopic === 'ulang-payams')
    if (asksOnlyTheCount && priorTopic === 'ulang-payams') {
      await sendProgressiveReply(ctx, `Ulang County has *8* Payams.`)
      conversationContext.set(chatId, 'ulang-payams')
      return
    }
    if (asksPayams && asksUlangCounty) {
      await sendProgressiveReply(ctx,
        `Ulang County has eight Payams:\n\n` +
        `1. Doma\n2. Ying\n3. Barmach\n4. Nyangore\n5. Yomding\n6. Kuich\n7. Kurmuot 1\n8. Kurmuot 2\n\n` +
        `Ulang Town is the county headquarters, overlooking the Sobat River. Payam names and boundaries should be checked against the latest official government or humanitarian administrative records.\n\n` +
        `Official map reference: https://unosat.org/apps/geonode/south-sudan/`,
      )
      conversationContext.set(chatId, 'ulang-payams')
      return
    }

    // ── Live current news — use official sources instead of claiming no access
    const asksCurrentNews = /\b(across the news|what is new today|latest news|today('?s)? news|breaking news|current (?:news|development|updates?)|new today|news today)\b/i.test(query)
    if (asksCurrentNews) {
      const ssbc = await officialNews.formatDevelopmentNews(3)
      const nec = await officialNews.formatLatestNews(2)
      const sections = [ssbc, nec].filter(Boolean)
      await sendProgressiveReply(ctx,
        sections.length
          ? `Latest verified public updates:\n\n${sections.join('\n\n────────────────\n\n')}\n\nOfficial sources:\n• SSBC: https://www.ssbc.gov.ss/\n• Office of the President: https://www.op.gov.ss/\n• NEC: https://nec.gov.ss/en`
          : `I could not reach the official live news sites right now. Check:\n• SSBC: https://www.ssbc.gov.ss/\n• Office of the President: https://www.op.gov.ss/\n• NEC: https://nec.gov.ss/en`,
      )
      return
    }

    // ── Official NEC news and public notices ─────────────────────────────────
    const asksOfficialNews = /\b(nec|national elections commission|election commission|election news|latest (?:election )?(?:news|announcement|notice)|official (?:news|announcement|notice)|public notice)\b/i.test(query)
    if (asksOfficialNews) {
      const asksAnnouncements = /\b(announcement|announcements|public notice|notices|official notice)\b/i.test(query)
      const reply = asksAnnouncements
        ? await officialNews.formatLatestAnnouncements(3)
        : await officialNews.formatLatestNews(3)
      await sendProgressiveReply(ctx,
        reply || 'I could not reach the National Elections Commission website right now. Please check https://nec.gov.ss/en directly.',
      )
      return
    }

    const asksDevelopmentNews = /\b(ssbc|south sudan broadcast|national development|latest (?:south sudan )?development|presidency|office of the president|upper nile governor|mictps|splm secretary|james koang chuol)\b/i.test(query)
    if (asksDevelopmentNews) {
      if (/source|sources|website|channel|facebook|youtube|where can/i.test(query)) {
        const sources = officialNews.getDevelopmentSources()
        await sendProgressiveReply(ctx,
          `Official South Sudan development sources:\n\n` +
          sources.map((source) => `• ${source.name}: ${source.url}`).join('\n'),
        )
        return
      }
      const reply = await officialNews.formatDevelopmentNews(5)
      await sendProgressiveReply(ctx, reply)
      return
    }

    // ── Layer 1: Fast local conversation ─────────────────────────────────
    const conv = conversationReply(query)
    if (conv) { await sendProgressiveReply(ctx, conv); return }

    // Handle explicit joke requests locally before factual search or AI.
    const joke = jokeReply(query)
    if (joke) { await sendProgressiveReply(ctx, joke); return }

    // A reply to a bot question may be a personal statement, not a document lookup.
    if (isReplyToBot && repliedMessage.text && !isQuestionOrRequest(query)) {
      const contextualPrompt = buildContextualReplyPrompt(repliedMessage.text, query)
      const contextualReply = await askAI(contextualPrompt, userId, userName, chatId)
      if (contextualReply) {
        await sendProgressiveReply(ctx, contextualReply)
        return
      }

      const acknowledgement = /\bdoma\b/i.test(query)
        ? `That’s lovely, ${userName}. It sounds like Doma Payam is a meaningful place to call home. What do you enjoy most about it?`
        : `Thanks for sharing, ${userName}. What would you like to talk about next?`
      await sendProgressiveReply(ctx, acknowledgement)
      return
    }

    const ulangDocumentAnswer = findUlangDocumentAnswer(query)
    if (ulangDocumentAnswer) {
      await sendProgressiveReply(ctx, ulangDocumentAnswer)
      return
    }

    // ── Layer 2a: Geography / map detection ───────────────────────────────
    const geoPlace = extractGeoQuery(query)
    if (geoPlace) {
      const geoData = await fetchGeoData(geoPlace)
      let aiMessage
      if (geoData) {
        aiMessage = `User asked: "${query}"\nGeographic data from OpenStreetMap: ${JSON.stringify(geoData)}\nPlease describe this location fully and include the map link: ${geoData.mapUrl}`
      } else {
        const fallbackLink = `https://www.openstreetmap.org/search?query=${encodeURIComponent(geoPlace)}`
        aiMessage = `User asked: "${query}"\nI could not fetch exact coordinates, but here is an OpenStreetMap search link: ${fallbackLink}\nPlease describe this location as fully as you can and include the search link.`
      }
      const aiReply = await askAI(aiMessage, userId, userName, chatId)
      if (aiReply) { await sendProgressiveReply(ctx, aiReply); return }
    }

    // ── Layer 2b: AI first — handles ALL general questions with real depth ─
    const isDomaMSQuery = isDomaMSOnlyQuery(query)
    if (!isDomaMSQuery) {
      // Try AI (Gemini → Groq → OpenRouter → OpenAI)
      const aiReply = await askAI(query, userId, userName, chatId)
      if (aiReply) { await sendProgressiveReply(ctx, aiReply); return }

      // AI unavailable — use rich local knowledge base for common topics
      const gkReply = generalKnowledgeReply(query)
      if (gkReply) { await sendProgressiveReply(ctx, gkReply); return }

      // Fall back to general chat patterns
      const gen = generalChatReply(query)
      if (gen) { await sendProgressiveReply(ctx, gen); return }

      const cmsResult = await cms.searchContent(query)
      if (cmsResult && cmsResult.slug) {
        const link = `${FRONTEND_URL}/${TYPE_PATH[cmsResult.type] || cmsResult.type}/${cmsResult.slug}`
        await sendProgressiveReply(ctx,
          `Here is what I found on the Doma platform:\n\n*${cmsResult.title}*\n` +
          `${cmsResult.summary ? cmsResult.summary.substring(0, 220) + '\n\n' : ''}` +
          `🔗 ${link}\n\n— Gatwech Kueth`,
        )
        return
      }

      const webResults = await fetchPublicWebSearch(query)
      if (webResults.length) {
        await sendProgressiveReply(ctx,
          `I found these public search results:\n\n` +
          webResults.map((item, index) => `${index + 1}. *${item.title}*\n${item.url}`).join('\n\n') +
          `\n\nPlease verify each source before relying on it.`,
        )
        return
      }

      await sendProgressiveReply(ctx, notFound(query))
      return
    }

    // ── Layer 3: Doma manuscript + bylaws (ONLY for explicit Doma queries) ─
    const knowledge = findKnowledgeAnswer(query)
    if (knowledge) { await sendProgressiveReply(ctx, knowledge); return }

    // ── Layer 4: CMS platform search ─────────────────────────────────────
    const result = await cms.searchContent(query)
    if (result && result.slug) {
      const link = `${FRONTEND_URL}/${TYPE_PATH[result.type] || result.type}/${result.slug}`
      await sendProgressiveReply(ctx,
        `Here is what I found:\n\n*${result.title}*\n` +
        `${result.summary ? result.summary.substring(0, 200) + '...' : ''}\n\n` +
        `🔗 ${link}\n\n— Gatwech Kueth`)
      return
    }

    // If Doma query but no match found, still try AI
    const aiForDoma = await askAI(query, userId, userName, chatId)
    if (aiForDoma) { await sendProgressiveReply(ctx, aiForDoma); return }

    const webForDoma = await fetchPublicWebSearch(query)
    if (webForDoma.length) {
      await sendProgressiveReply(ctx,
        `I found these public search results:\n\n` +
        webForDoma.map((item, index) => `${index + 1}. *${item.title}*\n${item.url}`).join('\n\n') +
        `\n\nPlease verify each source before relying on it.`,
      )
      return
    }

    await sendProgressiveReply(ctx, notFound(query))

  } catch (err) {
    console.error('[text handler]', err.message)
    try {
      await sendProgressiveReply(
        ctx,
        'I encountered an interruption while preparing the answer. Please send the question again.',
      )
    } catch (fallbackErr) {
      console.error('[text handler fallback]', fallbackErr.message)
    }
  }
})

module.exports = { bot, sendToGroup, sendQuizPoll }

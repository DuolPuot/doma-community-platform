'use strict'

/**
 * whatsapp.js — WhatsApp integration via Baileys (free, scan QR once)
 *
 * How it works:
 *   - On first start, prints a QR code in the terminal
 *   - Scan it with your phone (WhatsApp → Linked Devices → Link a Device)
 *   - Session is saved to auth_info_baileys/ and reused on restart
 *   - Bot listens to all group messages and replies using the same
 *     pipeline as Telegram (conversation → knowledge → quiz → AI)
 */

const path    = require('path')
const fs      = require('fs')
const qrcode  = require('qrcode-terminal')
const QRCode  = require('qrcode')
const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion,
  makeInMemoryStore,
  Browsers,
} = require('@whiskeysockets/baileys')
const pino    = require('pino')

const { conversationReply, shouldRespondToMessage: _, stripBotMention: __ } = require('./conversation')
const { findKnowledgeAnswer } = require('./knowledge')
const { generalChatReply }    = require('./general-chat')
const { askAI }               = require('./ai')
const { notFound }            = require('./messages')
const { isReplyToBot: matchesBotReply } = require('./whatsapp-utils')
const { startQuiz, getActiveQuiz, clearActiveQuiz, checkAnswer } = require('./history-quiz')

const AUTH_DIR  = path.join(__dirname, '..', 'auth_info_baileys')
const WA_GROUP  = process.env.WA_GROUP_ID || null   // optional: restrict to one group JID

let waSocket = null
let isConnected = false

// ── Silent logger (suppress Baileys' verbose output) ──────────────────────────
const logger = pino({ level: 'silent' })

// ── Build reply using the same pipeline as Telegram ──────────────────────────

async function buildReply(text, chatId) {
  const q = text.trim()

  // Quiz answer check
  const activeQ = getActiveQuiz(chatId)
  if (activeQ) {
    const cleaned = q.trim().toUpperCase().replace(/[^ABCD]/g, '')
    if (/^[ABCD]$/.test(cleaned)) {
      const result = checkAnswer(activeQ, cleaned)
      if (result) { clearActiveQuiz(chatId); return stripMarkdown(result.text) }
    }
  }

  // Quiz request
  if (/\b(quiz|question|trivia|test me|ask me|give me .{0,15}question|random question|challenge me|quiz me)\b/i.test(q)) {
    return stripMarkdown(startQuiz(chatId))
  }

  // Conversation layer
  const conv = conversationReply(q)
  if (conv) return stripMarkdown(conv)

  // Knowledge base (gated by intent)
  if (wantsKnowledge(q)) {
    const know = findKnowledgeAnswer(q)
    if (know) return stripMarkdown(know)
  }

  // General chat
  const gen = generalChatReply(q)
  if (gen) return stripMarkdown(gen)

  // AI (Gemini → OpenAI)
  const ai = await askAI(q, chatId, 'WhatsApp User')
  if (ai) return stripMarkdown(ai)

  return stripMarkdown(notFound(q))
}

// ── Knowledge intent gate (same as telegram.js) ───────────────────────────────

const HISTORY_KW = /\b(history|ancestor|lineage|genealogy|migration|koon|kiir|jiok|bulbek|lang|yoal|gaiker|geah|terel|gach bil|yut chaam|jiokthiang|sobat|chie.?kueth|manuscript)\b/i
const BYLAW_KW   = /\b(bylaw|constitution|article\s*\d|subarticle|doma global youth|dgy|executive board|chairperson|chairman|election|candidate|voting|member rights|leadership term|committee|financial)\b/i

function wantsKnowledge(q) {
  const hasQ = /\b(what|who|when|where|how|why|tell|explain|describe|about)\b/i.test(q)
  return hasQ && (HISTORY_KW.test(q) || BYLAW_KW.test(q))
}

// ── Strip Telegram markdown to plain WhatsApp text ────────────────────────────
// WhatsApp uses _italic_, *bold*, ~strikethrough~ — different from Telegram

function stripMarkdown(text) {
  return text
    .replace(/\*([^*]+)\*/g, '*$1*')   // keep bold (WhatsApp supports *bold*)
    .replace(/_([^_]+)_/g, '_$1_')     // keep italic
    .replace(/`([^`]+)`/g, '$1')       // remove code ticks
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')  // links → just text
}

// ── Main connect function ─────────────────────────────────────────────────────

async function connectWhatsApp() {
  if (!fs.existsSync(AUTH_DIR)) fs.mkdirSync(AUTH_DIR, { recursive: true })

  const { state, saveCreds } = await useMultiFileAuthState(AUTH_DIR)
  const { version } = await fetchLatestBaileysVersion()

  const sock = makeWASocket({
    version,
    logger,
    auth:     state,
    browser:  Browsers.macOS('Gatwech Kueth Bot'),
    printQRInTerminal: true,
  })

  waSocket = sock

  // Save credentials on update
  sock.ev.on('creds.update', saveCreds)

  // Connection events
  sock.ev.on('connection.update', ({ connection, lastDisconnect, qr }) => {
    if (qr) {
      // Save QR as image file — much easier to scan
      const qrImagePath = path.join(__dirname, '..', 'whatsapp-qr.png')
      QRCode.toFile(qrImagePath, qr, { width: 180, margin: 1, scale: 4 })
        .then(() => {
          console.log('\n' + '='.repeat(60))
          console.log('📱 WHATSAPP QR CODE SAVED — open this file and scan it:')
          console.log(`\n   ${qrImagePath}\n`)
          console.log('Steps:')
          console.log('  1. Double-click the file above to open it')
          console.log('  2. Phone: WhatsApp → Settings → Linked Devices → Link a Device')
          console.log('  3. Point camera at the QR image on your screen')
          console.log('\n⏱  Expires in ~60 seconds — a new one saves automatically')
          console.log('='.repeat(60) + '\n')
        })
        .catch(err => console.error('[WhatsApp] QR save error:', err.message))
    }
    if (connection === 'open') {
      isConnected = true
      console.log('✅ WhatsApp connected — Gatwech Kueth Bot is live on WhatsApp')
    }
    if (connection === 'close') {
      isConnected = false
      const code = lastDisconnect?.error?.output?.statusCode
      const loggedOut = code === DisconnectReason.loggedOut || code === 440 || code === 401

      if (loggedOut) {
        console.warn('⚠️  WhatsApp session expired or removed from phone.')
        console.warn('    Clearing saved session and generating a fresh QR...')
        // Delete saved auth so next connect shows a fresh QR
        try {
          const files = require('fs').readdirSync(AUTH_DIR)
          files.forEach(f => require('fs').unlinkSync(path.join(AUTH_DIR, f)))
        } catch (e) { /* ignore */ }
        setTimeout(connectWhatsApp, 3000)
      } else {
        console.log(`WhatsApp disconnected (code: ${code}). Reconnecting in 5s...`)
        setTimeout(connectWhatsApp, 5000)
      }
    }
  })

  // Message handler
  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return

    for (const msg of messages) {
      try {
        // Skip own messages, status updates, non-text
        if (msg.key.fromMe) continue
        if (msg.key.remoteJid === 'status@broadcast') continue

        const isGroup = msg.key.remoteJid.endsWith('@g.us')
        const chatId  = msg.key.remoteJid

        // If WA_GROUP_ID is set, only respond in that group
        if (WA_GROUP && isGroup && chatId !== WA_GROUP) continue

        // Extract text
        const text = msg.message?.conversation ||
                     msg.message?.extendedTextMessage?.text ||
                     msg.message?.imageMessage?.caption ||
                     ''

        if (!text || !text.trim()) continue

        // In groups, only respond when mentioned by name or replying to bot
        if (isGroup) {
          const mentionedBot = /\bGatwech(?:\s+Kueth)?\b/i.test(text) ||
                               /\bGatwech(?:kueth)?(?:community)?_?bot\b/i.test(text)
          const replyParticipant = msg.message?.extendedTextMessage?.contextInfo?.participant
          const isReplyToBot = matchesBotReply(replyParticipant, sock.user)
          if (!mentionedBot && !isReplyToBot) continue
        }

        console.log(`[WhatsApp] ${isGroup ? 'Group' : 'Private'} message: "${text.substring(0, 60)}"`)

        // Build reply
        const reply = await buildReply(text, chatId)
        if (!reply) continue

        await sock.sendMessage(chatId, { text: reply }, { quoted: msg })
        console.log(`[WhatsApp] Replied: "${reply.substring(0, 60)}"`)

      } catch (err) {
        console.error('[WhatsApp] Message error:', err.message)
      }
    }
  })

  return sock
}

// ── Send a message to WA group ────────────────────────────────────────────────

async function sendToWAGroup(text) {
  if (!waSocket || !isConnected || !WA_GROUP) return
  try {
    await waSocket.sendMessage(WA_GROUP, { text: stripMarkdown(text) })
  } catch (err) {
    console.error('[WhatsApp] sendToGroup error:', err.message)
  }
}

module.exports = { connectWhatsApp, sendToWAGroup, isConnected: () => isConnected }

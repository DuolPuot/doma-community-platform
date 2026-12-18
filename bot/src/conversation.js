'use strict'

/**
 * conversation.js — MECHANICS ONLY
 *
 * Handles bot-level interactions that don't need AI:
 *   greetings, farewells, identity, maths, time, feelings, thanks.
 *
 * Everything factual (history, geography, culture, science, general knowledge)
 * goes straight to Gemini. This layer NEVER answers factual questions.
 */

const { isGreeting, greetingReply, introductionReply } = require('./messages')
const regionNames = new Intl.DisplayNames(['en'], { type: 'region' })

function clean(t) {
  return t.toLowerCase().replace(/[^\w\s]/g, ' ').replace(/\s+/g, ' ').trim()
}
function removeEmoji(t) {
  return t.replace(/[\u{1F000}-\u{1FAFF}]/gu, '')
           .replace(/[\u{2600}-\u{27BF}]/gu, '')
           .replace(/[\uFE0E\uFE0F\u200D\u20E3]/g, '')
           .trim()
}
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)] }
function is(t, ...pats) { return pats.some(p => p instanceof RegExp ? p.test(t) : t.includes(p)) }

// Country flag emoji detection
function getCountryFlags(text) {
  const chars = Array.from(text); const flags = []
  for (let i = 0; i < chars.length - 1; i++) {
    const a = chars[i].codePointAt(0), b = chars[i + 1].codePointAt(0)
    if (a < 0x1F1E6 || a > 0x1F1FF || b < 0x1F1E6 || b > 0x1F1FF) continue
    const code = String.fromCharCode(a - 0x1F1E6 + 65, b - 0x1F1E6 + 65)
    const name = regionNames.of(code)
    if (name && name !== code && name !== 'Unknown Region') { flags.push({ emoji: chars[i] + chars[i + 1], name }); i++ }
  }
  return flags
}

function conversationReply(text) {
  if (!text || !text.trim()) return null
  const t  = text.trim()
  const c  = clean(t)
  const ne = clean(removeEmoji(t))

  // ── Common symbols ─────────────────────────────────────────────────────────
  if (t.includes('♻')) {
    return '♻️ is the recycling symbol. It represents reusing materials and reducing waste.'
  }
  if (t.includes('π') || is(c, /\bpi\b/, /\bmathematical constant\b/)) {
    return 'π (pi) is a mathematical constant equal to a circle’s circumference divided by its diameter, approximately 3.14159.'
  }
  if (t.includes('🏳️‍🌈') || is(c, /\brainbow pride flag\b/, /\blgbtq\b/)) {
    return '🏳️‍🌈 is the rainbow pride flag, representing LGBTQ+ communities and inclusion.'
  }

  // ── Country flags ─────────────────────────────────────────────────────────
  const flags = getCountryFlags(t)
  if (flags.length && (
    !ne ||
    is(c, /\b(flag|country|nation|what|which|identify|mean|stand for)\b/)
  )) {
    return flags.map(({ emoji, name }) => `${emoji} is the flag of ${name}.`).join('\n')
  }

  // ── Maths ─────────────────────────────────────────────────────────────────
  const mathRaw = t.replace(/[^\d+\-*/x×÷.\s]/g, '').trim()
  const math = mathRaw.match(/^(\d+(?:\.\d+)?)\s*([+\-*/x×÷])\s*(\d+(?:\.\d+)?)$/)
  if (math) {
    const [, rawA, op, rawB] = math
    const a = parseFloat(rawA), b = parseFloat(rawB)
    const r = op==='+' ? a+b : op==='-' ? a-b : op==='*'||op==='x'||op==='×' ? a*b : op==='/'||op==='÷' ? (b!==0 ? +(a/b).toFixed(6) : '∞') : null
    if (r !== null) return `${rawA} ${op} ${rawB} = *${r}*`
  }

  // ── Emoji-only ────────────────────────────────────────────────────────────
  if (!ne) {
    const s = t.replace(/[\uFE0E\uFE0F]/g, '')
    if (/[👋🙋🖐]/u.test(s)) return greetingReply()
    if (/[🙏🤝]/u.test(s)) return 'Thank you! Great to connect. 🤝'
    if (/[👍👌✅💯]/u.test(s)) return 'Got it! What else can I help with?'
    if (/[😂🤣😆]/u.test(s)) return 'Glad that made you smile! 😄'
    if (/[❤🧡💛💚💙💜🥰]/u.test(s)) return '❤️ Thank you! The kindness means a lot. What would you like to explore?'
    if (/[😢😭😔]/u.test(s)) return "I'm sorry you're feeling down. I'm here to listen if you want to talk. 💙"
    if (/[🎉🥳👏]/u.test(s)) return "Sounds like a celebration! 🎉 What are we celebrating?"
    if (/[🤔❓💭]/u.test(s)) return "What would you like to know? What's on your mind?"
    return null // let Gemini handle unknown emoji
  }

  // ── Doma flag ─────────────────────────────────────────────────────────────
  if (is(c, /\b(doma flag|flag of doma|doma community flag)\b/)) {
    return `The Doma community flag colours:\n\n` +
      `• *Black* — the people's Black identity and the four payam areas: Lual Payam, Duke Payam, Riang Payam, and Doma Center Payam\n` +
      `• *Yellow* — the golden family, Chie-Lang\n` +
      `• *Green* — the resource-rich land\n` +
      `• *Red* — the community chooses peace but remains firm and resolute\n` +
      `• honey badger represents bravery\n` +
      `• four white stars; their meaning has not yet been provided\n\n— Gatwech Kueth`
  }

  // ── Bot identity ──────────────────────────────────────────────────────────
  if (is(c,
    /\bwho are you\b/, /\bwhat is your name\b/, /\bwhat'?s your name\b/,
    /\bintroduce yourself\b/, /\btell me (more )?about yourself\b/,
    /\bwho is gatwech\b/, /\bwhat is gatwech\b/,
    /\bwho (made|built|created|programmed) you\b/,
    /\bwhat (is|are) (his|your) role\b/,
    /\bwhat (does|do) he do\b/,
  )) {
    return introductionReply()
  }

  // ── Are you a bot/AI/human? ───────────────────────────────────────────────
  if (is(c,
    /\bare you (a bot|an ai|a robot|real|human|a person|alive|conscious)\b/,
    /\b(bot or human|human or bot|are you real|are you chatgpt|are you gpt)\b/,
  )) {
    return `I'm *Gatwech Kueth* — a community bot powered by Gemini AI. I'm not exactly ChatGPT, but I think freely across any topic. 😊 What would you like to explore?`
  }

  // ── Personal — wife/marriage/location ────────────────────────────────────
  if (is(c,
    /\b(are you|have you|did you) (married|marriage|got married)\b/,
    /\byou (have|got) a (wife|husband|girlfriend|boyfriend)\b/,
    /\byour (wife|husband|girlfriend|boyfriend|partner|spouse)\b/,
  )) {
    return pick([
      "Ha! I'm a bot — no wife, no marriage! 😄 My whole existence is this chat. What can I help with?",
      "A bot getting married? Now that would be a story! 😄 What's on your mind?",
    ])
  }
  if (is(c, /\bwhere (do you |are you )?(live|reside|stay|located|from|based)\b/, /\byour (home|location|address)\b/)) {
    return "I live in the cloud — everywhere and nowhere! 😄 I exist as software running on a server. What about you?"
  }
  if (is(c,
    /\b(?:have|did|do) you\b.{0,30}\b(?:visit(?:ed)?|go|went|walk(?:ed)?|travel(?:ed|led)?|swim|swam|fish(?:ed)?)\b.{0,50}\b(?:river|riverbank|bank|market|village|town|camp|today|yesterday|there)\b/,
    /\bhave you ever been\b.{0,30}\b(?:river|riverbank|bank|market|village|town|camp)\b/,
  )) {
    return "😄 Not today—I don’t have feet to stroll down to the riverbank. But I can keep you company from here. Did you get a chance to go?"
  }

  // ── Greetings ─────────────────────────────────────────────────────────────
  if (isGreeting(c) || is(c, /\b(dear gatwech|dear bot|maal|hi gatwech|hello gatwech)\b/)) {
    return greetingReply()
  }
  if (is(c, /\bgood (morning|afternoon|evening|night|day)\b/)) {
    if (is(c, /morning/)) return pick(["Good morning! ☀️ What's on your mind?", "Good morning! 🌅 Ready to chat."])
    if (is(c, /afternoon/)) return pick(["Good afternoon! 😊 What can I help with?", "Good afternoon! What would you like to talk about?"])
    if (is(c, /evening/)) return pick(["Good evening! 🌙 What would you like to explore?", "Good evening! What can I help you with?"])
    return pick(["Good night! 🌟 Rest well.", "Goodnight! Take care."])
  }

  // ── How are you ───────────────────────────────────────────────────────────
  if (is(c, /\bhow are you\b/, /\bhow'?s it going\b/, /\bwhat'?s up\b/, /\byou doing\b/)) {
    return pick([
      "I'm doing great, thank you for asking! Ready to help. What's on your mind?",
      "All good on my end, thank you for asking! What would you like to talk about?",
      "I'm well, thank you for asking! What can I do for you?",
    ])
  }

  // ── Feelings ─────────────────────────────────────────────────────────────
  if (is(c,
    /\bi'?m (sad|upset|unhappy|depressed|stressed|lonely|tired|struggling)\b/,
    /\bi am (sad|upset|unhappy|depressed|stressed|lonely|tired)\b/,
    /\bfeeling (bad|down|low|terrible|awful)\b/,
  )) {
    return pick([
      "I'm sorry to hear that. 💙 I'm here to listen if you want to talk. What's going on?",
      "That sounds tough. I hope things improve soon. 🙏 I'm here to listen.",
    ])
  }

  // ── Simple affirmations ───────────────────────────────────────────────────
  if (is(c, /\b(can|could|let s) (we |you )?(chat|talk)\b/, /\bchat with me\b/, /\btalk with me\b/)) {
    return "Of course — What’s on your mind?"
  }
  if (/^(yes|yeah|yep|yup|sure|ok|okay|alright|right|correct|fine|great|good|nice|cool|understood|noted|agreed)$/.test(c)) {
    return pick(["Got it! What would you like to know?", "Understood! Ask me anything.", "Great! What's next?"])
  }
  if (/^(no|nope|nah|not really|never mind|nevermind)$/.test(c)) {
    return pick(["No problem! I'm here whenever you're ready.", "That's fine! Ask me anything anytime."])
  }

  // ── Thanks ────────────────────────────────────────────────────────────────
  if (is(c, /\b(thanks|thank you|thank u|thx|ty|appreciate it|appreciated)\b/)) {
    return pick(["You’re welcome! 🤝 Ask me anything else.", "You’re welcome — happy to help!", "You’re welcome — anytime!"])
  }

  // ── Sorry ─────────────────────────────────────────────────────────────────
  if (is(c, /\b(sorry|my bad|apologi[sz]|pardon|excuse me)\b/)) {
    return pick(["No worries at all! 😊 What can I help with?", "That's perfectly fine! What's on your mind?"])
  }

  // ── Farewell ─────────────────────────────────────────────────────────────
  if (is(c, /\b(bye|goodbye|see you|later|good night|goodnight|cya|take care|farewell)\b/)) {
    return pick(["Goodbye! 👋 Come back anytime.", "Take care! 🤝", "See you later! 🌟"])
  }

  // ── Time / date ───────────────────────────────────────────────────────────
  if (is(c, /\bwhat (time|day|date) is it\b/, /\btoday'?s (date|day)\b/, /\bcurrent (time|date)\b/)) {
    const tz = process.env.TZ || 'Africa/Juba'
    const d = new Date().toLocaleDateString('en-GB', { weekday:'long', year:'numeric', month:'long', day:'numeric', timeZone:tz })
    const ti = new Date().toLocaleTimeString('en-GB', { hour:'2-digit', minute:'2-digit', timeZone:tz })
    return `Right now it's *${ti}* on *${d}* (South Sudan / Juba time).`
  }

  // ── "Are you there" / test ────────────────────────────────────────────────
  if (is(c, /\bare you there\b/, /\banyone there\b/, /\bis (this|it) working\b/, /^test$/, /^testing$/)) {
    return "I'm here! 👋 Ready and listening."
  }

  // ── Quiet / sleeping / delayed response complaints ────────────────────────
  if (is(c,
    /\bwhy (?:have|were|are) you (?:(?:been )?(?:so )?)?(quiet|silent|not responding|offline)\b/,
    /\bwhat happened\b.{0,40}\b(?:not responding|not replying|silent|offline)\b/,
    /\byou (?:have |had )?(?:been )?(quiet|silent|sleeping)\b/,
    /\bhave you been sleeping\b/,
    /\bnot (?:been )?responding\b/,
    /\bdid not respond\b/,
    /\bdidn'?t respond\b/,
  )) {
    return "I’m here now and listening. I apologize for the delay — this question reached me late or the service was briefly unavailable. Please send it again, and I’ll respond promptly."
  }

  // ── Playful comments about the bot ────────────────────────────────────────
  if (is(c,
    /\b(?:you|gatwech)\b.*\bfrom (?:from )?(?:the )?fishing camp\b/,
    /\b(?:you|gatwech)\b.*\b(?:went|been|go) to (?:the )?fishing camp\b/,
    /\b(?:you|gatwech)\b.*\b(?:eat|ate) (?:too much )?fish\b/,
    /\byou act like\b.*\bfish\b/,
  )) {
    return "😄 You caught me—I don’t actually visit fishing camps or eat fish; I’m software. But I can tell you about Doma’s fishing traditions if you’d like!"
  }

  // ── Invite/join link ──────────────────────────────────────────────────────
  if (is(c, /\b(invite|group|send).{0,15}link\b/, /\badd me.{0,10}group\b/, /\bhow.{0,10}join.{0,15}group\b/)) {
    return `To join the *Doma Heritage & Dialogue* group, ask a current member to share the invite link, or tap the group name → *Add Members* → *Invite Link*. 🤝`
  }

  // ── Compliments on the bot ────────────────────────────────────────────────
  if (is(c, /\byou('?re| are) (great|awesome|amazing|wonderful|helpful|good|smart|brilliant|the best)\b/, /\bwell done\b/, /\bgreat (bot|job|answer)\b/)) {
    return pick(["Thank you so much! 😊 What else can I help with?", "Appreciated! I try my best. Any other questions?"])
  }

  // Everything else — let Gemini handle it freely
  return null
}

function isQuestionOrRequest(text) {
  const cleanText = (text || '').trim()
  return /[?？]\s*$/.test(cleanText) ||
    /^(?:who|what|when|where|wher|wat|wht|why|how|hwo|which|whose|whom|can|could|would|should|do|does|did|is|are|was|were|has|have|had|tell|explain|describe|define|list|show|give|help|please|translate|summari[sz]e)\b/i.test(cleanText)
}

function buildContextualReplyPrompt(previousMessage, currentMessage) {
  return `The user is replying to your previous message:\n"${previousMessage}"\n\nTheir latest message is:\n"${currentMessage}"\n\nRespond to their latest message in this context. If it answers a question you asked, acknowledge what they shared and continue naturally. Do not treat a personal statement as a fresh keyword search.`
}

function shouldRespondToMessage(ctx, text) {
  const t = ctx.chat?.type
  if (t === 'private') return true
  if (t !== 'group' && t !== 'supergroup') return false
  if (ctx.message?.reply_to_message?.from?.id &&
      ctx.botInfo?.id &&
      ctx.message.reply_to_message.from.id === ctx.botInfo.id) return true
  const username = ctx.botInfo?.username
  if (username && new RegExp(`@${username.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(text || '')) return true
  if (/\bGatwech(?:\s+Kueth)?\b/i.test(text || '')) return true
  if (ctx.me && new RegExp(`@${ctx.me.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(text || '')) return true
  if (/^(?:hi|hey|hello|maal|greetings?|hi there|hello (?:guys|everyone|group)|are you (?:there|sleeping|awake)|(?:anyone|you) (?:there|online)|is (?:this|it) working|testing?|test)\b[\s!?.]*$/i.test(text || '')) return true
  if (/\b(quiet|silent|mute|muted|not responding|did not respond|didn'?t respond|haven'?t responded|why (?:are|were|have) you|sleeping|awake)\b/i.test(text || '')) return true
  return isQuestionOrRequest(text)
}

function stripBotMention(text, username) {
  if (!username) return text.trim()
  const esc = username.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return text
    .replace(new RegExp(`@${esc}\\b`, 'ig'), '')
    .replace(/\bGatwech(?:\s+Kueth)?\b/i, '')
    .replace(/\s+/g, ' ').trim()
}

module.exports = {
  conversationReply,
  isQuestionOrRequest,
  buildContextualReplyPrompt,
  shouldRespondToMessage,
  stripBotMention,
}

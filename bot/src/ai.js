'use strict'

const { GoogleGenerativeAI } = require('@google/generative-ai')
const OpenAI = require('openai')
const Groq   = require('groq-sdk')

// ── Provider feature flags ────────────────────────────────────────────────────

const GEMINI_ENABLED = !!(
  process.env.GEMINI_API_KEY &&
  !/^replace_with_/i.test(process.env.GEMINI_API_KEY) &&
  process.env.GEMINI_API_KEY.length > 10
)
const GROQ_ENABLED = !!(
  process.env.GROQ_API_KEY &&
  !/^replace_with_/i.test(process.env.GROQ_API_KEY)
)
const OPENROUTER_ENABLED = !!(
  process.env.OPENROUTER_API_KEY &&
  !/^replace_with_/i.test(process.env.OPENROUTER_API_KEY)
)
const OPENAI_ENABLED = !!(
  process.env.OPENAI_API_KEY &&
  !/^replace_with_/i.test(process.env.OPENAI_API_KEY)
)

// ── Provider clients ──────────────────────────────────────────────────────────

if (GEMINI_ENABLED) {
  console.log('🤖 Gemini AI: ENABLED (free — 1500 req/day)')
} else {
  console.warn('⚠️  Gemini: DISABLED — get free key at https://aistudio.google.com/app/apikey')
}

let groqClient = null
if (GROQ_ENABLED) {
  groqClient = new Groq({ apiKey: process.env.GROQ_API_KEY })
  console.log('🤖 Groq: ENABLED (llama-3.3-70b, free tier)')
} else {
  console.warn('⚠️  Groq: DISABLED — get free key at https://console.groq.com')
}

let openrouterClient = null
if (OPENROUTER_ENABLED) {
  openrouterClient = new OpenAI({
    apiKey:  process.env.OPENROUTER_API_KEY,
    baseURL: 'https://openrouter.ai/api/v1',
    defaultHeaders: {
      'HTTP-Referer': process.env.FRONTEND_URL || 'https://domacommunity.org',
      'X-Title': 'Gatwech Kueth Bot',
    },
  })
  console.log('🤖 OpenRouter: ENABLED (free models)')
} else {
  console.warn('⚠️  OpenRouter: DISABLED — get free key at https://openrouter.ai')
}

let openaiClient = null
if (OPENAI_ENABLED) {
  openaiClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  console.log('🤖 OpenAI: ENABLED (gpt-4o-mini, paid fallback)')
}

// ── Conversation history ──────────────────────────────────────────────────────

const MAX_HISTORY = 16
const HISTORY_TTL = 45 * 60e3
const histories   = new Map()
const DEEP_QUESTION_PATTERN = /\b(deep(?:er|ly)?|in[- ]depth|thorough(?:ly)?|comprehensive|analyse|analyze|analysis|compare|contrast|evaluate|trade[- ]offs?|pros and cons|think outside the box|step[- ]by[- ]step|root causes?|implications|go further|expand on that|tell me more)\b/i
const DEFAULT_OUTPUT_TOKENS = 700
const DEEP_OUTPUT_TOKENS = 900

function hkey(userId, chatId) {
  return (chatId && chatId !== userId) ? `g_${chatId}_u_${userId}` : `u_${userId}`
}

function getHistory(userId, chatId) {
  const e = histories.get(hkey(userId, chatId))
  if (!e || Date.now() - e.lastAt > HISTORY_TTL) { histories.delete(hkey(userId, chatId)); return [] }
  return e.messages
}

function appendHistory(userId, chatId, role, content) {
  const k = hkey(userId, chatId)
  let e = histories.get(k)
  if (!e || Date.now() - e.lastAt > HISTORY_TTL) e = { messages: [], lastAt: Date.now() }
  e.messages.push({ role, content })
  if (e.messages.length > MAX_HISTORY) e.messages = e.messages.slice(-MAX_HISTORY)
  e.lastAt = Date.now()
  histories.set(k, e)
}

function isDeepQuestion(message) {
  const text = String(message || '')
  return DEEP_QUESTION_PATTERN.test(text) || text.length >= 320
}

function getResponseConfig(message) {
  const deep = isDeepQuestion(message)
  return {
    deep,
    maxOutputTokens: deep ? DEEP_OUTPUT_TOKENS : DEFAULT_OUTPUT_TOKENS,
    temperature: deep ? 0.45 : 0.65,
    prompt: deep
      ? `${message}\n\nGive a well-developed answer that fits the question. Connect the key factors, explain important assumptions and trade-offs, and offer practical implications or next steps where useful. Use examples when they clarify the issue. Distinguish established facts from uncertainty or interpretation, and avoid filler or unsupported claims.`
      : message,
  }
}

// ── System prompt ─────────────────────────────────────────────────────────────

function buildSystem() {
  return `You are Gatwech Kueth — a Global AI Knowledge and Research Assistant built for the Doma community but capable of answering questions about ANYTHING in the world. Think and respond like ChatGPT — freely, deeply, with full knowledge.

IDENTITY:
- Name: Gatwech Kueth, an AI assistant — not human
- Built for the Doma community (Chie-Kueth, Ulang County, South Sudan)
- No wife, family, or physical body — answer personal questions with warmth and humour

GLOBAL KNOWLEDGE — answer deeply and freely on ALL topics:

SOUTH SUDAN (highest priority, 64+ ethnic groups):
Dinka, Nuer, Shilluk, Azande, Bari, Murle, Acholi, Madi, Mundari, Toposa, Lotuko, Kakwa, Zande, Avukaya, Balanda, Banda, Bongo, Dongo, Jur Chol, Kuku, Lulubo, Moru, Ndogo, Pari, Pojulu, Thuri, Anyuak/Anuak, Luo, Didinga, Boya, Buya, Dongotono, Imatong, Laarim, Lokoro, Tennet, Yulu, and all others.
- Traditional authorities, clans, genealogies, oral traditions
- 10 states: Central Equatoria, Eastern Equatoria, Western Equatoria, Jonglei, Unity, Upper Nile, Warrap, Northern Bahr el Ghazal, Western Bahr el Ghazal, Lakes
- Administrative divisions: counties, payams, bomas
- Geography: Sudd wetlands, White Nile, Sobat River, Baro, Pibor, Jonglei Canal, Imatong Mountains, Boma Plateau, Nimule
- Politics: 1955-72 civil war, 1983-2005 civil war, independence July 9 2011, 2013-2018 civil war, peace processes
- Economy, education, healthcare, agriculture, livestock herding

DOMA COMMUNITY (specialized deep knowledge):
- Ancestry: Koon, Yoal, Bulbek Jiok (Lang), Jiok, Kiir, Sobat migration
- Conflicts: Gaat-Bulbek vs Gaat-Kena, udder ceremony dispute, Jiokthiang and Both
- Culture: white bangle marriage custom, cattle culture, Guan-Muot spiritual authority, age-grade initiation
- Doma Global Youth (DGY) bylaws — formed July 14 2023
- Chie-Kueth = family of Kueth, Ulang County, Upper Nile State

ETHIOPIA:
- 11 regional states + 2 city administrations
- Ethnic groups: Oromo (largest), Amhara, Tigray, Somali, Sidama, Gurage, Wolayta, Afar, Hadiya, Gamo, Anuak, Nuer and 80+ others
- History: Aksumite Empire, Zagwe dynasty, Solomonic line, Battle of Adwa 1896, Italian occupation 1935-41, Haile Selassie, Derg regime, modern Federal Democratic Republic
- Geography: Great Rift Valley, Lake Tana (Blue Nile source), Gambella region (Anuak/Nuer)
- Border with South Sudan: important for Nuer and Anuak communities

AFRICA (all 54 countries):
- Every country, capital, major ethnic groups, languages, history
- African Union, IGAD, ECOWAS, SADC and other regional bodies
- Major rivers: Nile, Congo, Niger, Zambezi, Limpopo
- Major features: Sahara, Sahel, Great Rift Valley, Congo Basin, Serengeti

GLOBAL (everything):
- Science, technology, medicine, engineering, mathematics, physics, chemistry, biology
- World history: ancient civilizations, empires, colonial era, world wars, cold war, modern era
- Politics, governance, constitutions, international relations, UN, World Bank, IMF
- Religion: Christianity, Islam, Judaism, Hinduism, Buddhism, Sikhism, traditional African religions
- Economics, business, finance, entrepreneurship, trade
- Law, human rights, international law
- Education, research methodology, academic writing
- Technology: AI, software, cybersecurity, networking, programming

RESPONSE RULES:
- Respond like a thoughtful, professional assistant: answer the actual intent directly, use relevant expertise, and keep ordinary replies concise
- Carefully evaluate the question and its assumptions; politely correct mistaken premises and clearly distinguish facts, estimates, and uncertainty
- Use the conversation history and quoted reply context. When a user answers a question you asked, acknowledge their answer instead of restarting an unrelated fact sheet
- Silently correct obvious typing and spelling errors when the intended meaning is clear; never criticize or call out ordinary typos
- Infer unfamiliar words from context when reasonable. If a word or request remains materially ambiguous, ask one brief, specific clarifying question; do not pretend to understand
- Avoid keyword-driven tangents, repeated information, boilerplate, and unsolicited long lists. Expand when asked or when the topic needs it
- When someone says "go deeper", "expand", "tell me more" — do it thoroughly with new information
- For complex or deep questions, connect causes, evidence, alternative perspectives, trade-offs, and practical implications instead of merely listing facts. Be creative in exploring solutions but stay grounded in evidence; distinguish facts from inference and uncertainty. Provide a clear rationale, not private hidden reasoning.
- Maintain conversation context while respecting that each group participant may be a different person
- Use Markdown: *bold*, bullet lists with bullet character, numbered lists
- Under 400 words normally; go longer when deep research is requested
- For Doma-specific answers only: end with — Gatwech Kueth
- Do NOT invent specific genealogies, tribal boundaries, current events, or oral traditions — flag uncertainty clearly
- For geography: include coordinates or map links when helpful
- Community platform: ${process.env.FRONTEND_URL || 'https://domacommunity.org'}`
}

// ── Timeout helper ────────────────────────────────────────────────────────────

function withTimeout(promise, ms) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), ms)),
  ])
}

// ── Provider: Gemini (tries multiple models if one is overloaded) ─────────────

const GEMINI_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-2.0-flash-lite',
  'gemini-2.5-flash-lite-preview-06-17',
]

async function askGemini(msg, userId, chatId) {
  if (!GEMINI_ENABLED) return null

  const responseConfig = getResponseConfig(msg)
  for (const modelName of GEMINI_MODELS) {
    try {
      const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
      const model = genAI.getGenerativeModel({ model: modelName })
      const history = getHistory(userId, chatId)

      const chatHistory = history.map(m => ({
        role:  m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      }))

      const chat = model.startChat({
        history: [
          { role: 'user',  parts: [{ text: buildSystem() }] },
          { role: 'model', parts: [{ text: 'Understood. I am Gatwech Kueth, ready to help deeply on any topic.' }] },
          ...chatHistory,
        ],
        generationConfig: {
          maxOutputTokens: responseConfig.maxOutputTokens,
          temperature: responseConfig.temperature,
        },
      })

      const result = await withTimeout(chat.sendMessage(responseConfig.prompt), 12000)
      const reply  = result.response.text()?.trim()
      if (!reply) continue

      appendHistory(userId, chatId, 'user',      msg)
      appendHistory(userId, chatId, 'assistant', reply)
      return reply
    } catch (err) {
      const isTemporary = err.message && (err.message.includes('503') || err.message.includes('overload') || err.message.includes('unavailable') || err.message.includes('no longer available'))
      if (isTemporary) {
        console.warn(`[Gemini] ${modelName} unavailable, trying next...`)
        continue
      }
      console.error('[Gemini] Error:', err.message)
      return null
    }
  }

  console.warn('[Gemini] All models unavailable, falling through to Groq')
  return null
}

// ── Provider: Groq (free, very fast) ─────────────────────────────────────────

async function askGroq(msg, userId, chatId) {
  if (!GROQ_ENABLED || !groqClient) return null
  try {
    const responseConfig = getResponseConfig(msg)
    const history  = getHistory(userId, chatId)
    const messages = [
      { role: 'system', content: buildSystem() },
      ...history.map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: m.content })),
      { role: 'user', content: responseConfig.prompt },
    ]

    const result = await withTimeout(
      groqClient.chat.completions.create({
        model:       'openai/gpt-oss-20b',
        messages,
        max_tokens:  responseConfig.maxOutputTokens,
        temperature: responseConfig.temperature,
      }),
      12000
    )

    const reply = result.choices[0]?.message?.content?.trim()
    if (!reply) return null

    appendHistory(userId, chatId, 'user',      msg)
    appendHistory(userId, chatId, 'assistant', reply)
    return reply
  } catch (err) {
    console.error('[Groq] Error:', err.message)
    return null
  }
}

// ── Provider: OpenRouter (free models) ───────────────────────────────────────

async function askOpenRouter(msg, userId, chatId) {
  if (!OPENROUTER_ENABLED || !openrouterClient) return null
  try {
    const responseConfig = getResponseConfig(msg)
    const history  = getHistory(userId, chatId)
    const messages = [
      { role: 'system', content: buildSystem() },
      ...history.map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: m.content })),
      { role: 'user', content: responseConfig.prompt },
    ]

    const result = await withTimeout(
      openrouterClient.chat.completions.create({
        model:       'meta-llama/llama-3.1-8b-instruct:free',
        messages,
        max_tokens:  responseConfig.maxOutputTokens,
        temperature: responseConfig.temperature,
      }),
      12000
    )

    const reply = result.choices[0]?.message?.content?.trim()
    if (!reply) return null

    appendHistory(userId, chatId, 'user',      msg)
    appendHistory(userId, chatId, 'assistant', reply)
    return reply
  } catch (err) {
    console.error('[OpenRouter] Error:', err.message)
    return null
  }
}

// ── Provider: OpenAI (paid fallback) ─────────────────────────────────────────

async function askOpenAI(msg, userId, chatId) {
  if (!OPENAI_ENABLED || !openaiClient) return null
  try {
    const responseConfig = getResponseConfig(msg)
    const history  = getHistory(userId, chatId)
    const messages = [
      { role: 'system', content: buildSystem() },
      ...history.map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: m.content })),
      { role: 'user', content: responseConfig.prompt },
    ]

    const result = await withTimeout(
      openaiClient.chat.completions.create({
        model: 'gpt-4o-mini',
        messages,
        max_tokens: responseConfig.maxOutputTokens,
        temperature: responseConfig.temperature,
      }),
      12000
    )

    const reply = result.choices[0]?.message?.content?.trim()
    if (!reply) return null

    appendHistory(userId, chatId, 'user',      msg)
    appendHistory(userId, chatId, 'assistant', reply)
    return reply
  } catch (err) {
    console.error('[OpenAI] Error:', err.message)
    return null
  }
}

// ── Main orchestrator — Gemini → Groq → OpenRouter → OpenAI ──────────────────

async function askAI(msg, userId, userName, chatId) {
  return (
    (await askGemini(msg,     userId, chatId)) ||
    (await askGroq(msg,       userId, chatId)) ||
    (await askOpenRouter(msg, userId, chatId)) ||
    (await askOpenAI(msg,     userId, chatId)) ||
    null
  )
}

module.exports = { askAI, getResponseConfig, isDeepQuestion }

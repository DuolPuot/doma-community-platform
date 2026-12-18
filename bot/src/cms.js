'use strict'

const axios = require('axios')

const CMS_ENABLED = process.env.CMS_API_TOKEN &&
  !/^replace_with_/i.test(process.env.CMS_API_TOKEN)

const client = axios.create({
  baseURL: (process.env.CMS_URL || 'http://localhost:1337') + '/api',
  headers: CMS_ENABLED ? { Authorization: `Bearer ${process.env.CMS_API_TOKEN}` } : {},
  timeout: 8000,
})

/** Guard — returns null immediately if CMS is not configured. */
function cmsDisabled() {
  if (!CMS_ENABLED) return true
  return false
}

/** Fetch a bot setting value by key. */
async function getSetting(key) {
  if (cmsDisabled()) return null
  try {
    const res = await client.get(`/bot-settings?filters[key][$eq]=${key}`)
    return res.data?.data?.[0]?.attributes?.value ?? null
  } catch { return null }
}

/** Fetch a random question that has not been used today. */
async function getRandomQuizQuestion() {
  if (cmsDisabled()) return null
  try {
    const today = new Date().toISOString().split('T')[0]
    const filters = `filters[$or][0][used_on][$null]=true&filters[$or][1][used_on][$ne]=${today}`
    const count = await client.get(`/bot-quiz-questions?${filters}&pagination[pageSize]=1`)
    const total = count.data?.meta?.pagination?.total ?? 0
    if (!total) return null
    const start = Math.floor(Math.random() * total)
    const res = await client.get(`/bot-quiz-questions?${filters}&pagination[pageSize]=1&pagination[start]=${start}`)
    return res.data?.data?.[0] ?? null
  } catch { return null }
}

/** Mark a question as used today. */
async function markQuestionUsed(id) {
  if (cmsDisabled()) return
  const today = new Date().toISOString().split('T')[0]
  await client.put(`/bot-quiz-questions/${id}`, { data: { used_on: today } })
}

/** Create a quiz result row for a delivered question. */
async function createQuizResult({ questionId, channel, telegramPollId }) {
  if (cmsDisabled()) return null
  const res = await client.post('/bot-quiz-results', {
    data: {
      question: questionId,
      delivered_date: new Date().toISOString().split('T')[0],
      channel,
      telegram_poll_id: telegramPollId || null,
    },
  })
  return res.data?.data
}

/** Get today's quiz results for a channel. */
async function getTodayResults(channel) {
  if (cmsDisabled()) return null
  try {
    const today = new Date().toISOString().split('T')[0]
    const res = await client.get(
      `/bot-quiz-results?filters[delivered_date][$eq]=${today}&filters[channel][$eq]=${channel}&filters[revealed][$eq]=false&populate[question][populate]=*`
    )
    return res.data?.data?.[0] ?? null
  } catch { return null }
}

/** Update quiz result with vote increments and mark revealed. */
async function updateQuizResult(id, votePatch, markRevealed = false) {
  if (cmsDisabled()) return
  await client.put(`/bot-quiz-results/${id}`, {
    data: { ...votePatch, ...(markRevealed ? { revealed: true } : {}) },
  })
}

/** Search platform content for a Q&A query. */
async function searchContent(query) {
  if (cmsDisabled()) return null
  try {
    const res = await client.get(`/search?q=${encodeURIComponent(query)}&pageSize=1`)
    return res.data?.data?.[0] ?? null
  } catch { return null }
}

/** Fetch a quiz result row by its Telegram poll ID. */
async function getQuizResultByPollId(pollId) {
  if (cmsDisabled()) return null
  try {
    const res = await client.get(
      `/bot-quiz-results?filters[telegram_poll_id][$eq]=${encodeURIComponent(pollId)}&populate[question][populate]=*`
    )
    return res.data?.data?.[0] ?? null
  } catch { return null }
}

/** Fetch a question's type field by question ID. */
async function getQuizQuestionType(questionId) {
  if (!questionId || cmsDisabled()) return null
  try {
    const res = await client.get(`/bot-quiz-questions/${questionId}`)
    return res.data?.data?.attributes?.question_type ?? null
  } catch { return null }
}

module.exports = { getSetting, getRandomQuizQuestion, markQuestionUsed, createQuizResult, getTodayResults, updateQuizResult, searchContent, getQuizResultByPollId, getQuizQuestionType }

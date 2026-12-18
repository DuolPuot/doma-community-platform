'use strict'

const FRONTEND_URL = process.env.FRONTEND_URL || 'https://domacommunity.org'
const TIMEZONE = process.env.TZ || 'UTC'

function greetingByShift(date = new Date()) {
  const hour = Number(new Intl.DateTimeFormat('en-GB', {
    timeZone: TIMEZONE,
    hour: '2-digit',
    hourCycle: 'h23',
  }).format(date))

  if (hour >= 5 && hour < 12) return 'Good morning'
  if (hour >= 12 && hour < 18) return 'Good afternoon'
  return 'Good evening'
}

function morning() {
  const greetings = [
    '🌅 Good morning, Chie-Kueth! May this day bring peace, connection and progress.',
    '🌄 Rise and shine, family of Kueth. Let us keep Doma’s stories and heritage alive.',
    '☀️ A new day for the people of Doma! Gatwech Kueth is here to help us explore our shared heritage.',
  ]
  return greetings[new Date().getDate() % greetings.length] +
    `\n\nI’m Gatwech Kueth, your community heritage guide. Explore Doma’s history, culture and stories in our archive:\n${FRONTEND_URL}\n\nWishing you a meaningful day!`
}

function evening() {
  const greetings = [
    '🌙 Good evening, family of Kueth. We hope your day brought connection and progress.',
    '🌆 Evening greetings, Chie-Kueth. May your night be peaceful, with our stories close to heart.',
    '✨ As the day ends, let us celebrate and preserve the heritage of Doma.',
  ]
  return greetings[new Date().getDate() % greetings.length] +
    `\n\nI’m Gatwech Kueth, your community heritage guide. Discover Doma’s history, culture and stories in our archive:\n${FRONTEND_URL}\n\nHave a peaceful evening!`
}

function welcome(name, date = new Date()) {
  return `🎉 ${greetingByShift(date)}, ${name}, and welcome to the Doma Community group!\n\n` +
    `We are the Chie-Kueth — family of Kueth — the people of Doma, Ulang County, Upper Nile State, South Sudan.\n\n` +
    `I’m Gatwech Kueth, your community heritage guide. I can help you explore Doma’s history, culture, stories, music and community archive. Ask me a question here, or browse the archive:\n${FRONTEND_URL}\n\n` +
    `We’re glad you’ve joined us. 🤝`
}

function isGreeting(text) {
  const normalized = text.toLowerCase().replace(/[.!?,]/g, '').trim()
  return [
    'hi',
    'hi there',
    'hello',
    'hello there',
    'hey',
    'hey there',
    'howdy',
    'good morning',
    'good afternoon',
    'good evening',
  ].includes(normalized)
}

function greetingReply(date = new Date()) {
  return `👋 ${greetingByShift(date)}! I’m Gatwech Kueth, your guide to Doma’s heritage. ` +
    `Ask me about our history, culture, stories, music, or community archive.`
}

function introductionReply() {
  return `I’m Gatwech Kueth, the Doma community’s heritage guide. Here in this chat, my roles are:\n\n` +
    `• Help preserve and share Doma’s history, culture, stories, and music.\n` +
    `• Answer questions using the working history manuscript and Doma Global Youth bylaws.\n` +
    `• Help members find and explore the community archive.\n\n` +
    `You can message me privately or mention me in the group.`
}

function formatQuizQuestion(q) {
  const a = q.attributes
  let text = `📚 *Daily Question from Gatwech Kueth*\n\n${a.question_text}\n\n`
  if (a.question_type === 'multiple_choice') {
    if (a.option_a) text += `A) ${a.option_a}\n`
    if (a.option_b) text += `B) ${a.option_b}\n`
    if (a.option_c) text += `C) ${a.option_c}\n`
    if (a.option_d) text += `D) ${a.option_d}\n`
    text += `\nReply with A, B, C or D`
  } else {
    text += `Reply: *True* or *False*`
  }
  text += `\n\n_(Answer revealed this evening at 18:00)_`
  return text
}

function formatAnswerReveal(result) {
  const q = result.attributes.question?.data?.attributes
  if (!q) return 'Answer reveal could not be loaded.'

  const totalVotes = result.attributes.total_votes || 1

  function pct(votes) {
    return Math.round((votes / totalVotes) * 100) + '%'
  }

  let text = `✅ *Answer Reveal — Gatwech Kueth*\n\n`
  text += `*Question:* ${q.question_text}\n\n`
  text += `*Correct answer: ${q.correct_answer}*\n\n`

  if (q.question_type === 'multiple_choice') {
    if (q.option_a) text += `A) ${q.option_a} — ${pct(result.attributes.votes_a)}\n`
    if (q.option_b) text += `B) ${q.option_b} — ${pct(result.attributes.votes_b)}\n`
    if (q.option_c) text += `C) ${q.option_c} — ${pct(result.attributes.votes_c)}\n`
    if (q.option_d) text += `D) ${q.option_d} — ${pct(result.attributes.votes_d)}\n`
  } else {
    text += `True — ${pct(result.attributes.votes_true)}\n`
    text += `False — ${pct(result.attributes.votes_false)}\n`
  }

  text += `\n📖 *Did you know?*\n${q.explanation}\n\n— Gatwech Kueth`
  return text
}

function notFound(query) {
  return `I do not have verified information about "${query}" in our archive yet, but I’m happy to chat.\n\n` +
    `Tell me a little more or ask me something else. You can also help grow the archive by submitting related content here:\n` +
    `${FRONTEND_URL}/contribute\n\n— Gatwech Kueth`
}

module.exports = {
  morning,
  evening,
  welcome,
  isGreeting,
  greetingReply,
  introductionReply,
  formatQuizQuestion,
  formatAnswerReveal,
  notFound,
}

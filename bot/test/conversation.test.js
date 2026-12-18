'use strict'

const test = require('node:test')
const assert = require('node:assert/strict')
const {
  conversationReply,
  isQuestionOrRequest,
  buildContextualReplyPrompt,
  shouldRespondToMessage,
  stripBotMention,
} = require('../src/conversation')
const { progressiveParts, recipientName, sendProgressiveReply } = require('../src/progressive-reply')
const { jokeReply } = require('../src/general-chat')

test('introduces Gatwech and describes his community roles', () => {
  const response = conversationReply('Who is Gatwech Kueth?')

  assert.match(response, /Gatwech Kueth/)
  assert.match(response, /heritage guide/)
  assert.match(response, /community archive/)
  assert.match(conversationReply('What is his role?'), /heritage guide/)
})

test('responds conversationally to small talk and thanks', () => {
  assert.match(conversationReply('How are you?'), /thank you for asking/)
  assert.match(conversationReply('Thanks!'), /You’re welcome/)
  assert.match(conversationReply('Can we chat?'), /What’s on your mind/)
})

test('distinguishes follow-up statements from questions and preserves reply context', () => {
  assert.equal(isQuestionOrRequest('Currently in Doma Payam, my hometown.'), false)
  assert.equal(isQuestionOrRequest('Where is Doma Payam?'), true)
  assert.equal(isQuestionOrRequest('Tell me about Doma Payam'), true)
  assert.equal(isQuestionOrRequest('Wher is Doma Payam'), true)

  const prompt = buildContextualReplyPrompt(
    'What about you — where do you live?',
    'Currently in Doma Payam, my hometown.',
  )
  assert.match(prompt, /where do you live/)
  assert.match(prompt, /Currently in Doma Payam/)
  assert.match(prompt, /acknowledge what they shared/)
})

test('answers playful fishing-camp comments as conversation, not a Ulang fact', () => {
  const firstRemark = conversationReply(
    'You have been from from fishing camp, right? The way you behave these days, you act like you eat fish too much!',
  )
  const followUp = conversationReply('I mean, you Gatwech! I think you went to fishing camp.')

  assert.match(firstRemark, /don’t actually visit fishing camps or eat fish/)
  assert.match(followUp, /don’t actually visit fishing camps or eat fish/)
})

test('recognizes personal river-visit banter before geographic document lookup', () => {
  const banter = conversationReply('Have you  visit river bank today?')

  assert.match(banter, /don’t have feet/)
  assert.equal(conversationReply('What is the Sobat River?'), null)
  assert.match(jokeReply('Can you make me a joke?'), /Why|What do you call|Here's one/)
  assert.equal(jokeReply('Tell me about the Sobat River.'), null)
})

test('interprets common emoji-only messages by their conversational use', () => {
  assert.match(conversationReply('👋'), /Good morning|Good afternoon|Good evening/)
  assert.match(conversationReply('🙏'), /Thank you/)
  assert.match(conversationReply('👍'), /Got it/)
  assert.match(conversationReply('😂'), /smile/)
  assert.match(conversationReply('❤️'), /kindness/)
  assert.match(conversationReply('😢'), /here to listen/)
  assert.match(conversationReply('🎉'), /celebration/)
  assert.match(conversationReply('🤔'), /What would you like to know/)
})

test('handles greetings with emojis but leaves factual questions for knowledge search', () => {
  assert.match(conversationReply('Hello 👋'), /I’m Gatwech Kueth/)
  assert.equal(conversationReply('Who was Koon? 🤔'), null)
})

test('identifies country flag emojis and respects history questions that include a flag', () => {
  assert.match(conversationReply('🇸🇸'), /flag of South Sudan/)
  assert.match(conversationReply('Which country is 🇺🇸?'), /flag of United States/)
  assert.equal(conversationReply('Who was Koon? 🇸🇸'), null)
})

test('explains community-provided Doma flag meanings when asked by text', () => {
  const response = conversationReply('What does the Doma flag look like?')

  assert.match(response, /Lual Payam, Duke Payam, Riang Payam, and Doma Center Payam/)
  assert.match(response, /golden family, Chie-Lang/)
  assert.match(response, /resource-rich land/)
  assert.match(response, /chooses peace/)
  assert.match(response, /honey badger represents bravery/)
  assert.match(response, /four white stars; their meaning has not yet been provided/)
  assert.doesNotMatch(response, /dismantle you/i)
})

test('explains common non-flag symbols and special flags', () => {
  assert.match(conversationReply('♻️'), /recycling symbol/)
  assert.match(conversationReply('What does π mean?'), /mathematical constant/)
  assert.match(conversationReply('🏳️‍🌈'), /rainbow pride flag/)
})

test('responds to private messages, addressed group messages, and unaddressed group questions', () => {
  const privateMessage = { chat: { type: 'private' }, message: {} }
  const groupMessage = {
    chat: { type: 'supergroup' },
    botInfo: { id: 10, username: 'Gat_WechBot' },
    me: 'Gat_WechBot',
    message: {},
  }

  assert.equal(shouldRespondToMessage(privateMessage, 'hello'), true)
  assert.equal(shouldRespondToMessage(groupMessage, 'ordinary group chat'), false)
  assert.equal(shouldRespondToMessage(groupMessage, '@Gat_WechBot hello'), true)
  assert.equal(shouldRespondToMessage(groupMessage, 'Gatwech, hello'), true)
  assert.equal(shouldRespondToMessage(groupMessage, 'What is photosynthesis?'), true)
  assert.equal(shouldRespondToMessage(groupMessage, 'How can farmers protect their crops?'), true)
  assert.equal(shouldRespondToMessage(groupMessage, 'Have you visit the river bank today'), true)
  assert.equal(shouldRespondToMessage(groupMessage, 'I visited the river bank today.'), false)
})

test('responds to direct greetings and availability checks in groups', () => {
  const groupMessage = {
    chat: { type: 'supergroup' },
    botInfo: { id: 10, username: 'Gat_WechBot' },
    message: {},
  }

  assert.equal(shouldRespondToMessage(groupMessage, 'Hello'), true)
  assert.equal(shouldRespondToMessage(groupMessage, 'Hello guys?'), true)
  assert.equal(shouldRespondToMessage(groupMessage, 'hi there?'), true)
  assert.equal(shouldRespondToMessage(groupMessage, 'Are you sleeping?'), true)
  assert.equal(shouldRespondToMessage(groupMessage, 'ordinary group chat'), false)
})

test('responds to quiet and delayed-response complaints in groups', () => {
  const groupMessage = {
    chat: { type: 'supergroup' },
    botInfo: { id: 10, username: 'Gat_WechBot' },
    message: {},
  }

  assert.equal(shouldRespondToMessage(groupMessage, 'Why have you been so quiet?'), true)
  assert.equal(shouldRespondToMessage(groupMessage, 'Have you been sleeping or what?'), true)
  assert.equal(shouldRespondToMessage(groupMessage, 'You did not respond'), true)
  assert.match(conversationReply('Why have you been so quiet?'), /I’m here now/)
  assert.match(conversationReply('Have you been sleeping or what?'), /I’m here now/)
  assert.match(conversationReply('What happened you are not responding?'), /I’m here now/)
})

test('responds when a group message replies to the bot and removes its username mention', () => {
  const replyToBot = {
    chat: { type: 'group' },
    botInfo: { id: 10 },
    message: { reply_to_message: { from: { id: 10 } } },
  }

  assert.equal(shouldRespondToMessage(replyToBot, 'Thanks'), true)
  assert.equal(stripBotMention('@Gat_WechBot what is your role?', 'Gat_WechBot'), 'what is your role?')
})


test('progressively edits one personalized message and replies to the original group sender', async () => {
  const edits = []
  const initialReply = []
  const ctx = {
    chat: { id: -10, type: 'supergroup' },
    from: { id: 20, first_name: 'Deng' },
    message: { message_id: 30 },
    reply: async (...args) => {
      initialReply.push(args)
      return { message_id: 40 }
    },
    telegram: {
      editMessageText: async (...args) => edits.push(args),
    },
  }

  await sendProgressiveReply(ctx, 'This is a progressively displayed response.')

  assert.equal(initialReply[0][1].reply_to_message_id, 30)
  assert.match(initialReply[0][0], /Deng/)
  assert.match(initialReply[0][0], /writing/)
  assert.ok(edits.length >= 2)
  assert.match(edits[edits.length - 1][3], /Deng/)
  assert.match(edits[edits.length - 1][3], /progressively displayed response/)
})

test('progressive text chunks preserve Unicode and recipient name fallback', () => {
  const parts = progressiveParts('👋'.repeat(250))

  assert.equal(parts[parts.length - 1], '👋'.repeat(250))
  assert.ok(parts.every((part) => !part.includes('\uFFFD')))
  assert.equal(recipientName({ username: 'doma_user' }), 'doma_user')
  assert.equal(recipientName(undefined), 'friend')
})

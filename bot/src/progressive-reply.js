'use strict'

const EDIT_DELAY_MS = 520

function progressiveParts(text) {
  const chars = Array.from(text)
  if (chars.length <= 80) return [text]

  const targetSteps = Math.min(4, Math.max(2, Math.ceil(chars.length / 220)))
  const words = text.split(/\s+/)
  const stepSize = Math.max(1, Math.ceil(words.length / targetSteps))
  const parts = []
  let end = stepSize

  while (end < words.length) {
    parts.push(words.slice(0, end).join(' '))
    end += stepSize
  }
  parts.push(text)
  return parts
}

function replyOptions(ctx) {
  if (ctx.chat?.type === 'private' || !ctx.message?.message_id) return undefined
  return { reply_to_message_id: ctx.message.message_id }
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function recipientName(from) {
  if (!from) return 'friend'
  return from.first_name || from.firstName || from.username || 'friend'
}

async function sendProgressiveReply(ctx, response) {
  const name = recipientName(ctx.from)
  const personalized = name === 'friend' ? response : `${name}, ${response}`
  response = personalized

  try {
    await ctx.telegram.sendChatAction?.(ctx.chat.id, 'typing')
  } catch {}

  // For short responses just reply directly — no need to fake typing
  if (Array.from(response).length <= 80) {
    if (ctx.chat?.type !== 'private' && ctx.message?.message_id) {
      let sent
      try {
        sent = await ctx.reply(`${name}, I’m writing…`, replyOptions(ctx))
        await wait(EDIT_DELAY_MS)
        await ctx.telegram.editMessageText(
          ctx.chat.id,
          sent.message_id,
          undefined,
          `✍️ ${name}, I’m reviewing the community archive…`,
          { parse_mode: 'Markdown' }
        )
        await wait(EDIT_DELAY_MS)
        await ctx.telegram.editMessageText(
          ctx.chat.id,
          sent.message_id,
          undefined,
          response,
          { parse_mode: 'Markdown' }
        )
      } catch (err) {
        console.error('[Telegram] Could not send short progressive reply:', err.message)
        await ctx.reply(response, replyOptions(ctx)).catch(() => {})
      }
      return
    }
    await ctx.reply(response, {
      parse_mode: 'Markdown',
      ...replyOptions(ctx),
    })
    return
  }

  const options = replyOptions(ctx)

  // Send initial placeholder
  let sent
  try {
    sent = await ctx.reply(
      name === 'friend' ? '✍️ Preparing a clear answer…' : `✍️ ${name}, preparing a clear answer…`,
      options,
    )
  } catch (err) {
    console.error('[Telegram] Could not send placeholder:', err.message)
    return
  }

  const parts = progressiveParts(response)

  try {
    for (let index = 0; index < parts.length; index++) {
      const part = parts[index]
      await wait(EDIT_DELAY_MS)
      try {
        await ctx.telegram.sendChatAction?.(ctx.chat.id, 'typing')
      } catch {}
      await ctx.telegram.editMessageText(
        ctx.chat.id,
        sent.message_id,
        undefined,
        part,
        { parse_mode: 'Markdown' }
      )
    }
  } catch (err) {
    // Edit failed (e.g. too fast, or Markdown parse error) — send as plain reply
    console.error('[Telegram] Progressive edit failed, sending plain:', err.message)
    try {
      await ctx.reply(response, options)
      await ctx.telegram.deleteMessage(ctx.chat.id, sent.message_id).catch(() => {})
    } catch (e) {
      console.error('[Telegram] Fallback reply failed:', e.message)
    }
  }
}

module.exports = { progressiveParts, recipientName, sendProgressiveReply }

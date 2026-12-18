'use strict'

const test = require('node:test')
const assert = require('node:assert/strict')
const { isReplyToBot } = require('../src/whatsapp-utils')

test('matches WhatsApp replies when device-specific JIDs differ', () => {
  assert.equal(
    isReplyToBot('15551234567@s.whatsapp.net', { id: '15551234567:2@s.whatsapp.net' }),
    true,
  )
})

test('matches the bot linked-device ID when WhatsApp quotes it as a LID', () => {
  assert.equal(
    isReplyToBot('99112233@lid', {
      id: '15551234567@s.whatsapp.net',
      lid: '99112233@lid',
    }),
    true,
  )
})

test('does not treat another participant as a reply to the bot', () => {
  assert.equal(
    isReplyToBot('15550000000@s.whatsapp.net', { id: '15551234567@s.whatsapp.net' }),
    false,
  )
})

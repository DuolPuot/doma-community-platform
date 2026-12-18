'use strict'

const { jidNormalizedUser } = require('@whiskeysockets/baileys')

function isReplyToBot(participant, botUser) {
  if (!participant) return false

  const participantJid = jidNormalizedUser(participant)
  return [botUser?.id, botUser?.lid, botUser?.phoneNumber]
    .filter(Boolean)
    .some((botJid) => jidNormalizedUser(botJid) === participantJid)
}

module.exports = { isReplyToBot }

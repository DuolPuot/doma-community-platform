'use strict'

const { findBylawAnswer } = require('./bylaw')
const { findHistoryAnswer } = require('./history')

function findKnowledgeAnswer(query) {
  const q = query.toLowerCase()

  // Explicit bylaw reference always goes to bylaws
  const explicitBylaw = /\b(bylaws?|constitution|article\s*\d|subarticle|verse\s*\d)\b/i.test(q)

  // Leadership/org topics → bylaws
  const bylawTopic = /\b(chairperson|chairman|chair person|deputy chair|secretary|treasurer|information officer|executive board|board of committee|election|electoral|candidate|voting|vote|mission|vision|objective|funding|finance|contribution|member rights|conflict resolution|disciplinary|handover|term of office|leadership term|dgy)\b/i.test(q) ||
    /\bdoma global youth\b/i.test(q) && /\b(formation|formed|organization|organi[zs]ation|election|board|constitution|bylaws?|mission|vision|objectives?|membership|leadership|voting|vote)\b/i.test(q)

  // History topics → history manuscript
  const historyTopic = /\b(history|ancestor|lineage|genealogy|migration|koon|kiir|jiok|bulbek|lang|yoal|gaiker|geah|terel|gach bil|yut chaam|jiokthiang|guan.?muot|nuer|udder|white bangle|termite mound|sobat|chie.?kueth|chie.?lang|gaat.?bulbek|gaat.?kena|nhial|dar koon|kueth koon|cie.?nyalok|doma community|community of doma|family of kueth|both|nyannguoth|kuol|dung|thior|ken|terel|kumdum|penjang|bentiu|jikany|latjor|luakpiny|nasir|kuerege|jerwang|yuolkot|sulup)\b/i.test(q)

  if (explicitBylaw) return findBylawAnswer(query) || findHistoryAnswer(query)
  if (historyTopic)  return findHistoryAnswer(query) || findBylawAnswer(query)
  if (bylawTopic)    return findBylawAnswer(query) || findHistoryAnswer(query)

  // Try both — bylaws first for org questions, history first otherwise
  return findBylawAnswer(query) || findHistoryAnswer(query)
}

module.exports = { findKnowledgeAnswer }

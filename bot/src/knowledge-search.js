'use strict'

const ignoredTerms = new Set([
  'a', 'about', 'an', 'and', 'are', 'as', 'at', 'be', 'been', 'being', 'by',
  'can', 'could', 'did', 'do', 'does', 'for', 'from', 'have', 'how', 'i',
  'in', 'is', 'it', 'me', 'my', 'of', 'on', 'or', 'our', 'please', 'say',
  'tell', 'that', 'the', 'their', 'them', 'there', 'these', 'they', 'this',
  'to', 'us', 'was', 'were', 'what', 'when', 'where', 'which', 'who', 'why',
  'will', 'with', 'would', 'you', 'your', 'article', 'subarticle', 'verse',
  'section', 'bylaw', 'constitution', 'doma', 'global', 'youth', 'dgy',
  // common filler words that cause false matches
  'going', 'here', 'get', 'got', 'just', 'know', 'like', 'make', 'mean',
  'need', 'now', 'out', 'put', 'really', 'right', 'see', 'so', 'some',
  'take', 'think', 'up', 'use', 'very', 'want', 'way', 'well', 'went',
  'work', 'yes', 'no', 'ok', 'okay', 'also', 'any', 'back', 'come',
  'even', 'give', 'go', 'good', 'had', 'has', 'him', 'his', 'into',
  'its', 'let', 'look', 'more', 'most', 'much', 'new', 'not', 'old',
  'other', 'over', 'own', 'said', 'same', 'such', 'than', 'then',
  'time', 'two', 'under', 'up', 'used', 'want', 'while',
])

const synonyms = {
  age: ['ages', 'old'],
  old: ['age', 'ages'],
  candidate: ['candidates'],
  candidates: ['candidate'],
  elect: ['election', 'elections'],
  election: ['elections', 'electoral', 'voting'],
  vote: ['voting', 'election', 'elections'],
  chair: ['chairperson', 'chairman'],
  chairman: ['chairperson', 'chair'],
  chairperson: ['chairman', 'chair'],
  leader: ['leadership', 'chairperson', 'chairman'],
  money: ['financial', 'finance', 'contribution'],
  funds: ['financial', 'finance', 'contribution'],
  finance: ['financial', 'funds', 'money'],
  meeting: ['meetings', 'conference'],
  conflict: ['conflicts', 'dispute', 'quarrel'],
  resolve: ['resolution', 'resolved', 'mediation'],
  formed: ['formation', 'established', 'created'],
  established: ['formed', 'formation'],
  duration: ['term', 'months', 'years'],
  length: ['term', 'months', 'years'],
  pay: ['paid', 'payment', 'contribution'],
  son: ['sons', 'child', 'children'],
  child: ['children', 'son', 'daughter'],
  marry: ['married', 'marriage', 'wife'],
  wife: ['married', 'marriage'],
  migrate: ['migration', 'migrated', 'movement'],
  moved: ['migration', 'migrated', 'movement'],
  fight: ['fighting', 'fought', 'conflict'],
  important: ['importance', 'value', 'meaning'],
  search: ['searched', 'searches', 'searching'],
  searched: ['search', 'searching'],
  brother: ['brothers', 'sibling'],
  sister: ['sisters', 'sibling'],
}

function tokenize(value) {
  return value.toLowerCase().match(/[a-z0-9]+/g) || []
}

function findTextMatches(query, records, maxResults = 3) {
  const queryTerms = [...new Set(tokenize(query).filter((term) => !ignoredTerms.has(term)))]

  if (queryTerms.length === 0) return []

  // For single-word queries, require the word to appear in a heading (title/section) to avoid
  // false positives from words that appear incidentally in long paragraphs
  const singleTerm = queryTerms.length === 1

  const matches = records.map((record) => {
    const headingTerms = new Set(tokenize([
      record.article,
      record.part,
      record.subarticle,
      record.section,
      record.title,
      record.keywords,
    ].filter(Boolean).join(' ')))
    const recordTerms = new Set(tokenize(record.text))
    let score = 0
    let matchedTerms = 0

    for (const term of queryTerms) {
      const variants = [term, ...(synonyms[term] || [])]
      const inHeading = variants.some((v) => headingTerms.has(v))
      const inText    = variants.some((v) => recordTerms.has(v))
      if (inHeading || inText) {
        matchedTerms++
        score += inHeading ? 2 : 1
      }
    }

    return { record, score, matchedTerms }
  })
    .filter((m) => {
      if (singleTerm) return m.score >= 2  // must appear in a heading for single-word queries
      return m.score >= 1 && m.matchedTerms >= 1
    })
    .sort((a, b) => b.score - a.score || b.matchedTerms - a.matchedTerms)

  if (!matches.length) return []

  const topScore = matches[0].score
  return matches
    .filter((m) => m.score >= Math.max(1, topScore - 1))
    .slice(0, maxResults)
    .map((m) => m.record)
}

module.exports = { findTextMatches, tokenize, ignoredTerms }

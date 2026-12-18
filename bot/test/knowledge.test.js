'use strict'

const test = require('node:test')
const assert = require('node:assert/strict')
const { findKnowledgeAnswer } = require('../src/knowledge')

test('history topics stay on the history source even when the query mentions Doma Global Youth', () => {
  const answer = findKnowledgeAnswer('What is the history of Koon in Doma Global Youth?')

  assert.match(answer, /The History of Koon and the Community of Doma/)
  assert.doesNotMatch(answer, /Official Governing Document/)
})

test('history questions return their matching section citation', () => {
  const answer = findKnowledgeAnswer('How did Koon find Yoal?')

  assert.match(answer, /Part II, Section 6\. Koon Searches for Yoal/)
})

test('bylaw questions continue to return bylaw citations', () => {
  const answer = findKnowledgeAnswer('Who is eligible to vote in the election?')

  assert.match(answer, /Official Governing Document/)
  assert.match(answer, /Article 5/)
})

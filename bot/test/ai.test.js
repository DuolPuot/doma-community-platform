'use strict'

const test = require('node:test')
const assert = require('node:assert/strict')
const { getResponseConfig, isDeepQuestion } = require('../src/ai')

test('uses a larger, more deliberate response budget for requests that need depth', () => {
  const deep = getResponseConfig('Compare the causes, trade-offs and long-term implications of these approaches.')
  const ordinary = getResponseConfig('What time is it?')

  assert.equal(isDeepQuestion('Can you go deeper?'), true)
  assert.equal(deep.deep, true)
  assert.ok(deep.maxOutputTokens > ordinary.maxOutputTokens)
  assert.ok(deep.temperature < ordinary.temperature)
  assert.match(deep.prompt, /Distinguish established facts from uncertainty/)
  assert.equal(ordinary.prompt, 'What time is it?')
})

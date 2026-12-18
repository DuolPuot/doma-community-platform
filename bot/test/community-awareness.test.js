'use strict'

const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs/promises')
const os = require('node:os')
const path = require('node:path')
const {
  COMMUNITY_IDENTITY,
  LESSONS,
  buildCommunityMessage,
  selectNextLesson,
} = require('../src/community-awareness')

async function withTemporaryState(run) {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'doma-community-awareness-'))
  try {
    await run(path.join(directory, 'state.json'))
  } finally {
    await fs.rm(directory, { recursive: true, force: true })
  }
}

test('selects and persists lessons without repeating until all topics have been used', async () => {
  await withTemporaryState(async (statePath) => {
    const seen = new Set()
    for (let index = 0; index < LESSONS.length; index += 1) {
      const lesson = await selectNextLesson({
        statePath,
        random: () => 0,
        now: () => new Date(Date.UTC(2026, 0, index + 1)),
      })
      assert.equal(seen.has(lesson.id), false)
      seen.add(lesson.id)
    }

    assert.equal(seen.size, LESSONS.length)
    const state = JSON.parse(await fs.readFile(statePath, 'utf8'))
    assert.equal(Object.keys(state.sentTopics).length, LESSONS.length)
  })
})

test('starts a new topic cycle with the oldest lesson without repeating the previous topic', async () => {
  await withTemporaryState(async (statePath) => {
    for (let index = 0; index < LESSONS.length; index += 1) {
      await selectNextLesson({
        statePath,
        random: () => 0,
        now: () => new Date(Date.UTC(2026, 0, index + 1)),
      })
    }

    const firstInNextCycle = await selectNextLesson({
      statePath,
      random: () => 0,
      now: () => new Date(Date.UTC(2026, 1, 1)),
    })
    const secondInNextCycle = await selectNextLesson({
      statePath,
      random: () => 0,
      now: () => new Date(Date.UTC(2026, 1, 2)),
    })

    assert.equal(firstInNextCycle.id, LESSONS[0].id)
    assert.notEqual(secondInNextCycle.id, firstInNextCycle.id)
  })
})

test('community messages include time-appropriate greetings and the full community identity', async () => {
  await withTemporaryState(async (statePath) => {
    for (const [period, greeting] of [
      ['morning', /morning/i],
      ['afternoon', /afternoon/i],
      ['evening', /evening/i],
    ]) {
      const message = await buildCommunityMessage(period, { statePath, random: () => 0 })

      assert.match(message.text, greeting)
      assert.match(message.text, /Africa\/Juba time|South Sudan time/)
      assert.match(message.text, /Africa/)
      assert.match(message.text, /Western world/)
      assert.ok(message.text.endsWith(COMMUNITY_IDENTITY))
      assert.doesNotMatch(message.text, /[*#]/)
    }
  })
})

test('rejects unknown message periods and malformed saved state', async () => {
  await withTemporaryState(async (statePath) => {
    await assert.rejects(() => buildCommunityMessage('midnight', { statePath }), /Unknown community message period/)
    await fs.writeFile(statePath, '{"sentTopics": []}', 'utf8')
    await assert.rejects(() => selectNextLesson({ statePath }), /invalid shape/)
  })
})

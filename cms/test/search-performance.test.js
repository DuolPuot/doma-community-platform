const assert = require('node:assert/strict')
const test = require('node:test')

const { search } = require('../src/api/search/controllers/search')

test('runs independent content searches concurrently and populates only thumbnails', async () => {
  const originalStrapi = global.strapi
  const requests = []
  let activeRequests = 0
  let maxActiveRequests = 0

  global.strapi = {
    entityService: {
      async findMany(uid, options) {
        requests.push({ uid, options })
        activeRequests += 1
        maxActiveRequests = Math.max(maxActiveRequests, activeRequests)
        await new Promise((resolve) => setTimeout(resolve, 10))
        activeRequests -= 1
        return []
      },
    },
    log: { error() {} },
  }

  try {
    const ctx = {
      query: { q: 'Doma' },
      send(payload) {
        this.body = payload
        return payload
      },
    }

    await search(ctx)

    assert.equal(requests.length, 7)
    assert.ok(maxActiveRequests > 1, 'searches should overlap instead of running sequentially')
    assert.deepEqual(ctx.body.data, [])
    assert.deepEqual(
      requests.find(({ uid }) => uid === 'api::story.story').options.populate,
      { featured_image: true },
    )
    assert.equal(
      requests.find(({ uid }) => uid === 'api::event.event').options.populate,
      undefined,
    )
  } finally {
    if (originalStrapi === undefined) delete global.strapi
    else global.strapi = originalStrapi
  }
})

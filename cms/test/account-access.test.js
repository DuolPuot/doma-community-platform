'use strict'

const assert = require('node:assert/strict')
const test = require('node:test')
const cmsAccessMiddleware = require('../src/middlewares/cms-access')
const profileController = require('../src/api/profile/controllers/profile')

function makeContext({ path, method = 'GET', authorization = '', email = '' }) {
  const context = {
    path,
    method,
    request: { body: { email } },
    status: 200,
    get: (name) => name.toLowerCase() === 'authorization' ? authorization : '',
    forbidden(message) {
      this.status = 403
      this.message = message
      return message
    },
    unauthorized(message) {
      this.status = 401
      this.message = message
      return message
    },
  }
  return context
}

function makeStrapi({ member, adminUser } = {}) {
  return {
    query(uid) {
      return {
        async findOne({ where }) {
          if (uid === 'plugin::users-permissions.user') {
            return where.email === member?.email ? member : null
          }
          if (uid === 'admin::user') {
            return where.id === adminUser?.id ? adminUser : null
          }
          return null
        },
      }
    },
    plugin(name) {
      assert.equal(name, 'admin')
      return {
        service(serviceName) {
          assert.equal(serviceName, 'token')
          return {
            decodeJwtToken(token) {
              return token === 'valid-token'
                ? { isValid: true, payload: { id: adminUser?.id } }
                : { isValid: false, payload: null }
            },
          }
        },
      }
    },
  }
}

test('public account registration is disabled', async () => {
  const context = makeContext({ path: '/api/auth/local/register', method: 'POST' })
  const middleware = cmsAccessMiddleware({}, { strapi: makeStrapi() })
  let continued = false

  await middleware(context, async () => { continued = true })

  assert.equal(context.status, 403)
  assert.equal(continued, false)
})

test('CMS login is denied until a matching Doma account has CMS access', async () => {
  const context = makeContext({ path: '/admin/login', method: 'POST', email: 'member@example.com' })
  const middleware = cmsAccessMiddleware({}, {
    strapi: makeStrapi({ member: { email: 'member@example.com', cms_access: false } }),
  })
  let continued = false

  await middleware(context, async () => { continued = true })

  assert.equal(context.status, 403)
  assert.equal(continued, false)
})

test('an active CMS session is rejected after its Doma CMS access is revoked', async () => {
  const context = makeContext({
    path: '/admin/content-manager',
    authorization: 'Bearer valid-token',
  })
  const middleware = cmsAccessMiddleware({}, {
    strapi: makeStrapi({
      adminUser: { id: 8, email: 'member@example.com' },
      member: { email: 'member@example.com', cms_access: false },
    }),
  })
  let continued = false

  await middleware(context, async () => { continued = true })

  assert.equal(context.status, 403)
  assert.equal(continued, false)
})

test('an enabled matching CMS account can continue through the admin API', async () => {
  const context = makeContext({
    path: '/admin/content-manager',
    authorization: 'Bearer valid-token',
  })
  const middleware = cmsAccessMiddleware({}, {
    strapi: makeStrapi({
      adminUser: { id: 8, email: 'member@example.com' },
      member: { email: 'member@example.com', cms_access: true },
    }),
  })
  let continued = false

  await middleware(context, async () => { continued = true })

  assert.equal(continued, true)
  assert.equal(context.status, 200)
})

test('profile updates only modify the signed-in user and permitted fields', async () => {
  let updateArguments
  const ctx = {
    state: { user: { id: 12 } },
    request: {
      body: {
        id: 99,
        first_name: ' Ada ',
        last_name: ' Lovelace ',
        job_title: ' Analyst ',
        cms_access: true,
        role: 1,
      },
    },
    body: null,
  }
  global.strapi = {
    entityService: {
      async update(...args) {
        updateArguments = args
        return {
          id: 12,
          username: 'ada',
          email: 'ada@example.com',
          first_name: 'Ada',
          last_name: 'Lovelace',
          job_title: 'Analyst',
          cms_access: false,
        }
      },
    },
  }

  try {
    await profileController.update(ctx)
  } finally {
    delete global.strapi
  }

  assert.equal(updateArguments[0], 'plugin::users-permissions.user')
  assert.equal(updateArguments[1], 12)
  assert.deepEqual(updateArguments[2].data, {
    first_name: 'Ada',
    last_name: 'Lovelace',
    job_title: 'Analyst',
  })
  assert.equal(ctx.body.cms_access, false)
})

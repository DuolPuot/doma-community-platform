'use strict'

const test = require('node:test')
const assert = require('node:assert/strict')
const cmsAccess = require('../src/middlewares/cms-access')

function createRequest(member, {
  token = 'admin-token',
  isValid = true,
  adminUser = { id: 7, email: 'member@example.test' },
  path = '/admin/project-type',
  method = 'GET',
  loginEmail = adminUser.email,
} = {}) {
  const expectedToken = token
  const memberRecord = member ? { ...member } : null
  const ctx = {
    path,
    method,
    request: { body: { email: loginEmail } },
    get: () => `Bearer ${token}`,
    unauthorized(message) {
      this.status = 401
      this.message = message
    },
    forbidden(message) {
      this.status = 403
      this.message = message
    },
  }

  const strapi = {
    service(uid) {
      assert.equal(uid, 'admin::token')
      return {
        decodeJwtToken(value) {
          assert.equal(value, expectedToken)
          return { payload: { id: 7 }, isValid }
        },
      }
    },
    query(uid) {
      if (uid === 'admin::user') {
        return {
          async findOne({ where }) {
            if (where.id !== undefined) return adminUser?.id === where.id ? adminUser : null
            const email = where.email?.$eqi ?? where.email
            return adminUser?.email.toLowerCase() === email?.toLowerCase() ? adminUser : null
          },
        }
      }

      if (uid === 'plugin::users-permissions.user') {
        return {
          async findOne({ where }) {
            if (where.cms_admin_user_id !== undefined) {
              return memberRecord?.cms_admin_user_id === where.cms_admin_user_id ? memberRecord : null
            }
            if (where.email !== undefined) {
              return memberRecord?.email?.toLowerCase() === where.email.toLowerCase() ? memberRecord : null
            }
            throw new Error(`Unexpected user query: ${JSON.stringify(where)}`)
          },
          async update({ where, data }) {
            assert.equal(memberRecord?.id, where.id)
            Object.assign(memberRecord, data)
            return memberRecord
          },
        }
      }

      throw new Error(`Unexpected query: ${uid}`)
    },
  }

  return { ctx, middleware: cmsAccess({}, { strapi }), member: memberRecord }
}

test('allows an admin session and links its Doma account by stable ID', async () => {
  const { ctx, middleware, member } = createRequest({
    id: 21,
    email: 'member@example.test',
    cms_access: true,
  })
  let continued = false

  await middleware(ctx, async () => {
    continued = true
  })

  assert.equal(continued, true)
  assert.equal(ctx.status, undefined)
  assert.equal(member.cms_admin_user_id, 7)
})

test('denies an admin session when the linked Doma account lacks CMS access', async () => {
  const { ctx, middleware } = createRequest({
    id: 21,
    email: 'member@example.test',
    cms_access: false,
    cms_admin_user_id: 7,
  })
  let continued = false

  await middleware(ctx, async () => {
    continued = true
  })

  assert.equal(continued, false)
  assert.equal(ctx.status, 403)
})

test('denies an admin session when no matching Doma account exists', async () => {
  const { ctx, middleware } = createRequest(null)
  let continued = false

  await middleware(ctx, async () => {
    continued = true
  })

  assert.equal(continued, false)
  assert.equal(ctx.status, 403)
})

test('keeps CMS access when the CMS admin email changes', async () => {
  const { ctx, middleware } = createRequest({
    id: 21,
    email: 'old@example.test',
    cms_access: true,
    cms_admin_user_id: 7,
  }, {
    adminUser: { id: 7, email: 'new@example.test' },
  })
  let continued = false

  await middleware(ctx, async () => {
    continued = true
  })

  assert.equal(continued, true)
  assert.equal(ctx.status, undefined)
})

test('allows login with a changed CMS email through the stable account link', async () => {
  const { ctx, middleware } = createRequest({
    id: 21,
    email: 'old@example.test',
    cms_access: true,
    cms_admin_user_id: 7,
  }, {
    adminUser: { id: 7, email: 'new@example.test' },
    path: '/admin/login',
    method: 'POST',
    loginEmail: 'new@example.test',
  })
  let continued = false

  await middleware(ctx, async () => {
    continued = true
  })

  assert.equal(continued, true)
  assert.equal(ctx.status, undefined)
})

test('does not allow an email match linked to a different admin', async () => {
  const { ctx, middleware } = createRequest({
    id: 21,
    email: 'member@example.test',
    cms_access: true,
    cms_admin_user_id: 8,
  })
  let continued = false

  await middleware(ctx, async () => {
    continued = true
  })

  assert.equal(continued, false)
  assert.equal(ctx.status, 403)
})

test('delegates invalid bearer tokens to Strapi route authentication', async () => {
  const { ctx, middleware } = createRequest(null, {
    token: 'invalid-token',
    isValid: false,
  })
  let continued = false

  await middleware(ctx, async () => {
    continued = true
  })

  assert.equal(continued, true)
  assert.equal(ctx.status, undefined)
})

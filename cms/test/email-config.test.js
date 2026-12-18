const assert = require('node:assert/strict')
const test = require('node:test')

const createPluginsConfig = require('../config/plugins')

const cloudinaryEnv = {
  CLOUDINARY_NAME: 'test-cloud',
  CLOUDINARY_KEY: 'test-key',
  CLOUDINARY_SECRET: 'test-secret',
}

function getPluginsConfig(values) {
  const env = Object.assign(
    (name, fallback) => values[name] === undefined ? fallback : values[name],
    {
      int: (name, fallback) => values[name] === undefined ? fallback : Number(values[name]),
      bool: (name, fallback) => values[name] === undefined ? fallback : values[name] === 'true',
    },
  )

  return createPluginsConfig({ env })
}

test('configures Nodemailer with Brevo SMTP credentials and sender settings', () => {
  const config = getPluginsConfig({
    ...cloudinaryEnv,
    BREVO_SMTP_HOST: 'smtp-relay.example.test',
    BREVO_SMTP_PORT: '465',
    BREVO_SMTP_SECURE: 'true',
    BREVO_SMTP_USERNAME: 'smtp-user',
    BREVO_SMTP_KEY: 'smtp-key',
    EMAIL_FROM_ADDRESS: 'verified@example.test',
    EMAIL_REPLY_TO: 'support@example.test',
  })

  assert.equal(config.email.config.provider, 'nodemailer')
  assert.deepEqual(config.email.config.providerOptions, {
    host: 'smtp-relay.example.test',
    port: 465,
    secure: true,
    auth: { user: 'smtp-user', pass: 'smtp-key' },
  })
  assert.deepEqual(config.email.config.settings, {
    defaultFrom: 'verified@example.test',
    defaultReplyTo: 'support@example.test',
  })
})

test('defaults to Brevo SMTP on port 587 and accepts the legacy sender setting', () => {
  const config = getPluginsConfig({
    ...cloudinaryEnv,
    BREVO_SMTP_USERNAME: 'smtp-user',
    BREVO_SMTP_KEY: 'smtp-key',
    SENDGRID_FROM_EMAIL: 'legacy-sender@example.test',
  })

  assert.deepEqual(config.email.config.providerOptions, {
    host: 'smtp-relay.brevo.com',
    port: 587,
    secure: false,
    auth: { user: 'smtp-user', pass: 'smtp-key' },
  })
  assert.deepEqual(config.email.config.settings, {
    defaultFrom: 'legacy-sender@example.test',
    defaultReplyTo: 'legacy-sender@example.test',
  })
})

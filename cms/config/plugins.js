const fs = require('fs')
const path = require('path')

module.exports = ({ env }) => {
  const emailFrom = env(
    'EMAIL_FROM_ADDRESS',
    env('SENDGRID_FROM_EMAIL', 'no-reply@domacommunity.org'),
  )
  const emailReplyTo = env('EMAIL_REPLY_TO', emailFrom)
  const smtpUsername = env('BREVO_SMTP_USERNAME')
  const smtpKey = env('BREVO_SMTP_KEY')

  if (!smtpUsername || !smtpKey) {
    console.warn('[Email] Brevo SMTP credentials are missing; email delivery is unavailable.')
  }

  const cloudinaryOptions = {
    cloud_name: env('CLOUDINARY_NAME'),
    api_key: env('CLOUDINARY_KEY'),
    api_secret: env('CLOUDINARY_SECRET'),
  }
  const cloudinaryConfigured = Object.values(cloudinaryOptions).every(
    (value) => typeof value === 'string' && value.trim().length > 0,
  )
  const useCloudinary = cloudinaryConfigured || process.env.NODE_ENV === 'production'

  if (!cloudinaryConfigured) {
    console.warn(process.env.NODE_ENV === 'production'
      ? '[Upload] Cloudinary credentials are missing; Media Library uploads will fail in production.'
      : '[Upload] Cloudinary credentials are missing; using Strapi local file storage.')
  }

  if (!useCloudinary) {
    fs.mkdirSync(path.resolve(__dirname, '..', 'public', 'uploads'), { recursive: true })
  }

  return {
    email: {
      config: {
        provider: 'nodemailer',
        providerOptions: {
          host: env('BREVO_SMTP_HOST', 'smtp-relay.brevo.com'),
          port: env.int('BREVO_SMTP_PORT', 587),
          secure: env.bool('BREVO_SMTP_SECURE', false),
          auth: {
            user: smtpUsername,
            pass: smtpKey,
          },
        },
        settings: {
          defaultFrom: emailFrom,
          defaultReplyTo: emailReplyTo,
        },
      },
    },
    upload: {
      config: useCloudinary
        ? {
            provider: 'cloudinary',
            providerOptions: cloudinaryOptions,
            actionOptions: {
              upload: {},
              uploadStream: {},
              delete: {},
            },
          }
        : {
            provider: 'local',
          },
    },
    'users-permissions': {
      config: {
        jwt: {
          expiresIn: '15m',
        },
        jwtSecret: env('JWT_SECRET'),
        register: {
          allowedFields: ['first_name', 'last_name', 'job_title'],
        },
      },
    },
    i18n: {
      enabled: true,
      config: {
        defaultLocale: 'en',
        locales: ['en'],
      },
    },
  }
}

'use strict'

// Start Bull queue workers so they are connected to the Strapi process context
// and can call strapi.entityService / strapi.log.
require('./workers/image-worker')
require('./workers/audio-worker')
require('./workers/video-worker')
require('./workers/social-worker')

const PUBLIC_CONTENT_APIS = [
  'story',
  'audio-track',
  'video',
  'album',
  'leader',
  'news-article',
  'event',
  'category',
  'tag',
  'photo',
]
const DEMO_CONTENT_ROLES = ['doma-demo-editor', 'doma-demo-api-admin']
const DEMO_CONTENT_ACTIONS = ['find', 'findOne', 'create', 'update', 'delete']

async function enablePublicReadAccess(strapi) {
  const publicRole = await strapi.query('plugin::users-permissions.role').findOne({
    where: { type: 'public' },
  })

  if (!publicRole) {
    throw new Error('The Strapi Public role was not found.')
  }

  const roleService = strapi.plugin('users-permissions').service('role')
  const { permissions } = await roleService.findOne(publicRole.id)

  for (const api of PUBLIC_CONTENT_APIS) {
    const controllerPermissions = permissions[`api::${api}`]?.controllers?.[api]
    if (!controllerPermissions) {
      throw new Error(`Public read permissions for api::${api} are unavailable.`)
    }

    for (const action of ['find', 'findOne']) {
      if (!controllerPermissions[action]) {
        throw new Error(`Public ${action} permission for api::${api} is unavailable.`)
      }
      controllerPermissions[action].enabled = true
    }
  }

  await roleService.updateRole(publicRole.id, { permissions })
}

async function seedDemoUsers(strapi) {
  if (process.env.DEMO_ACCOUNTS_ENABLED !== 'true') return

  if (process.env.NODE_ENV !== 'development') {
    throw new Error('Demo accounts can only be seeded when NODE_ENV=development.')
  }

  const accounts = [
    {
      username: 'demo-member',
      email: process.env.DEMO_MEMBER_EMAIL || 'demo.member@example.test',
      password: process.env.DEMO_MEMBER_PASSWORD,
      role: { name: 'Authenticated', type: 'authenticated' },
    },
    {
      username: 'demo-editor',
      email: process.env.DEMO_EDITOR_EMAIL || 'demo.editor@example.test',
      password: process.env.DEMO_EDITOR_PASSWORD,
      role: { name: 'Demo Editor', type: 'doma-demo-editor' },
    },
    {
      username: 'demo-api-admin',
      email: process.env.DEMO_API_ADMIN_EMAIL || 'demo.api-admin@example.test',
      password: process.env.DEMO_API_ADMIN_PASSWORD,
      role: { name: 'Demo API Admin', type: 'doma-demo-api-admin' },
    },
  ]

  const emails = accounts.map(({ email }) => email.toLowerCase())
  if (new Set(emails).size !== emails.length) {
    throw new Error('Each demo account must use a unique email address.')
  }

  for (const account of accounts) {
    if (!account.password || account.password.length < 12) {
      throw new Error(`Set a unique password of at least 12 characters for ${account.username}.`)
    }

    let role = await strapi.query('plugin::users-permissions.role').findOne({
      where: { type: account.role.type },
    })

    if (!role && account.role.type !== 'authenticated') {
      await strapi.plugin('users-permissions').service('role').createRole({
        ...account.role,
        description: 'Local-only demo role with scoped content API permissions.',
        permissions: {},
      })
      role = await strapi.query('plugin::users-permissions.role').findOne({
        where: { type: account.role.type },
      })
    }

    if (!role) {
      throw new Error(`Required Strapi role "${account.role.name}" was not found.`)
    }

    if (account.role.type !== 'authenticated') {
      const roleService = strapi.plugin('users-permissions').service('role')
      const demoRole = await roleService.findOne(role.id)
      const profilePermission = demoRole.permissions['plugin::users-permissions']?.controllers?.user?.me
      const contentActions = DEMO_CONTENT_ROLES.includes(account.role.type) ? DEMO_CONTENT_ACTIONS : []

      if (!profilePermission) {
        throw new Error(`The profile permission for ${account.username} is unavailable.`)
      }

      profilePermission.enabled = true

      for (const api of PUBLIC_CONTENT_APIS) {
        const controllerPermissions = demoRole.permissions[`api::${api}`]?.controllers?.[api]
        if (!controllerPermissions) {
          throw new Error(`Demo permissions for api::${api} are unavailable.`)
        }

        for (const action of contentActions) {
          if (!controllerPermissions[action]) {
            throw new Error(`Demo ${action} permission for api::${api} is unavailable.`)
          }
          controllerPermissions[action].enabled = true
        }
      }

      await roleService.updateRole(role.id, { permissions: demoRole.permissions })
    }

    const existingByEmail = await strapi.query('plugin::users-permissions.user').findOne({
      where: { email: account.email.toLowerCase() },
      populate: ['role'],
    })

    if (existingByEmail) {
      if (existingByEmail.username !== account.username || existingByEmail.role?.id !== role.id) {
        throw new Error(`Email for ${account.username} is already assigned to a different account or role.`)
      }
      strapi.log.info(`Demo account ${account.username} already exists; leaving it unchanged.`)
      continue
    }

    const existingByUsername = await strapi.query('plugin::users-permissions.user').findOne({
      where: { username: account.username },
      populate: ['role'],
    })

    if (existingByUsername) {
      if (existingByUsername.role?.id !== role.id) {
        throw new Error(`Username "${account.username}" is already assigned to another role.`)
      }
      strapi.log.info(`Demo account ${account.username} already exists under a different email; leaving it unchanged.`)
      continue
    }

    await strapi.plugin('users-permissions').service('user').add({
      username: account.username,
      email: account.email.toLowerCase(),
      password: account.password,
      provider: 'local',
      confirmed: true,
      blocked: false,
      role: role.id,
    })

    strapi.log.info(`Created local demo account ${account.username} with role ${account.role.name}.`)
  }

  const demoAdminAccount = accounts.find(({ username }) => username === 'demo-api-admin')
  if (!demoAdminAccount) {
    throw new Error('The local demo API admin account is not configured.')
  }

  await seedDemoCmsAdmin(strapi, demoAdminAccount)
}

async function seedDemoCmsAdmin(strapi, account) {
  const email = account.email.toLowerCase()
  const memberQuery = strapi.query('plugin::users-permissions.user')
  const member = await memberQuery.findOne({
    where: { username: account.username },
  }) || await memberQuery.findOne({ where: { email } })

  if (!member) {
    throw new Error('The local demo API admin Doma account was not found.')
  }

  const adminUserService = strapi.admin.services.user
  const superAdminRole = await strapi.admin.services.role.getSuperAdmin()
  if (!superAdminRole) {
    throw new Error('The Strapi Super Admin role was not found.')
  }

  let adminUser = member.cms_admin_user_id
    ? await strapi.query('admin::user').findOne({
        where: { id: member.cms_admin_user_id },
        populate: ['roles'],
      })
    : await adminUserService.findOneByEmail(email, ['roles'])
  if (adminUser && !adminUser.roles?.some((role) => role.id === superAdminRole.id)) {
    throw new Error('The local demo API admin already exists without the Super Admin role.')
  }

  if (!adminUser) {
    adminUser = await adminUserService.create({
      firstname: 'Demo',
      lastname: 'Super Admin',
      username: account.username,
      email,
      password: account.password,
      isActive: true,
      roles: [superAdminRole.id],
    })
    strapi.log.info('Provisioned the local demo CMS Super Admin account.')
  }

  if (member.cms_access !== true || member.cms_admin_user_id !== adminUser.id) {
    await strapi.query('plugin::users-permissions.user').update({
      where: { id: member.id },
      data: { cms_access: true, cms_admin_user_id: adminUser.id },
    })
  }
}

async function enableSubmissionPermissions(strapi) {
  const roleService = strapi.plugin('users-permissions').service('role')

  // Actions granted per role type:
  //   authenticated  → create (submit) + find/findOne their own submissions
  //   editor / admin → find, findOne, update (review workflow)
  const roleActions = {
    public:                ['create'],
    authenticated:         ['find', 'findOne', 'create'],
    'doma-demo-editor':    ['find', 'findOne', 'update'],
    'doma-demo-api-admin': ['find', 'findOne', 'update'],
  }

  for (const [roleType, actions] of Object.entries(roleActions)) {
    const role = await strapi.query('plugin::users-permissions.role').findOne({
      where: { type: roleType },
    })
    if (!role) continue

    const roleDetails = await roleService.findOne(role.id)
    const controllers = roleDetails.permissions['api::submission']?.controllers?.submission
    if (!controllers) {
      strapi.log.warn(`[Bootstrap] Submission permissions not available for role "${roleType}" — skipping.`)
      continue
    }

    for (const action of actions) {
      if (controllers[action]) controllers[action].enabled = true
    }
    await roleService.updateRole(role.id, { permissions: roleDetails.permissions })
    strapi.log.info(`[Bootstrap] Enabled submission permissions (${actions.join(', ')}) for role "${roleType}".`)
  }
}

async function enableNotificationPermissions(strapi) {
  const roleService = strapi.plugin('users-permissions').service('role')
  for (const roleType of ['authenticated', 'doma-demo-editor', 'doma-demo-api-admin']) {
    const role = await strapi.query('plugin::users-permissions.role').findOne({
      where: { type: roleType },
    })
    if (!role) continue

    const roleDetails = await roleService.findOne(role.id)
    const controllers = roleDetails.permissions['api::notification']?.controllers?.notification
    if (!controllers) {
      strapi.log.warn(`[Bootstrap] Notification permissions not available for role "${roleType}" — skipping.`)
      continue
    }

    for (const action of ['find', 'findOne', 'update']) {
      if (controllers[action]) controllers[action].enabled = true
    }
    await roleService.updateRole(role.id, { permissions: roleDetails.permissions })
  }
}

async function configureMemberRegistration(strapi) {
  const pluginStore = strapi.store({ type: 'plugin', name: 'users-permissions' })
  const advanced = await pluginStore.get({ key: 'advanced' }) || {}

  await pluginStore.set({
    key: 'advanced',
    value: {
      ...advanced,
      allow_register: false,
      default_role: 'authenticated',
      email_confirmation: false,
      unique_email: true,
    },
  })

  const roleService = strapi.plugin('users-permissions').service('role')
  for (const roleType of ['authenticated', 'doma-demo-editor', 'doma-demo-api-admin']) {
    const role = await strapi.query('plugin::users-permissions.role').findOne({
      where: { type: roleType },
    })
    if (!role) continue

    const roleDetails = await roleService.findOne(role.id)
    const profilePermission = roleDetails.permissions['api::profile']?.controllers?.profile?.update
    if (!profilePermission) {
      throw new Error(`The profile-update permission for "${roleType}" is unavailable.`)
    }
    profilePermission.enabled = true
    await roleService.updateRole(role.id, { permissions: roleDetails.permissions })
  }
}

async function configurePasswordReset(strapi) {
  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000'
  const pluginStore = strapi.store({ type: 'plugin', name: 'users-permissions' })
  const advanced = await pluginStore.get({ key: 'advanced' }) || {}
  const email = await pluginStore.get({ key: 'email' }) || {}

  await pluginStore.set({
    key: 'advanced',
    value: {
      ...advanced,
      email_reset_password: `${frontendUrl.replace(/\/$/, '')}/reset-password`,
    },
  })

  if (email.reset_password?.options) {
    await pluginStore.set({
      key: 'email',
      value: {
        ...email,
        reset_password: {
          ...email.reset_password,
          options: {
            ...email.reset_password.options,
            message: email.reset_password.options.message ||
              '<p>Reset your password with this link:</p><p><a href="${URL}?code=${TOKEN}">Reset password</a></p>',
            from: email.reset_password.options.from || {
              name: process.env.SENDGRID_FROM_NAME || 'Doma Community Platform',
              email: process.env.SENDGRID_FROM_EMAIL || 'no-reply@domacommunity.org',
            },
          },
        },
      },
    })
  }
}

module.exports = {
  /**
   * An asynchronous register function that runs before
   * your application gets registered.
   */
  register(/*{ strapi }*/) {},

  /**
   * An asynchronous bootstrap function that runs before
   * your application gets started.
   */
  async bootstrap({ strapi }) {
    await enablePublicReadAccess(strapi)
    await seedDemoUsers(strapi)
    await enableSubmissionPermissions(strapi)
    await enableNotificationPermissions(strapi)
    await configureMemberRegistration(strapi)
    await configurePasswordReset(strapi)
  },
}

'use strict'

module.exports = {
  routes: [
    {
      method: 'PUT',
      path: '/profile/me',
      handler: 'profile.update',
      config: { auth: { scope: [] } },
    },
  ],
}

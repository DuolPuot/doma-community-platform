'use strict'

module.exports = (plugin) => {
  Object.assign(plugin.contentTypes.user.schema.attributes, {
    first_name: {
      type: 'string',
      maxLength: 80,
    },
    last_name: {
      type: 'string',
      maxLength: 80,
    },
    job_title: {
      type: 'string',
      maxLength: 120,
    },
    cms_access: {
      type: 'boolean',
      default: false,
    },
    cms_admin_user_id: {
      type: 'integer',
      private: true,
      configurable: false,
      unique: true,
    },
  })

  return plugin
}

'use strict'
const { writeAuditLog } = require('../../../../utils/audit')

/**
 * Story lifecycle hooks.
 *
 * NOTE: Hard deletion is handled by the story controller's `delete` override,
 * which performs a soft-delete (sets publishedAt to null) and writes the audit
 * log instead of actually removing the record. The beforeDelete hook is NOT
 * used here because the controller intercepts the request before Strapi's
 * internal delete path runs, so having both would double-execute the
 * soft-delete and throw a spurious error to the API caller.
 */
module.exports = {
  async afterCreate(event) {
    await writeAuditLog('create', 'story', event.result.id, null, event.result)
  },
  async afterUpdate(event) {
    await writeAuditLog('update', 'story', event.result.id, event.params.data, event.result)
  },
}

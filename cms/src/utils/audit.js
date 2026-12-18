'use strict'

/**
 * Write an entry to the audit_log table.
 * Called from lifecycle hooks after mutations.
 */
async function writeAuditLog(action, contentType, contentId, before, after) {
  try {
    await strapi.db.query('api::audit-log.audit-log').create({
      data: {
        action,
        content_type: contentType,
        content_id: String(contentId),
        detail: JSON.stringify({ before, after }),
        performed_at: new Date().toISOString(),
      },
    })
  } catch (err) {
    strapi.log.error('[AuditLog] Failed to write audit entry:', err)
  }
}

module.exports = { writeAuditLog }

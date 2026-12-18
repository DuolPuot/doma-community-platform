'use strict'

const { createCoreRouter } = require('@strapi/strapi').factories

/**
 * Submission routes.
 * Uses the core router to generate standard CRUD routes.
 * Public read-access is off by default; permissions are set in the bootstrap.
 */
module.exports = createCoreRouter('api::submission.submission')

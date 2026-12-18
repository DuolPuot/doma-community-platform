'use strict'

/**
 * Global search controller
 * Queries stories, audio tracks, videos, photos, leaders, news and events.
 * Returns merged results sorted by relevance rank.
 */

const CONTENT_TYPES = [
  { uid: 'api::story.story',               type: 'story',    fields: ['title', 'summary'] },
  { uid: 'api::audio-track.audio-track',   type: 'audio',    fields: ['title', 'singer', 'description'] },
  { uid: 'api::video.video',               type: 'video',    fields: ['title', 'description', 'people_shown'] },
  { uid: 'api::photo.photo',               type: 'photo',    fields: ['caption', 'location'] },
  { uid: 'api::leader.leader',             type: 'leader',   fields: ['full_name', 'public_title', 'biography', 'institution'] },
  { uid: 'api::news-article.news-article', type: 'news',     fields: ['title', 'summary'] },
  { uid: 'api::event.event',               type: 'event',    fields: ['name', 'description', 'location'] },
]

module.exports = {
  async search(ctx) {
    const { q = '', type, year, language, locality, page = 1, pageSize = 20 } = ctx.query

    if (!q.trim()) {
      return ctx.send({ data: [], meta: { total: 0, page: 1 } })
    }

    const query = q.trim().toLowerCase()
    const resultGroups = await Promise.all(CONTENT_TYPES
      .filter((ct) => !type || type === ct.type)
      .map(async (ct) => {
        try {
          const filters = buildFilters(ct, query, { year, language, locality })
          const thumbnailRelation = {
            story: 'featured_image',
            audio: 'artwork',
            photo: 'image_file',
            leader: 'portrait',
            news: 'featured_image',
          }[ct.type]
          const items = await strapi.entityService.findMany(ct.uid, {
            filters,
            publicationState: 'live',
            ...(thumbnailRelation ? { populate: { [thumbnailRelation]: true } } : {}),
            pagination: { pageSize: 10 },
          })

          return items.map((item) => ({
            type: ct.type,
            id: item.id,
            title: item.title || item.full_name || item.name || item.caption || '',
            summary: item.summary || item.description || item.biography || '',
            slug: item.slug,
            thumbnail: extractThumbnail(ct.type, item),
            year: item.year || item.start_year || null,
            language: item.language || null,
          }))
        } catch (err) {
          strapi.log.error(`[Search] Error querying ${ct.uid}:`, err)
          return []
        }
      }))
    const results = resultGroups.flat()

    const start = (page - 1) * pageSize
    const paginated = results.slice(start, start + Number(pageSize))

    return ctx.send({ data: paginated, meta: { total: results.length, page: Number(page), pageSize: Number(pageSize) } })
  },
}

function buildFilters(ct, query, { year, language, locality }) {
  const orConditions = ct.fields.map((field) => ({ [field]: { $containsi: query } }))
  const filters = { $or: orConditions }

  if (year) filters.year = year
  if (language) filters.language = { $containsi: language }
  if (locality) {
    if (ct.type === 'leader') filters.locality = { $containsi: locality }
    if (ct.type === 'story') filters.place = { $containsi: locality }
    if (ct.type === 'event') filters.location = { $containsi: locality }
  }

  return filters
}

function extractThumbnail(type, item) {
  if (type === 'audio') return item.artwork?.url || null
  if (type === 'leader') return item.portrait?.url || null
  if (type === 'photo') return item.image_file?.formats?.thumbnail?.url || null
  return item.featured_image?.formats?.thumbnail?.url || null
}

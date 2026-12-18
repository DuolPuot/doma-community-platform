'use strict'

const axios = require('axios')

const BASE_URL = 'https://nec.gov.ss/en'
const SSBC_URL = 'https://www.ssbc.gov.ss'
const DEVELOPMENT_SOURCES = [
  { name: 'Office of the President', url: 'https://www.op.gov.ss/' },
  { name: 'SSBC News', url: 'https://www.ssbc.gov.ss/' },
  { name: 'SSBC YouTube', url: 'https://www.youtube.com/@ssbcofficial' },
  { name: 'MICTPS Leadership', url: 'https://mictps.gov.ss/about-us/leadership/' },
  { name: 'SPLM Secretary General', url: 'https://splm.ss/secretary-general' },
  { name: 'Upper Nile State Governor Facebook', url: 'https://www.facebook.com/search/pages/?q=Office+of+the+Governor+Upper+Nile+State' },
  { name: 'James Koang Chuol Facebook', url: 'https://www.facebook.com/search/people/?q=James+Koang+Chuol' },
  { name: 'SSBC News Facebook', url: 'https://www.facebook.com/search/pages/?q=SSBC+News' },
]
const CACHE_TTL_MS = 10 * 60 * 1000
let newsCache = { expires: 0, items: [] }
let noticeCache = { expires: 0, items: [] }

function decodeHtml(value = '') {
  return value
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&#8217;|&rsquo;/gi, "'")
    .replace(/&#8211;|&ndash;/gi, '-')
    .replace(/&#8212;|&mdash;/gi, '-')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#039;|&apos;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim()
}

async function fetchPage(url) {
  const response = await axios.get(url, {
    timeout: 12000,
    headers: { 'User-Agent': 'GatwechKuethBot/1.0 (+community website)' },
  })
  return response.data
}

function extractMeta(html, property) {
  const pattern = new RegExp(
    `<meta[^>]+(?:property|name)=["']${property}["'][^>]+content=["']([^"']+)["']`,
    'i',
  )
  const reversed = new RegExp(
    `<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${property}["']`,
    'i',
  )
  const match = html.match(pattern) || html.match(reversed)
  return match ? decodeHtml(match[1]) : null
}

async function getLatestNews(limit = 5) {
  if (Date.now() < newsCache.expires) return newsCache.items.slice(0, limit)
  try {
    const html = await fetchPage(`${BASE_URL}/media/news`)
    const urls = []
    const linkPattern = /href=["'](https?:\/\/nec\.gov\.ss\/en\/news\/[^"'?#]+)["']/gi
    let match
    while ((match = linkPattern.exec(html)) && urls.length < 12) {
      const url = match[1]
      if (!urls.includes(url)) urls.push(url)
    }

    const items = []
    for (const url of urls.slice(0, limit)) {
      try {
        const articleHtml = await fetchPage(url)
        items.push({
          title: extractMeta(articleHtml, 'og:title') || 'South Sudan election update',
          summary: extractMeta(articleHtml, 'og:description') || '',
          url,
        })
      } catch (err) {
        items.push({ title: 'South Sudan election update', summary: '', url })
      }
    }

    newsCache = { expires: Date.now() + CACHE_TTL_MS, items }
    return items
  } catch (err) {
    console.warn('[NEC news] Fetch failed:', err.message)
    return newsCache.items.slice(0, limit)
  }
}

async function getLatestAnnouncements(limit = 5) {
  if (Date.now() < noticeCache.expires) return noticeCache.items.slice(0, limit)
  try {
    const html = await fetchPage(`${BASE_URL}/announcements`)
    const blocks = html.match(/<article[\s\S]*?<\/article>|<div[^>]*class=["'][^"']*(?:notice|announcement)[^"']*["'][\s\S]*?<\/div>/gi) || []
    const items = []
    const seen = new Set()
    const linkPattern = /href=["'](https?:\/\/nec\.gov\.ss\/en\/announcements\/[^"'?#]+)["']/gi
    let match
    while ((match = linkPattern.exec(html)) && items.length < limit * 2) {
      const url = match[1]
      if (seen.has(url)) continue
      seen.add(url)
      try {
        const noticeHtml = await fetchPage(url)
        items.push({
          title: extractMeta(noticeHtml, 'og:title') || 'NEC public notice',
          summary: extractMeta(noticeHtml, 'og:description') || '',
          url,
        })
      } catch {
        items.push({ title: 'NEC public notice', summary: '', url })
      }
    }

    for (const block of blocks) {
      if (items.length >= limit) break
      const link = block.match(/href=["'](https?:\/\/nec\.gov\.ss\/en\/announcements\/[^"'?#]+)["']/i)
      if (!link || seen.has(link[1])) continue
      seen.add(link[1])
      const heading = block.match(/<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/i)
      const paragraph = block.match(/<p[^>]*>([\s\S]*?)<\/p>/i)
      items.push({
        title: heading ? decodeHtml(heading[1]) : 'NEC public notice',
        summary: paragraph ? decodeHtml(paragraph[1]).slice(0, 260) : '',
        url: link[1],
      })
    }

    noticeCache = { expires: Date.now() + CACHE_TTL_MS, items }
    return items.slice(0, limit)
  } catch (err) {
    console.warn('[NEC announcements] Fetch failed:', err.message)
    return noticeCache.items.slice(0, limit)
  }
}

async function formatLatestNews(limit = 3) {
  const items = await getLatestNews(limit)
  if (!items.length) return null
  const lines = items.map((item, index) =>
    `${index + 1}. *${item.title}*\n${item.summary ? item.summary.slice(0, 220) + '\n' : ''}${item.url}`,
  )
  return `Official NEC latest news:\n\n${lines.join('\n\n')}\n\nSource: https://nec.gov.ss/en/media/news`
}

async function formatLatestAnnouncements(limit = 3) {
  const items = await getLatestAnnouncements(limit)
  if (!items.length) return null
  const lines = items.map((item, index) =>
    `${index + 1}. *${item.title}*\n${item.summary ? item.summary + '\n' : ''}${item.url}`,
  )
  return `Latest official NEC announcements:\n\n${lines.join('\n\n')}\n\nSource: https://nec.gov.ss/en/announcements`
}

async function getSsbcLatestNews(limit = 5) {
  try {
    const html = await fetchPage(SSBC_URL)
    const items = []
    const seen = new Set()
    const pattern = /href=["'](news-detail\.php\?cat=news&id=\d+)["'][^>]*>([\s\S]*?)<\/a>|href=["'](https?:\/\/www\.ssbc\.gov\.ss\/news-detail\.php\?[^"' ]+)["']/gi
    let match
    while ((match = pattern.exec(html)) && items.length < limit) {
      const relative = match[1]
      const url = relative ? `${SSBC_URL}/${relative}` : match[3]
      if (!url || seen.has(url)) continue
      seen.add(url)
      const title = relative
        ? decodeHtml(match[2])
        : 'SSBC national development update'
      items.push({
        title: title && title.length > 8 ? title.slice(0, 180) : 'SSBC national development update',
        summary: '',
        url,
      })
    }
    return items
  } catch (err) {
    console.warn('[SSBC news] Fetch failed:', err.message)
    return []
  }
}

async function formatDevelopmentNews(limit = 5) {
  const items = await getSsbcLatestNews(limit)
  if (!items.length) {
    return `I could not reach the latest SSBC news feed right now.\nOfficial sources:\n${DEVELOPMENT_SOURCES.slice(0, 6).map((item) => `• ${item.name}: ${item.url}`).join('\n')}`
  }
  return `Latest South Sudan development news from SSBC:\n\n` +
    items.map((item, index) => `${index + 1}. *${item.title}*\n${item.url}`).join('\n\n') +
    `\n\nSource: ${SSBC_URL}`
}

function getDevelopmentSources() {
  return DEVELOPMENT_SOURCES
}

module.exports = {
  getLatestNews,
  getLatestAnnouncements,
  formatLatestNews,
  formatLatestAnnouncements,
  getSsbcLatestNews,
  formatDevelopmentNews,
  getDevelopmentSources,
}

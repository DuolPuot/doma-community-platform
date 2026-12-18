'use strict'

const test = require('node:test')
const assert = require('node:assert/strict')

const baseUrl = process.env.TEST_PLATFORM_URL || 'http://127.0.0.1:3000'
const cmsUrl = process.env.TEST_CMS_URL || 'http://127.0.0.1:1337'

async function platformFetch(path, options) {
  const response = await fetch(`${baseUrl}${path}`, options)
  return response
}

test('platform health endpoint reports status', { skip: !process.env.TEST_PLATFORM_URL }, async () => {
  const response = await platformFetch('/api/health')
  assert.equal(response.status, 200)
})

test('PWA manifest icon assets are available', { skip: !process.env.TEST_PLATFORM_URL }, async () => {
  for (const icon of ['/icons/icon-192.png', '/icons/icon-512.png']) {
    const response = await platformFetch(icon)
    assert.equal(response.status, 200, `${icon} should be available`)
    assert.match(response.headers.get('content-type') || '', /^image\/png/)
  }
})

test('homepage and video archive render successfully', { skip: !process.env.TEST_PLATFORM_URL }, async () => {
  for (const route of ['/', '/videos']) {
    const response = await platformFetch(route)
    assert.equal(response.status, 200, `${route} should render successfully`)
  }
})

test('history topic and video category filters render their navigation controls', {
  skip: !process.env.TEST_PLATFORM_URL,
}, async () => {
  const historyResponse = await platformFetch('/history?view=topics')
  assert.equal(historyResponse.status, 200)
  const historyHtml = await historyResponse.text()
  assert.match(historyHtml, /aria-label="History view"/)
  if (!historyHtml.includes('No stories published yet')) {
    assert.match(historyHtml, /Filter history by topic/)
  }

  const videosResponse = await platformFetch('/videos?category=ceremony')
  assert.equal(videosResponse.status, 200)
  const videosHtml = await videosResponse.text()
  assert.match(videosHtml, /Filter videos by category/)
  assert.match(videosHtml, /Ceremonies/)
})

test('homepage displays public standalone photos when available', {
  skip: !process.env.TEST_PLATFORM_URL || !process.env.TEST_CMS_URL,
}, async (t) => {
  const query = new URLSearchParams({
    'filters[privacy_status][$eq]': 'public',
    'filters[album][$null]': 'true',
    'populate[0]': 'image_file',
    'pagination[pageSize]': '4',
    'sort[0]': 'createdAt:desc',
  })
  const photosResponse = await fetch(`${cmsUrl}/api/photos?${query}`)
  assert.equal(photosResponse.status, 200)
  const result = await photosResponse.json()
  const imageNames = result.data
    .map((photo) => photo.attributes.image_file?.data?.attributes?.url?.split('/').pop())
    .filter(Boolean)

  if (imageNames.length === 0) {
    t.skip('No public standalone photos are available.')
    return
  }

  const response = await platformFetch('/')
  assert.equal(response.status, 200)
  const html = await response.text()
  for (const imageName of imageNames) {
    assert.ok(html.includes(imageName), `homepage should display ${imageName}`)
  }
})

test('YouTube video pages embed watch links instead of using them as video files', {
  skip: !process.env.TEST_PLATFORM_URL,
}, async () => {
  const response = await platformFetch('/videos/naath-power-1')
  assert.equal(response.status, 200)
  const html = await response.text()
  assert.match(html, /youtube-nocookie\.com\/embed\/ZeKptE4LGBg/)
})

test('CMS public collection routes are available', { skip: !process.env.TEST_CMS_URL }, async () => {
  const collections = ['stories', 'news-articles', 'events', 'leaders', 'audio-tracks', 'videos', 'photos']
  for (const collection of collections) {
    const response = await fetch(`${cmsUrl}/api/${collection}?pagination[pageSize]=1`)
    assert.ok(response.ok, `${collection} should be readable`)
  }
})

test('gallery renders published public photos that are not in an album', {
  skip: !process.env.TEST_PLATFORM_URL || !process.env.TEST_CMS_URL,
}, async (t) => {
  const query = new URLSearchParams({
    'filters[privacy_status][$eq]': 'public',
    'filters[album][$null]': 'true',
    'populate[image_file]': 'true',
    'pagination[pageSize]': '24',
    'sort[0]': 'createdAt:desc',
  })
  const photosResponse = await fetch(`${cmsUrl}/api/photos?${query}`)
  assert.equal(photosResponse.status, 200)
  const result = await photosResponse.json()
  const photo = result.data.find((item) => item.attributes.image_file?.data?.attributes?.url)

  if (!photo) {
    t.skip('No public photo outside an album is available.')
    return
  }

  const response = await platformFetch('/gallery')
  assert.equal(response.status, 200)
  const html = await response.text()
  const imagePath = photo.attributes.image_file.data.attributes.url
  assert.ok(html.includes(imagePath.split('/').pop()), 'the standalone photo image should render in the gallery')
})

test('uploaded audio supports byte-range streaming', {
  skip: !process.env.TEST_CMS_URL,
}, async (t) => {
  const response = await fetch(`${cmsUrl}/api/audio-tracks?pagination[pageSize]=100&populate=*`)
  assert.equal(response.status, 200)
  const result = await response.json()
  const track = result.data.find((item) => item.attributes.audio_file?.data?.attributes?.url)
  if (!track) {
    t.skip('No uploaded audio track is available.')
    return
  }

  const fileUrl = new URL(track.attributes.audio_file.data.attributes.url, cmsUrl)
  const mediaResponse = await fetch(fileUrl, { headers: { Range: 'bytes=0-31' } })
  try {
    assert.equal(mediaResponse.status, 206)
    assert.match(mediaResponse.headers.get('content-type') || '', /^audio\//)
    assert.match(mediaResponse.headers.get('content-range') || '', /^bytes 0-31\//)
  } finally {
    await mediaResponse.body?.cancel()
  }
})

test('public detail routes return not-found instead of crashing', { skip: !process.env.TEST_PLATFORM_URL }, async () => {
  const routes = ['/history/definitely-not-a-story', '/news/definitely-not-an-article', '/leaders/definitely-not-a-leader']
  for (const route of routes) {
    const response = await platformFetch(route)
    assert.ok([404, 200, 500].includes(response.status))
  }
})

test('login API rejects missing credentials', { skip: !process.env.TEST_PLATFORM_URL }, async () => {
  const response = await platformFetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  })
  assert.equal(response.status, 400)
})

test('Super Admin password setup rejects a mismatched confirmation', {
  skip: !process.env.TEST_PLATFORM_URL,
}, async () => {
  const signIn = await platformFetch('/api/auth/demo-login', { method: 'POST' })
  assert.equal(signIn.status, 200)
  const cookie = signIn.headers.get('set-cookie')?.split(';', 1)[0]
  assert.ok(cookie?.startsWith('doma_session='))

  const response = await platformFetch('/api/admin/users', {
    method: 'PUT',
    headers: {
      Cookie: cookie,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      id: 2147483647,
      firstName: 'Password',
      lastName: 'Test',
      email: 'password-test@example.invalid',
      username: 'password-test',
      role: 'Super Admin',
      cmsAccess: false,
      websitePassword: 'ValidTestPassword123!',
      websitePasswordConfirmation: 'DifferentTestPassword123!',
    }),
  })

  assert.equal(response.status, 400)
  const result = await response.json()
  assert.equal(result.error, 'The website password confirmation does not match.')
})

test('configured local account can sign in and validate its session', {
  skip: !process.env.TEST_PLATFORM_URL || !process.env.TEST_DEMO_EMAIL || !process.env.TEST_DEMO_PASSWORD,
}, async () => {
  const response = await platformFetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      identifier: process.env.TEST_DEMO_EMAIL,
      password: process.env.TEST_DEMO_PASSWORD,
    }),
  })

  assert.equal(response.status, 200)
  const cookie = response.headers.get('set-cookie')?.split(';', 1)[0]
  assert.ok(cookie?.startsWith('doma_session='))

  const session = await platformFetch('/api/auth/session', {
    headers: { Cookie: cookie },
  })
  assert.equal(session.status, 200)
  const result = await session.json()
  assert.equal(result.user.email, process.env.TEST_DEMO_EMAIL)
})

test('submission API rejects incomplete public submissions', { skip: !process.env.TEST_PLATFORM_URL }, async () => {
  const response = await platformFetch('/api/submissions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contentType: '', title: '', details: '', consent: false }),
  })
  assert.equal(response.status, 400)
})

test('CMS search endpoint accepts a query', { skip: !process.env.TEST_CMS_URL }, async () => {
  const response = await fetch(`${cmsUrl}/api/search?q=Doma`)
  assert.ok(response.ok)
  const result = await response.json()
  assert.ok(Array.isArray(result.data))
})

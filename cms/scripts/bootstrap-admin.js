#!/usr/bin/env node
/**
 * bootstrap-admin.js
 * Creates the first Strapi superadmin on a fresh production database.
 *
 * Usage:
 *   ADMIN_EMAIL=you@example.com ADMIN_PASSWORD=YourStrongPass123 node scripts/bootstrap-admin.js
 *
 * Run ONCE after first deploy. The script exits safely if an admin already exists.
 */
'use strict'
require('dotenv').config()
const http  = require('http')
const https = require('https')

const BASE_URL = process.env.CMS_BOOTSTRAP_URL || `http://localhost:${process.env.PORT || 1337}`
const EMAIL    = process.env.ADMIN_EMAIL
const PASSWORD = process.env.ADMIN_PASSWORD
const FIRSTNAME = process.env.ADMIN_FIRSTNAME || 'Doma'
const LASTNAME  = process.env.ADMIN_LASTNAME  || 'Super Admin'

if (!EMAIL || !PASSWORD) {
  console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD environment variables.')
  process.exit(1)
}

function post(path, body) {
  return new Promise((resolve, reject) => {
    const url     = new URL(path, BASE_URL)
    const data    = JSON.stringify(body)
    const lib     = url.protocol === 'https:' ? https : http
    const options = {
      hostname: url.hostname,
      port:     url.port || (url.protocol === 'https:' ? 443 : 80),
      path:     url.pathname,
      method:   'POST',
      headers:  { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) },
    }
    const req = lib.request(options, (res) => {
      let raw = ''
      res.on('data', (chunk) => { raw += chunk })
      res.on('end', () => resolve({ status: res.statusCode, body: JSON.parse(raw || '{}') }))
    })
    req.on('error', reject)
    req.write(data)
    req.end()
  })
}

async function run() {
  console.log(`Connecting to Strapi at ${BASE_URL}...`)

  // Try to register the first admin
  const res = await post('/admin/register-admin', {
    firstname: FIRSTNAME,
    lastname:  LASTNAME,
    email:     EMAIL,
    password:  PASSWORD,
  })

  if (res.status === 201) {
    console.log(`✅ Admin account created: ${EMAIL}`)
    return
  }

  if (res.status === 400 && JSON.stringify(res.body).includes('already')) {
    console.log(`ℹ️  Admin already exists. No action needed.`)
    return
  }

  console.error('Failed:', res.status, JSON.stringify(res.body))
  process.exit(1)
}

run().catch((err) => { console.error(err.message); process.exit(1) })

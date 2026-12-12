#!/usr/bin/env node
/**
 * Prepares a Cloudflare account for the Linno V3 site, so GitHub Actions can deploy it
 * with only three secrets. Safe to run on every deploy.
 *
 *   node scripts/cf-setup.mjs check     # is the account configured? (writes ready=true|false)
 *   node scripts/cf-setup.mjs prepare   # find or create D1 + R2, work out URLs and secrets
 *   node scripts/cf-setup.mjs secrets   # store the secrets on the CMS and cron Workers
 *
 * Reads: CLOUDFLARE_API_TOKEN, CLOUDFLARE_ACCOUNT_ID, LINNO_V3_SECRET,
 *        optional LINNO_V3_GITHUB_TOKEN, LINNO_V3_CMS_URL, LINNO_V3_SITE_URL.
 */
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DB_NAME = 'linno-website'
const BUCKET = 'linno-website-media'

const token = process.env.CLOUDFLARE_API_TOKEN
const account = process.env.CLOUDFLARE_ACCOUNT_ID
const master = process.env.LINNO_V3_SECRET

const out = (key, value) => {
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `${key}=${value}\n`)
}
const env = (key, value, secret = false) => {
  if (secret) console.log(`::add-mask::${value}`)
  if (process.env.GITHUB_ENV) fs.appendFileSync(process.env.GITHUB_ENV, `${key}=${value}\n`)
  process.env[key] = value
}
// Stable secrets derived from one master secret, so nobody has to manage four of them.
const derive = (label) => crypto.createHmac('sha256', master).update(`linno-v3:${label}`).digest('hex')

async function cf(method, url, body) {
  const res = await fetch(`${process.env.CF_API_URL || 'https://api.cloudflare.com/client/v4'}/accounts/${account}${url}`, {
    method,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  })
  const json = await res.json().catch(() => ({}))
  if (!res.ok || json.success === false) {
    const msg = (json.errors || []).map((e) => `${e.code}: ${e.message}`).join('; ') || res.statusText
    const err = new Error(`${method} ${url} failed (${res.status}) ${msg}`)
    err.status = res.status
    err.errors = json.errors || []
    throw err
  }
  return json.result
}

function patch(file, pairs) {
  const full = path.join(root, file)
  let text = fs.readFileSync(full, 'utf8')
  for (const [re, value] of pairs) text = text.replace(re, value)
  fs.writeFileSync(full, text)
}

async function check() {
  const missing = [
    !token && 'LINNO_V3_CF_TOKEN',
    !account && 'LINNO_V3_CF_ACCOUNT_ID',
    !master && 'LINNO_V3_SECRET',
  ].filter(Boolean)
  if (missing.length) {
    console.log(`::notice::Linno V3 deploy skipped. Add these repository secrets to turn it on: ${missing.join(', ')}`)
    out('ready', 'false')
    return
  }
  out('ready', 'true')
}

async function prepare() {
  // D1 database
  const dbs = await cf('GET', `/d1/database?name=${DB_NAME}`)
  let db = dbs.find((d) => d.name === DB_NAME)
  if (!db) {
    console.log(`Creating D1 database ${DB_NAME}…`)
    db = await cf('POST', '/d1/database', { name: DB_NAME })
  }
  const dbId = db.uuid || db.id
  console.log(`D1 database: ${DB_NAME} (${dbId})`)

  // R2 bucket
  try {
    await cf('GET', `/r2/buckets/${BUCKET}`)
    console.log(`R2 bucket: ${BUCKET}`)
  } catch (e) {
    if (e.errors.some((x) => x.code === 10042)) {
      throw new Error(
        'R2 is not turned on for this Cloudflare account yet. Open R2 in the Cloudflare dashboard once and ' +
          'turn it on (the free plan includes 10 GB), then run this workflow again.',
      )
    }
    if (e.status !== 404) throw e
    console.log(`Creating R2 bucket ${BUCKET}…`)
    await cf('POST', '/r2/buckets', { name: BUCKET })
  }

  // workers.dev address
  let sub
  try {
    sub = (await cf('GET', '/workers/subdomain')).subdomain
  } catch {
    sub = null
  }
  if (!sub && !(process.env.LINNO_V3_CMS_URL && process.env.LINNO_V3_SITE_URL)) {
    throw new Error(
      'This account has no workers.dev address yet. Open Workers & Pages in the Cloudflare dashboard once ' +
        'so Cloudflare creates it, then run this workflow again.',
    )
  }
  const cmsUrl = (process.env.LINNO_V3_CMS_URL || `https://linno-cms.${sub}.workers.dev`).replace(/\/$/, '')
  const siteUrl = (process.env.LINNO_V3_SITE_URL || `https://linno-site.${sub}.workers.dev`).replace(/\/$/, '')

  env('NEXT_PUBLIC_SERVER_URL', cmsUrl)
  env('NEXT_PUBLIC_CMS_URL', cmsUrl)
  env('PUBLIC_SITE_URL', siteUrl)
  env('PAYLOAD_SECRET', derive('payload'), true)
  env('PREVIEW_SECRET', derive('preview'), true)
  env('CRON_SECRET', derive('cron'), true)

  patch('wrangler.jsonc', [
    [/"database_id":\s*"[^"]*"/, `"database_id": "${dbId}"`],
    [/"PUBLIC_SITE_URL":\s*"[^"]*"/, `"PUBLIC_SITE_URL": "${siteUrl}"`],
  ])
  patch('cron/wrangler.jsonc', [[/"CMS_URL":\s*"[^"]*"/, `"CMS_URL": "${cmsUrl}"`]])

  console.log(`CMS:  ${cmsUrl}/admin`)
  console.log(`Site: ${siteUrl}`)
  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(
      process.env.GITHUB_STEP_SUMMARY,
      `### Linno V3\n\n- Website: ${siteUrl}\n- CMS: ${cmsUrl}/admin\n`,
    )
  }
}

function putSecrets(config, values) {
  const file = path.join(root, `.secrets-${path.basename(path.dirname(path.join(root, config)))}.json`)
  fs.writeFileSync(file, JSON.stringify(values))
  try {
    execFileSync('pnpm', ['exec', 'wrangler', 'secret', 'bulk', file, '--config', config], {
      cwd: root,
      stdio: 'inherit',
    })
  } finally {
    fs.rmSync(file, { force: true })
  }
}

async function secrets() {
  const cms = {
    PAYLOAD_SECRET: process.env.PAYLOAD_SECRET,
    PREVIEW_SECRET: process.env.PREVIEW_SECRET,
    CRON_SECRET: process.env.CRON_SECRET,
  }
  if (process.env.LINNO_V3_GITHUB_TOKEN) cms.GITHUB_TOKEN = process.env.LINNO_V3_GITHUB_TOKEN
  else console.log('::warning::LINNO_V3_GITHUB_TOKEN is not set, so publishing in the CMS will not rebuild the website by itself.')
  putSecrets('wrangler.jsonc', cms)
  putSecrets('cron/wrangler.jsonc', { CRON_SECRET: process.env.CRON_SECRET })
}

const step = process.argv[2]
const steps = { check, prepare, secrets }
if (!steps[step]) {
  console.error('Usage: node scripts/cf-setup.mjs check|prepare|secrets')
  process.exit(1)
}
steps[step]().catch((e) => {
  console.error(`::error::${e.message}`)
  process.exit(1)
})

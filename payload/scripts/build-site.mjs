// Builds the public website as static HTML into ./out, ready for Cloudflare's free static hosting.
// The admin, the API and the preview routes only make sense on the CMS, so they are
// moved aside for the build and put back afterwards.
import { execSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const aside = path.join(root, '.build-aside')
const cmsOnly = ['src/app/(payload)', 'src/app/(frontend)/next']

if (!process.env.NEXT_PUBLIC_CMS_URL) {
  console.error('Set NEXT_PUBLIC_CMS_URL to the CMS address (where forms and photos live).')
  process.exit(1)
}

fs.rmSync(aside, { recursive: true, force: true })
fs.mkdirSync(aside, { recursive: true })
const moved = []
try {
  for (const rel of cmsOnly) {
    const from = path.join(root, rel)
    if (!fs.existsSync(from)) continue
    const to = path.join(aside, rel.replaceAll('/', '__'))
    fs.renameSync(from, to)
    moved.push([from, to])
  }
  execSync('next build --webpack', {
    cwd: root,
    stdio: 'inherit',
    env: { ...process.env, STATIC_EXPORT: '1', NODE_OPTIONS: '--no-deprecation --max-old-space-size=8000' },
  })
  fs.rmSync(path.join(root, 'out'), { recursive: true, force: true })
  fs.renameSync(path.join(root, 'site-build'), path.join(root, 'out'))
  console.log('\nStatic site written to ./out')
} finally {
  for (const [from, to] of moved) fs.renameSync(to, from)
  fs.rmSync(aside, { recursive: true, force: true })
}

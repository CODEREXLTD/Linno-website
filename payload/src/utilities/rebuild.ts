import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
  PayloadRequest,
} from 'payload'

/**
 * The public site is static HTML built by GitHub Actions. When something is published,
 * we update one small file on the site's branch; that push starts the rebuild.
 *
 * GitHub only runs "dispatch" and "schedule" workflows from the repo's default branch,
 * so a commit on our own branch is the way to trigger a build without touching master.
 *
 * Needs GITHUB_TOKEN (fine-grained, Contents: read and write on this repo only),
 * GITHUB_REPO (owner/name) and GITHUB_BRANCH.
 */
const STAMP_PATH = 'payload/content-version.json'

export async function requestRebuild(req: PayloadRequest, reason: string): Promise<void> {
  if (req.context?.skipRebuild) return
  const token = process.env.GITHUB_TOKEN
  const repo = process.env.GITHUB_REPO
  const branch = process.env.GITHUB_BRANCH
  if (!token || !repo || !branch) return

  const base = process.env.GITHUB_API_URL || 'https://api.github.com'
  const api = `${base}/repos/${repo}/contents/${STAMP_PATH}`
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'User-Agent': 'linno-payload',
  }
  try {
    const current = await fetch(`${api}?ref=${encodeURIComponent(branch)}`, { headers })
    const sha = current.ok ? ((await current.json()) as { sha?: string }).sha : undefined
    const body = JSON.stringify({ publishedAt: new Date().toISOString(), reason }, null, 2) + '\n'
    const res = await fetch(api, {
      method: 'PUT',
      headers,
      body: JSON.stringify({
        message: `Publish: ${reason}`,
        content: btoa(unescape(encodeURIComponent(body))),
        branch,
        sha,
      }),
    })
    if (!res.ok) req.payload.logger.warn(`Site rebuild request failed: ${res.status} ${await res.text()}`)
  } catch (err) {
    req.payload.logger.warn(`Site rebuild request failed: ${String(err)}`)
  }
}

const label = (doc: Record<string, unknown>) =>
  String(doc?.title ?? doc?.name ?? doc?.slug ?? doc?.id ?? 'content')

/** Rebuild when a published document changes, or when a published one is unpublished. */
export const rebuildAfterChange: CollectionAfterChangeHook = async ({ doc, previousDoc, req, collection }) => {
  const hasDrafts = Boolean(collection.versions?.drafts)
  // Draft saves and autosaves (?draft=true) never touch the live site.
  const query = (req.query ?? {}) as Record<string, unknown>
  const isDraftSave = String(query.draft) === 'true' || String(query.autosave) === 'true'
  if (hasDrafts && isDraftSave) return doc
  const isPublished = !hasDrafts || doc?._status === 'published'
  const wasUnpublished = hasDrafts && previousDoc?._status === 'published' && doc?._status !== 'published'
  if (isPublished || wasUnpublished) await requestRebuild(req, `${collection.slug} · ${label(doc)}`)
  return doc
}

export const rebuildAfterDelete: CollectionAfterDeleteHook = async ({ doc, req, collection }) => {
  await requestRebuild(req, `deleted ${collection.slug} · ${label(doc)}`)
  return doc
}

export const rebuildAfterGlobalChange: GlobalAfterChangeHook = async ({ doc, req, global }) => {
  if (!global.versions?.drafts || doc?._status === 'published') await requestRebuild(req, global.slug)
  return doc
}

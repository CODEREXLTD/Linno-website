/**
 * Copies every published post from the old WordPress blog into the Journal.
 *
 *   pnpm import:blog                      # imports posts that aren't here yet
 *   WP_IMPORT_UPDATE=1 pnpm import:blog   # also refreshes posts imported before
 *   WP_URL=https://example.com pnpm import:blog
 *
 * Featured and inline images are downloaded into Photos & files, so nothing
 * keeps depending on the old WordPress server. Safe to run more than once.
 */
import config from '@payload-config'
import { convertHTMLToLexical, editorConfigFactory } from '@payloadcms/richtext-lexical'
import { JSDOM } from 'jsdom'
import { getPayload, type Payload } from 'payload'

import type { Post } from '../payload-types'

const WP_URL = (process.env.WP_URL || 'https://getin.coderex.co').replace(/\/$/, '')
const UPDATE = Boolean(process.env.WP_IMPORT_UPDATE)

type WPTerm = { taxonomy: string; name: string; slug: string }
type WPPost = {
  id: number
  slug: string
  date_gmt: string
  link: string
  sticky?: boolean
  title: { rendered: string }
  excerpt: { rendered: string }
  content: { rendered: string }
  author_name?: string
  featured_image?: { source_url?: string }
  _embedded?: {
    author?: { name?: string }[]
    'wp:featuredmedia'?: { source_url?: string; alt_text?: string }[]
    'wp:term'?: WPTerm[][]
  }
}

const context = { skipRebuild: true }

const decode = (html: string) => {
  const dom = new JSDOM(`<!doctype html><body>${html}</body>`)
  return (dom.window.document.body.textContent || '').replace(/\s+/g, ' ').trim()
}

/** Old WordPress categories → Journal categories. */
const mapCategory = (terms: WPTerm[]): Post['category'] => {
  const names = terms.map((t) => `${t.name} ${t.slug}`.toLowerCase()).join(' ')
  if (/wordcamp|event|sponsor|meetup|summit|conference|community/.test(names)) return 'events'
  if (/culture|life|team|people|office|year|review|news|quiz/.test(names)) return 'life'
  if (/engineer|develop|code|tech/.test(names)) return 'engineering'
  if (/growth|market|sales|business|delegat|lead/.test(names)) return 'growth'
  if (/wordpress|woocommerce|plugin|tutorial|how/.test(names)) return 'wordpress'
  if (/product|release|update|feature/.test(names)) return 'product'
  return 'life'
}

async function fetchAllPosts(): Promise<WPPost[]> {
  const all: WPPost[] = []
  for (let page = 1; page < 100; page++) {
    const res = await fetch(`${WP_URL}/wp-json/wp/v2/posts?per_page=50&page=${page}&status=publish&_embed=1`)
    if (res.status === 400) break // past the last page
    if (!res.ok) throw new Error(`WordPress answered ${res.status} for page ${page}`)
    const batch = (await res.json()) as WPPost[]
    all.push(...batch)
    const totalPages = Number(res.headers.get('x-wp-totalpages') || 0)
    if (!batch.length || (totalPages && page >= totalPages)) break
  }
  return all
}

function makeImageImporter(payload: Payload) {
  const cache = new Map<string, number | null>()
  return async (src: string, alt: string): Promise<number | null> => {
    const url = new URL(src, WP_URL).toString()
    if (cache.has(url)) return cache.get(url) ?? null
    try {
      const res = await fetch(url)
      if (!res.ok) throw new Error(String(res.status))
      const data = Buffer.from(await res.arrayBuffer())
      const mimetype = res.headers.get('content-type')?.split(';')[0] || 'image/jpeg'
      if (!mimetype.startsWith('image/')) throw new Error(`not an image (${mimetype})`)
      const name = decodeURIComponent(new URL(url).pathname.split('/').pop() || 'image.jpg')
      const doc = await payload.create({
        collection: 'media',
        overrideAccess: true,
        context,
        data: { alt: alt || 'Image from the Linno blog' },
        file: { data, mimetype, name, size: data.length },
      })
      cache.set(url, doc.id as number)
      return doc.id as number
    } catch (err) {
      payload.logger.warn(`  could not copy image ${url}: ${String(err)}`)
      cache.set(url, null)
      return null
    }
  }
}

/** Cleans WordPress HTML and swaps each <img> for a copy stored in Payload. */
async function prepareHTML(html: string, importImage: ReturnType<typeof makeImageImporter>): Promise<string> {
  const dom = new JSDOM(`<!doctype html><body>${html}</body>`)
  const doc = dom.window.document
  doc.querySelectorAll('script, style, noscript, form, .wp-block-buttons').forEach((n) => n.remove())
  // Embeds (YouTube etc.) become a plain link so readers can still reach them.
  doc.querySelectorAll('iframe').forEach((f) => {
    const src = f.getAttribute('src')
    const p = doc.createElement('p')
    if (src) {
      const a = doc.createElement('a')
      a.href = src
      a.textContent = 'Watch the video'
      p.appendChild(a)
    }
    f.replaceWith(p)
  })
  for (const img of Array.from(doc.querySelectorAll('img'))) {
    const src = img.getAttribute('data-src') || img.getAttribute('src')
    const id = src && !src.startsWith('data:') ? await importImage(src, img.getAttribute('alt') || '') : null
    if (!id) {
      img.remove()
      continue
    }
    const fresh = doc.createElement('img')
    fresh.setAttribute('data-lexical-upload-id', String(id))
    fresh.setAttribute('data-lexical-upload-relation-to', 'media')
    // Images must sit at block level for the editor, not inside links or paragraphs.
    // Move the image out, keeping any text and captions around it.
    const link = img.parentElement?.tagName === 'A' && img.parentElement.textContent?.trim() === '' ? img.parentElement : null
    const container = img.closest('p, figure, h1, h2, h3, h4, li, blockquote')
    if (container) {
      const el = container as unknown as { before(n: unknown): void; after(n: unknown): void }
      container.tagName === 'FIGURE' ? el.before(fresh) : el.after(fresh)
      ;(link ?? img).remove()
      if (container.tagName === 'P' && !container.textContent?.trim()) container.remove()
    } else {
      ;(link ?? img).replaceWith(fresh)
    }
  }
  doc.querySelectorAll('figcaption').forEach((c) => {
    const p = doc.createElement('p')
    const em = doc.createElement('em')
    em.textContent = c.textContent || ''
    p.appendChild(em)
    c.replaceWith(p)
  })
  return doc.body.innerHTML
}

/** The HTML importer reads image ids as text; the database uses numbers. */
function fixUploadIds(node: unknown): void {
  if (!node || typeof node !== 'object') return
  const n = node as { type?: string; value?: unknown; children?: unknown[]; root?: unknown }
  if (n.type === 'upload' && typeof n.value === 'string' && /^\d+$/.test(n.value)) n.value = Number(n.value)
  if (n.root) fixUploadIds(n.root)
  n.children?.forEach(fixUploadIds)
}

const run = async () => {
  const payload = await getPayload({ config })
  const editorConfig = await editorConfigFactory.default({ config: payload.config })
  const importImage = makeImageImporter(payload)
  const team = (await payload.find({ collection: 'team', limit: 500, depth: 0 })).docs

  payload.logger.info(`Reading posts from ${WP_URL} …`)
  const posts = await fetchAllPosts()
  payload.logger.info(`Found ${posts.length} published posts.`)

  let created = 0
  let updated = 0
  let skipped = 0
  for (const wp of posts) {
    const title = decode(wp.title.rendered)
    const existing = await payload.find({
      collection: 'posts',
      where: { slug: { equals: wp.slug } },
      limit: 1,
      depth: 0,
      draft: true,
      overrideAccess: true,
    })
    if (existing.totalDocs && !UPDATE) {
      skipped++
      continue
    }
    payload.logger.info(`• ${title}`)

    const featuredSrc = wp._embedded?.['wp:featuredmedia']?.[0]?.source_url || wp.featured_image?.source_url
    const heroImage = featuredSrc
      ? await importImage(featuredSrc, wp._embedded?.['wp:featuredmedia']?.[0]?.alt_text || title)
      : null

    const html = await prepareHTML(wp.content.rendered || '', importImage)
    const content = convertHTMLToLexical({ editorConfig, html, JSDOM })
    fixUploadIds(content)
    const words = decode(wp.content.rendered || '').split(' ').length
    const excerpt = decode(wp.excerpt.rendered || '').replace(/\s*\[(…|&hellip;|\.\.\.)\]\s*$/, '…').slice(0, 400)
    const terms = (wp._embedded?.['wp:term'] ?? []).flat().filter((t) => t?.taxonomy === 'category')
    const wpAuthor = wp.author_name || wp._embedded?.author?.[0]?.name || ''
    const member = wpAuthor ? team.find((m) => m.name.toLowerCase() === wpAuthor.toLowerCase()) : undefined

    const data = {
      title,
      slug: wp.slug,
      excerpt,
      heroImage: heroImage ?? undefined,
      content: content as Post['content'],
      category: mapCategory(terms),
      author: member?.id,
      authorName: member ? undefined : wpAuthor && !/^admin/i.test(wpAuthor) ? wpAuthor : 'Linno Team',
      featured: Boolean(wp.sticky),
      readMinutes: Math.max(1, Math.round(words / 220)),
      publishedAt: new Date(`${wp.date_gmt}Z`).toISOString(),
      originalUrl: wp.link,
      meta: { description: excerpt.slice(0, 180) },
      _status: 'published' as const,
    }

    if (existing.totalDocs) {
      await payload.update({ collection: 'posts', id: existing.docs[0].id, data, overrideAccess: true, context })
      updated++
    } else {
      await payload.create({ collection: 'posts', data, overrideAccess: true, context })
      created++
    }
  }

  payload.logger.info(`Done: ${created} added, ${updated} refreshed, ${skipped} already here.`)
  process.exit(0)
}

await run()

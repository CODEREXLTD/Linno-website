import configPromise from '@payload-config'
import { draftMode } from 'next/headers'
import { getPayload } from 'payload'
import { cache } from 'react'

import type { Footer, Header, Job, Page, Post, Product, Team } from '@/payload-types'

export const payloadClient = cache(async () => getPayload({ config: configPromise }))

export const isDraft = async () => (await draftMode()).isEnabled

export const getPage = cache(async (slug: string): Promise<Page | null> => {
  const draft = await isDraft()
  const payload = await payloadClient()
  const res = await payload.find({
    collection: 'pages',
    where: { slug: { equals: slug } },
    depth: 2,
    limit: 1,
    draft,
    overrideAccess: draft,
  })
  return res.docs[0] ?? null
})

export const getPost = cache(async (slug: string): Promise<Post | null> => {
  const draft = await isDraft()
  const payload = await payloadClient()
  const res = await payload.find({
    collection: 'posts',
    where: { slug: { equals: slug } },
    depth: 2,
    limit: 1,
    draft,
    overrideAccess: draft,
  })
  return res.docs[0] ?? null
})

export const getPosts = cache(async (limit = 12): Promise<Post[]> => {
  const payload = await payloadClient()
  const res = await payload.find({
    collection: 'posts',
    where: { _status: { equals: 'published' } },
    sort: '-publishedAt',
    depth: 1,
    limit,
  })
  return res.docs
})

export const getProducts = cache(async (brand?: Product['brand']): Promise<Product[]> => {
  const payload = await payloadClient()
  const res = await payload.find({
    collection: 'products',
    where: brand ? { brand: { equals: brand } } : undefined,
    sort: 'order',
    depth: 1,
    limit: 50,
  })
  return res.docs
})

export const getTeam = cache(async (): Promise<Team[]> => {
  const payload = await payloadClient()
  const res = await payload.find({
    collection: 'team',
    where: { active: { equals: true } },
    sort: 'order',
    depth: 1,
    limit: 200,
  })
  return res.docs
})

export const getJobs = cache(async (): Promise<Job[]> => {
  const payload = await payloadClient()
  const res = await payload.find({
    collection: 'jobs',
    where: { _status: { equals: 'published' } },
    sort: 'order',
    limit: 50,
  })
  return res.docs
})

export const getChrome = cache(async (): Promise<{ header: Header; footer: Footer }> => {
  const draft = await isDraft()
  const payload = await payloadClient()
  const [header, footer] = await Promise.all([
    payload.findGlobal({ slug: 'header', depth: 1, draft }),
    payload.findGlobal({ slug: 'footer', depth: 1, draft }),
  ])
  return { header, footer }
})

import type { CollectionConfig, Endpoint, PayloadRequest } from 'payload'

import { isAdmin, isEditor } from '../access'

/* The public site is static, so its forms post here. Plain form posts (not JSON) avoid
   a CORS preflight. A hidden "company_website" field catches bots. */

const allowedOrigins = () =>
  [process.env.PUBLIC_SITE_URL, process.env.NEXT_PUBLIC_SERVER_URL].filter(Boolean) as string[]

const reply = (req: PayloadRequest, status: number, body: Record<string, unknown>) => {
  const origin = req.headers.get('origin')
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (origin && allowedOrigins().includes(origin)) {
    headers['Access-Control-Allow-Origin'] = origin
    headers.Vary = 'Origin'
  }
  return new Response(JSON.stringify(body), { status, headers })
}

const readForm = async (req: PayloadRequest): Promise<Record<string, string>> => {
  const type = req.headers.get('content-type') || ''
  if (!req.text) return {}
  const raw = await req.text()
  if (type.includes('application/json')) {
    try {
      return JSON.parse(raw)
    } catch {
      return {}
    }
  }
  return Object.fromEntries(new URLSearchParams(raw))
}

const clean = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const looksLikeEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)

const sendEndpoint: Endpoint = {
  path: '/send',
  method: 'post',
  handler: async (req) => {
    const form = await readForm(req)
    if (clean(form.company_website, 200)) return reply(req, 200, { ok: true })
    const name = clean(form.name, 120)
    const email = clean(form.email, 200)
    if (!name || !looksLikeEmail(email)) {
      return reply(req, 400, { ok: false, error: 'Please add your name and a valid email.' })
    }
    await req.payload.create({
      collection: 'messages',
      overrideAccess: true,
      data: { name, email, topic: clean(form.topic, 120), message: clean(form.message, 5000) },
    })
    return reply(req, 200, { ok: true })
  },
}

const joinEndpoint: Endpoint = {
  path: '/join',
  method: 'post',
  handler: async (req) => {
    const form = await readForm(req)
    if (clean(form.company_website, 200)) return reply(req, 200, { ok: true })
    const email = clean(form.email, 200).toLowerCase()
    if (!looksLikeEmail(email)) return reply(req, 400, { ok: false, error: 'Please enter a valid email.' })
    const existing = await req.payload.find({
      collection: 'subscribers',
      where: { email: { equals: email } },
      limit: 1,
      overrideAccess: true,
    })
    if (!existing.totalDocs) {
      await req.payload.create({ collection: 'subscribers', overrideAccess: true, data: { email } })
    }
    return reply(req, 200, { ok: true })
  },
}

/** Messages sent through the contact form. */
export const Messages: CollectionConfig = {
  slug: 'messages',
  labels: { singular: 'Message', plural: 'Inbox' },
  admin: {
    useAsTitle: 'name',
    group: 'Inbox',
    defaultColumns: ['name', 'email', 'topic', 'createdAt'],
  },
  access: {
    // Visitors write through the /send endpoint above, never the open API.
    create: isEditor,
    read: isEditor,
    update: isEditor,
    delete: isAdmin,
  },
  endpoints: [sendEndpoint],
  fields: [
    { name: 'name', type: 'text', required: true, maxLength: 120 },
    { name: 'email', type: 'email', required: true },
    { name: 'topic', type: 'text', maxLength: 120 },
    { name: 'message', type: 'textarea', maxLength: 5000 },
    { name: 'handled', type: 'checkbox', admin: { position: 'sidebar' } },
  ],
}

/** Newsletter signups, used when no external form address is set. */
export const Subscribers: CollectionConfig = {
  slug: 'subscribers',
  labels: { singular: 'Subscriber', plural: 'Subscribers' },
  admin: { useAsTitle: 'email', group: 'Inbox' },
  access: { create: isEditor, read: isEditor, update: isEditor, delete: isEditor },
  endpoints: [joinEndpoint],
  fields: [{ name: 'email', type: 'email', required: true, unique: true }],
}

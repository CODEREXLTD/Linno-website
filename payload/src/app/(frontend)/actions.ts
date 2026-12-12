'use server'

import { payloadClient } from '@/lib/data'

export type FormState = { ok: boolean; error?: string }

const clean = (v: FormDataEntryValue | null, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const looksLikeEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)

/** Contact form. The hidden "company_website" field is a honeypot: people never fill it, bots do. */
export async function sendMessage(_prev: FormState, form: FormData): Promise<FormState> {
  if (clean(form.get('company_website'), 200)) return { ok: true }
  const name = clean(form.get('name'), 120)
  const email = clean(form.get('email'), 200)
  const topic = clean(form.get('topic'), 120)
  const message = clean(form.get('message'), 5000)
  if (!name || !looksLikeEmail(email)) return { ok: false, error: 'Please add your name and a valid email.' }
  try {
    const payload = await payloadClient()
    await payload.create({ collection: 'messages', data: { name, email, topic, message }, overrideAccess: true })
    return { ok: true }
  } catch (err) {
    console.error(err)
    return { ok: false, error: 'Something went wrong. Please try again or email us directly.' }
  }
}

export async function subscribe(_prev: FormState, form: FormData): Promise<FormState> {
  if (clean(form.get('company_website'), 200)) return { ok: true }
  const email = clean(form.get('email'), 200).toLowerCase()
  if (!looksLikeEmail(email)) return { ok: false, error: 'Please enter a valid email.' }
  try {
    const payload = await payloadClient()
    const existing = await payload.find({ collection: 'subscribers', where: { email: { equals: email } }, limit: 1, overrideAccess: true })
    if (!existing.totalDocs) {
      await payload.create({ collection: 'subscribers', data: { email }, overrideAccess: true })
    }
    return { ok: true }
  } catch (err) {
    console.error(err)
    return { ok: false, error: 'Something went wrong. Please try again.' }
  }
}

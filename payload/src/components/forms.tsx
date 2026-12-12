'use client'

import { useState, type FormEvent } from 'react'

/** Where the forms send to: the CMS. Empty means "same site" (when the CMS serves the page). */
const CMS = process.env.NEXT_PUBLIC_CMS_URL || ''

type Status = 'idle' | 'sending' | 'done'

async function post(path: string, form: HTMLFormElement): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch(`${CMS}${path}`, {
      method: 'POST',
      // A plain form body keeps this a "simple" request, so no CORS preflight is needed.
      body: new URLSearchParams(new FormData(form) as unknown as Record<string, string>),
    })
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string }
    return res.ok && data.ok ? { ok: true } : { ok: false, error: data.error || 'Something went wrong. Please try again.' }
  } catch {
    return { ok: false, error: 'We could not reach the server. Please try again or email enquiry@linno.io.' }
  }
}

const Honeypot = () => (
  <div className="hp" aria-hidden="true">
    <label htmlFor="company_website">Leave this empty</label>
    <input id="company_website" name="company_website" tabIndex={-1} autoComplete="off" />
  </div>
)

export function ContactForm({
  topics,
  successNote,
  successText,
}: {
  topics: string[]
  successNote?: string | null
  successText?: string | null
}) {
  const [status, setStatus] = useState<Status>('idle')
  const [error, setError] = useState<string | undefined>()

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setStatus('sending')
    setError(undefined)
    const result = await post('/api/messages/send', e.currentTarget)
    if (result.ok) setStatus('done')
    else {
      setStatus('idle')
      setError(result.error)
    }
  }

  if (status === 'done') {
    return (
      <div className="sent" role="status">
        <p className="hand" style={{ fontSize: 40 }}>
          {successNote || 'got it, thank you!'}
        </p>
        <p style={{ margin: '10px 0 0', fontSize: 18, lineHeight: 1.6, color: 'var(--muted)' }}>
          {successText || "Your note is with the team. We'll get back to you soon."}
        </p>
        <button type="button" className="btn btn-outline" style={{ marginTop: 24 }} onClick={() => setStatus('idle')}>
          Send another
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit}>
      <Honeypot />
      <div className="two">
        <div className="field">
          <label htmlFor="cf-name">Your name</label>
          <input id="cf-name" name="name" type="text" placeholder="Jane Doe" required />
        </div>
        <div className="field">
          <label htmlFor="cf-email">Email</label>
          <input id="cf-email" name="email" type="email" placeholder="jane@company.com" required />
        </div>
      </div>
      {topics.length ? (
        <div className="field">
          <label htmlFor="cf-topic">What&apos;s it about?</label>
          <select id="cf-topic" name="topic">
            {topics.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
      ) : null}
      <div className="field">
        <label htmlFor="cf-msg">Message</label>
        <textarea id="cf-msg" name="message" rows={5} placeholder="Tell us a little about what you have in mind" />
      </div>
      {error ? <p className="form-error">{error}</p> : null}
      <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start' }} disabled={status === 'sending'}>
        {status === 'sending' ? 'Sending…' : 'Send message'}
      </button>
    </form>
  )
}

export function NewsletterForm({ formAction }: { formAction?: string | null }) {
  const [status, setStatus] = useState<Status>('idle')
  const [error, setError] = useState<string | undefined>()

  // If the team connected an external email tool, post straight to it.
  if (formAction) {
    return (
      <form action={formAction} method="post">
        <label htmlFor="nl-email" className="hp">Email address</label>
        <input id="nl-email" name="email" type="email" placeholder="you@company.com" required />
        <button type="submit" className="btn btn-dark">Subscribe</button>
      </form>
    )
  }

  if (status === 'done') {
    return (
      <p className="hand" role="status" style={{ fontSize: 34 }}>
        you&apos;re in. talk soon!
      </p>
    )
  }

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setStatus('sending')
    const result = await post('/api/subscribers/join', e.currentTarget)
    if (result.ok) setStatus('done')
    else {
      setStatus('idle')
      setError(result.error)
    }
  }

  return (
    <form onSubmit={onSubmit}>
      <Honeypot />
      <label htmlFor="nl-email" className="hp">Email address</label>
      <input id="nl-email" name="email" type="email" placeholder="you@company.com" required />
      <button type="submit" className="btn btn-dark" disabled={status === 'sending'}>
        {status === 'sending' ? 'One sec…' : 'Subscribe'}
      </button>
      {error ? <p className="form-error" style={{ width: '100%' }}>{error}</p> : null}
    </form>
  )
}

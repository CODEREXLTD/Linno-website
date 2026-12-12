import Link from 'next/link'
import React, { Fragment } from 'react'

import type { Media, Team } from '@/payload-types'

type MaybeMedia = Media | number | string | null | undefined

/**
 * Photos uploaded to the CMS. On the static site a path like /api/media/file/x.jpg
 * must point at the CMS, unless photos already come from a public R2 address.
 */
export const mediaUrl = (m: MaybeMedia): string | null => {
  const url = m && typeof m === 'object' && m.url ? m.url : null
  if (!url) return null
  if (url.startsWith('/') && process.env.NEXT_PUBLIC_CMS_URL) return `${process.env.NEXT_PUBLIC_CMS_URL}${url}`
  return url
}

/** A photo that fills its frame. Shows a soft placeholder until a photo is chosen. */
export function Photo({
  media,
  className = '',
  style,
  label,
  eager,
  as: Tag = 'div',
}: {
  media: MaybeMedia
  className?: string
  style?: React.CSSProperties
  label?: string
  eager?: boolean
  /** Use "span" when the photo sits inside a paragraph. */
  as?: 'div' | 'span'
}) {
  const url = mediaUrl(media)
  const alt = media && typeof media === 'object' ? media.alt : ''
  return (
    <Tag className={`photo ${url ? '' : 'photo-empty'} ${className}`} style={style}>
      {url ? (
        // Plain <img>: image resizing is not available on Cloudflare Workers.
        <img src={url} alt={alt || ''} loading={eager ? 'eager' : 'lazy'} decoding="async" />
      ) : (
        label ?? null
      )}
    </Tag>
  )
}

/** Renders text where *starred words* become highlighted. */
export function Highlight({ text, mark = 'hl' }: { text?: string | null; mark?: 'hl' | 'hl-mark' }) {
  if (!text) return null
  const parts = text.split(/(\*[^*]+\*)/g)
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith('*') && part.endsWith('*') ? (
          <span key={i} className={mark}>
            {part.slice(1, -1)}
          </span>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  )
}

const isExternal = (url: string) => /^(https?:|mailto:|tel:)/.test(url)

export function SmartLink({
  url,
  className,
  children,
  ...rest
}: { url: string; className?: string; children: React.ReactNode } & React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  if (isExternal(url) || url.startsWith('#')) {
    return (
      <a href={url} className={className} {...rest}>
        {children}
      </a>
    )
  }
  return (
    <Link href={url} className={className} {...rest}>
      {children}
    </Link>
  )
}

type ButtonData = { label: string; url: string; style?: string | null; id?: string | null }

export function Buttons({
  buttons,
  onDark = false,
}: {
  buttons?: ButtonData[] | null
  onDark?: boolean
}) {
  if (!buttons?.length) return null
  return (
    <div className="btn-row">
      {buttons.map((b, i) => {
        const style = b.style || 'primary'
        let cls = 'btn-primary'
        if (style === 'outline') cls = onDark ? 'btn-ghost-light' : 'btn-outline'
        if (style === 'green') cls = 'btn-green'
        if (style === 'dark') cls = 'btn-dark'
        if (style === 'primary' && onDark) cls = 'btn-light'
        return (
          <SmartLink key={b.id ?? i} url={b.url} className={`btn ${cls}`}>
            {b.label}
          </SmartLink>
        )
      })}
    </div>
  )
}

export function Faces({ people, small }: { people?: (Team | number | string)[] | null; small?: boolean }) {
  const list = (people ?? []).filter((p): p is Team => typeof p === 'object')
  if (!list.length) return null
  return (
    <div className={`faces ${small ? 'small' : ''}`}>
      {list.map((p) => (
        <Photo key={p.id} media={p.photo} className="face" label="" />
      ))}
    </div>
  )
}

export const Note = ({
  text,
  className = '',
  style,
}: {
  text?: string | null
  className?: string
  style?: React.CSSProperties
}) => (text ? <p className={`hand ${className}`} style={style}>{text}</p> : null)

export const formatDate = (iso?: string | null) =>
  iso
    ? new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
    : ''

import type { Page, Post, Team } from '@/payload-types'
import { getPosts } from '@/lib/data'
import { ContactForm, NewsletterForm } from '../forms'
import { Faces, formatDate, Note, Photo, SmartLink } from '../ui'

type Blocks = NonNullable<Page['layout']>[number]
type B<T extends Blocks['blockType']> = Extract<Blocks, { blockType: T }>

export const categoryLabel: Record<string, string> = {
  product: 'Product',
  engineering: 'Engineering',
  life: 'Life at Linno',
  growth: 'Growth',
  events: 'Events & community',
  wordpress: 'WordPress tips',
}

export const authorName = (p: Post) =>
  p.author && typeof p.author === 'object' ? (p.author as Team).name : p.authorName || null
const metaLine = (p: Post) =>
  [authorName(p), formatDate(p.publishedAt), p.readMinutes ? `${p.readMinutes} min read` : null].filter(Boolean).join(' · ')

export async function JournalFeedBlock({ block }: { block: B<'journalFeed'> }) {
  const posts = await getPosts((block.limit ?? 8) + 1)
  const featured = block.showFeatured ? (posts.find((p) => p.featured) ?? posts[0]) : undefined
  const rest = posts.filter((p) => p.id !== featured?.id).slice(0, block.limit ?? 8)

  if (!posts.length) {
    return (
      <section className="wrap posts">
        <p className="hand" style={{ fontSize: 34 }}>first stories coming soon</p>
      </section>
    )
  }

  return (
    <>
      {featured ? (
        <section className="pad-x">
          <SmartLink url={`/journal/${featured.slug}`} className="wrap-wide featured">
            <Photo media={featured.heroImage} className="fill" label="" eager />
            <div className="scrim-bottom" />
            <div className="content">
              <span className="badge">Featured story</span>
              <h2>{featured.title}</h2>
              <p className="meta">{metaLine(featured)}</p>
            </div>
          </SmartLink>
        </section>
      ) : null}
      {rest.length ? (
        <section className="wrap posts">
          <div className="grid">
            {rest.map((p) => (
              <SmartLink key={p.id} url={`/journal/${p.slug}`} className="post-card">
                <Photo media={p.heroImage} label="" />
                {p.category ? <span className="cat">{categoryLabel[p.category]}</span> : null}
                <span className="title">{p.title}</span>
                <span className="meta">{metaLine(p)}</span>
              </SmartLink>
            ))}
          </div>
        </section>
      ) : null}
    </>
  )
}

export function NewsletterBlock({ block }: { block: B<'newsletter'> }) {
  return (
    <section className="wrap newsletter">
      <div className="box">
        <div>
          <Note text={block.note} />
          <h2 className="display display-s" style={{ marginTop: 8 }}>
            {block.heading}
          </h2>
        </div>
        <NewsletterForm formAction={block.formAction} />
      </div>
    </section>
  )
}

export function ContactSectionBlock({ block }: { block: B<'contactSection'> }) {
  return (
    <>
      <section className="wrap-wide contact">
        <div className="visual">
          <Photo media={block.photo} className="fill" label="" eager />
          <div className="scrim-bottom" />
          <div className="caption">
            <Note text={block.photoNote} className="green tilt" style={{ fontSize: 34 }} />
          </div>
        </div>
        <div className="side">
          <h1 className="display" style={{ fontSize: 'clamp(42px, 5.6vw, 80px)' }}>
            {block.heading}
          </h1>
          {block.body ? (
            <p className="lead" style={{ marginTop: 22, maxWidth: 520 }}>
              {block.body}
            </p>
          ) : null}
          {block.faces?.length || block.facesNote ? (
            <div className="who">
              <Faces people={block.faces} small />
              <Note text={block.facesNote} style={{ fontSize: 26 }} />
            </div>
          ) : null}
          <ContactForm
            topics={(block.topics ?? []).map((t) => t.label)}
            successNote={block.successNote}
            successText={block.successText}
          />
        </div>
      </section>
      {block.quickLinks?.length ? (
        <section className="wrap quick">
          {block.quickLinks.map((q, i) => (
            <SmartLink key={q.id ?? i} url={q.url || '#'}>
              <Note text={q.title} style={{ fontSize: 28 }} />
              {q.body ? <p>{q.body} →</p> : null}
            </SmartLink>
          ))}
        </section>
      ) : null}
    </>
  )
}

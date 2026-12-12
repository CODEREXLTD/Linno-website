import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { categoryLabel } from '@/components/blocks/journal'
import { formatDate, mediaUrl, Photo } from '@/components/ui'
import { getAllSlugs, getPost } from '@/lib/data'
import type { Team } from '@/payload-types'

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  const slugs = await getAllSlugs('posts')
  // A static export needs at least one path; the placeholder renders the 404 page.
  return (slugs.length ? slugs : ['_']).map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const post = await getPost(slug)
  if (!post) return {}
  const image = mediaUrl(post.meta?.image) || mediaUrl(post.heroImage)
  return {
    title: post.meta?.title || post.title,
    description: post.meta?.description || post.excerpt || undefined,
    openGraph: image ? { images: [image] } : undefined,
  }
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params
  const post = await getPost(slug)
  if (!post) notFound()
  const author = post.author && typeof post.author === 'object' ? (post.author as Team) : null

  return (
    <article className="wrap article">
      <Link href="/journal" className="hand" style={{ fontSize: 26, textDecoration: 'none' }}>
        ← back to the journal
      </Link>
      {post.category ? (
        <p className="kicker" style={{ marginTop: 32 }}>
          {categoryLabel[post.category]}
        </p>
      ) : null}
      <h1 className="display display-m" style={{ marginTop: 14 }}>
        {post.title}
      </h1>
      <p className="meta">
        {[author?.name, formatDate(post.publishedAt), post.readMinutes ? `${post.readMinutes} min read` : null]
          .filter(Boolean)
          .join(' · ')}
      </p>
      {post.heroImage ? <Photo media={post.heroImage} className="cover" eager /> : null}
      {post.content ? (
        <div className="prose">
          <RichText data={post.content} />
        </div>
      ) : post.excerpt ? (
        <p className="prose">{post.excerpt}</p>
      ) : null}
    </article>
  )
}

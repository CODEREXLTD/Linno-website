import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { RenderBlocks } from '@/components/blocks/RenderBlocks'
import { mediaUrl } from '@/components/ui'
import { getPage } from '@/lib/data'

export async function PageView({ slug }: { slug: string }) {
  const page = await getPage(slug)
  if (!page) notFound()
  return <RenderBlocks blocks={page.layout} />
}

export async function pageMetadata(slug: string): Promise<Metadata> {
  const page = await getPage(slug)
  if (!page) return {}
  const image = mediaUrl(page.meta?.image)
  return {
    title: slug === 'home' ? { absolute: page.meta?.title || 'Linno · Innovation. Fueled by People.' } : page.meta?.title || page.title,
    description: page.meta?.description || undefined,
    openGraph: image ? { images: [image] } : undefined,
  }
}

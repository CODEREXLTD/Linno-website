import { PageView, pageMetadata } from '@/components/PageView'
import { getAllSlugs } from '@/lib/data'

type Props = { params: Promise<{ slug: string }> }

// Every published page becomes a static HTML file in the public build.
export async function generateStaticParams() {
  const slugs = await getAllSlugs('pages')
  return slugs.filter((slug) => slug !== 'home').map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  return pageMetadata(slug)
}

export default async function Page({ params }: Props) {
  const { slug } = await params
  return <PageView slug={decodeURIComponent(slug)} />
}

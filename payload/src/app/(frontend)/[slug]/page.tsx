import { PageView, pageMetadata } from '@/components/PageView'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  return pageMetadata(slug)
}

export default async function Page({ params }: Props) {
  const { slug } = await params
  return <PageView slug={decodeURIComponent(slug)} />
}

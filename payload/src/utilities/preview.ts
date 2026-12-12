/** Builds the URL the admin opens for live preview and the Preview button. */
export const previewPath = ({ collection, slug }: { collection: 'pages' | 'posts'; slug?: string }) => {
  const path =
    collection === 'posts' ? `/journal/${slug ?? ''}` : !slug || slug === 'home' ? '/' : `/${slug}`
  const params = new URLSearchParams({
    path,
    secret: process.env.PREVIEW_SECRET || '',
  })
  return `${process.env.NEXT_PUBLIC_SERVER_URL || ''}/next/preview?${params.toString()}`
}

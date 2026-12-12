import type { Metadata } from 'next'
import React from 'react'

import { LivePreviewListener } from '@/components/LivePreviewListener'
import { Motion } from '@/components/Motion'
import { SiteFooter } from '@/components/SiteFooter'
import { SiteHeader } from '@/components/SiteHeader'
import { getChrome, isDraft } from '@/lib/data'
import './styles.css'

export const metadata: Metadata = {
  metadataBase: new URL(process.env.PUBLIC_SITE_URL || process.env.NEXT_PUBLIC_SERVER_URL || 'https://linno.io'),
  title: { default: 'Linno · Innovation. Fueled by People.', template: '%s · Linno' },
  description:
    'Linno builds WordPress and WooCommerce tools for shop owners, creators and teachers. 30+ people in Dhaka, 50,000+ users in 50+ countries.',
  icons: { icon: '/favicon.svg' },
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [{ header, footer }, draft] = await Promise.all([getChrome(), isDraft()])
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700;800&family=Inter:wght@400;500;600&family=Caveat:wght@500;700&display=swap"
        />
      </head>
      <body>
        <a href="#main" className="skip">
          Skip to content
        </a>
        <SiteHeader data={header} />
        <main id="main">{children}</main>
        <SiteFooter data={footer} />
        <Motion />
        {draft ? (
          <>
            <LivePreviewListener />
            <div className="preview-bar">
              You&apos;re seeing unpublished changes. <a href="/next/exit-preview">Exit preview</a>
            </div>
          </>
        ) : null}
      </body>
    </html>
  )
}

'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import type { Header } from '@/payload-types'
import { mediaUrl, SmartLink } from './ui'

export function SiteHeader({ data }: { data: Header }) {
  const pathname = usePathname()
  const logo = mediaUrl(data.logo)
  return (
    <header className="site-header">
      <div className="bar">
        <Link href="/" className="logo" aria-label="Linno home">
          {logo ? <img src={logo} alt="Linno" /> : <strong style={{ fontSize: 24 }}>linno</strong>}
        </Link>
        {data.links?.length ? (
          <nav aria-label="Main">
            {data.links.map((l) => (
              <SmartLink
                key={l.id ?? l.url}
                url={l.url}
                aria-current={pathname === l.url || pathname.startsWith(`${l.url}/`) ? 'page' : undefined}
              >
                {l.label}
              </SmartLink>
            ))}
          </nav>
        ) : null}
        {data.cta?.label && data.cta?.url ? (
          <SmartLink url={data.cta.url} className="btn cta">
            {data.cta.showDot ? <span className="dot" aria-hidden="true" /> : null}
            {data.cta.label}
          </SmartLink>
        ) : null}
      </div>
    </header>
  )
}

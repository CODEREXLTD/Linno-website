import type { Footer } from '@/payload-types'
import { mediaUrl, Note, SmartLink } from './ui'

export function SiteFooter({ data }: { data: Footer }) {
  const logo = mediaUrl(data.logo)
  return (
    <footer className="site-footer">
      <div className="wrap top">
        <div className="intro">
          <Note text={data.note} className="green" />
          {data.headline ? <p className="headline">{data.headline}</p> : null}
          {data.address ? <p className="addr">{data.address}</p> : null}
        </div>
        <div className="cols">
          {data.columns?.map((c) => (
            <div className="col" key={c.id ?? c.title}>
              <b>{c.title}</b>
              {c.links?.map((l) => (
                <SmartLink key={l.id ?? l.url} url={l.url}>
                  {l.label}
                </SmartLink>
              ))}
            </div>
          ))}
        </div>
      </div>
      {logo ? (
        <div className="wrap giant">
          <img src={logo} alt="Linno" />
        </div>
      ) : null}
      <div className="wrap legal">
        <span>{data.legal}</span>
        {data.privacyUrl ? <SmartLink url={data.privacyUrl}>Privacy policy</SmartLink> : null}
      </div>
    </footer>
  )
}

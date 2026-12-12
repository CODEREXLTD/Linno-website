import type { Page, Team } from '@/payload-types'
import { getJobs, getProducts, getTeam } from '@/lib/data'
import { Buttons, Faces, Highlight, Note, Photo, SmartLink } from '../ui'

type Blocks = NonNullable<Page['layout']>[number]
type B<T extends Blocks['blockType']> = Extract<Blocks, { blockType: T }>

export async function ProductIndexBlock({ block }: { block: B<'productIndex'> }) {
  const products = await getProducts()
  return (
    <section className="wrap product-index">
      <div className="section-head">
        {block.heading ? <h2 className="display display-m">{block.heading}</h2> : null}
        <Note text={block.note} style={{ fontSize: 28 }} />
      </div>
      <div className="rows">
        {products.map((p, i) => (
          <SmartLink key={p.id} url={block.linkTo || p.url} className="row">
            <span className="num">{String(i + 1).padStart(2, '0')}</span>
            <span className="row-name">
              {p.name}
              {p.badge ? <span className="badge">{p.badge}</span> : null}
            </span>
            <span className="desc">{p.oneLiner}</span>
            <span className="arrow" aria-hidden="true">
              →
            </span>
          </SmartLink>
        ))}
      </div>
    </section>
  )
}

export async function ProductShowcaseBlock({ block }: { block: B<'productShowcase'> }) {
  const products = await getProducts(block.brand)
  const paper = block.background === 'paper'
  const inner = (
    <>
      {block.label ? <p className="kicker">{block.label}</p> : null}
      {products.map((p, i) => (
        <div key={p.id} className={`feature ${i % 2 === 1 ? 'flip' : ''}`}>
          <div className="shot">
            <Photo media={p.screenshot} label={`${p.name} screenshot`} />
            {p.problem ? <p className="tag">{p.problem}</p> : null}
          </div>
          <div className="text">
            {p.badge ? <span className="badge">{p.badge}</span> : null}
            <h2>{p.name}</h2>
            <p>{p.description}</p>
            <SmartLink url={p.url} className={`btn ${block.brand === 'rextheme' ? 'btn-dark' : block.brand === 'linno' ? 'btn-green' : 'btn-primary'}`}>
              {p.buttonLabel || 'Learn more'}
            </SmartLink>
          </div>
        </div>
      ))}
    </>
  )
  return (
    <section id={`${block.brand}-family`} className={`showcase ${block.brand} ${paper ? 'paper' : ''}`}>
      <div className="wrap">{inner}</div>
    </section>
  )
}

const Signature = () => (
  <svg className="sig" viewBox="0 0 220 70" fill="none" stroke="#3433FE" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M8 50 C 14 20, 20 10, 22 12 C 24 16, 16 44, 18 52 C 26 48, 34 40, 40 42 C 44 46, 42 52, 48 50 C 54 44, 58 36, 62 40 C 64 46, 66 52, 72 46 C 78 38, 84 36, 88 42 C 90 50, 96 50, 102 44 C 108 36, 116 36, 118 44 C 120 52, 128 48, 134 40 C 140 34, 146 40, 150 46 C 160 54, 190 40, 212 30" />
  </svg>
)

export function FounderLetterBlock({ block }: { block: B<'founderLetter'> }) {
  return (
    <section className="wrap letter">
      <div className="portrait">
        <Photo media={block.photo} label="" />
        {block.sticker ? <p className="badge">{block.sticker}</p> : null}
      </div>
      <div className="words">
        {block.eyebrow ? <p className="kicker">{block.eyebrow}</p> : null}
        <p className="lead-quote">{block.lead}</p>
        {block.body ? <p className="body">{block.body}</p> : null}
        {block.showSignature ? <Signature /> : null}
        {block.signatureName ? <p className="sig-name">{block.signatureName}</p> : null}
      </div>
    </section>
  )
}

export function HelpCTABlock({ block }: { block: B<'helpCTA'> }) {
  return (
    <section className="wrap help">
      <Faces people={block.faces} />
      <div className="text">
        <Note text={block.note} />
        <h2 className="display">
          <Highlight text={block.heading} />
        </h2>
      </div>
      <Buttons buttons={block.buttons?.map((b) => ({ ...b, style: b.style || 'dark' }))} />
    </section>
  )
}

export function TimelineBlock({ block }: { block: B<'timeline'> }) {
  return (
    <section className="wrap timeline">
      {block.heading ? <h2 className="display display-m">{block.heading}</h2> : null}
      <div>
        {block.items?.map((item, i) => (
          <div key={item.id ?? i} className={`moment ${i % 2 === 1 ? 'flip' : ''}`}>
            <Photo media={item.image} label="" />
            <div className="text">
              <div className="year" style={i === (block.items?.length ?? 0) - 1 ? { color: 'var(--ink)' } : undefined}>
                {item.year}
              </div>
              <h3>{item.title}</h3>
              {item.body ? <p>{item.body}</p> : null}
              <Note text={item.note} />
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export function StatementsBlock({ block }: { block: B<'statements'> }) {
  return (
    <section className="band dark statements on-dark" style={{ marginTop: 80 }}>
      <div className="wrap" style={{ padding: 0 }}>
        <Note text={block.note} className="green" style={{ fontSize: 32 }} />
        <div className="list">
          {block.items?.map((s, i) => (
            <p key={s.id ?? i}>
              <Highlight text={s.text} />
            </p>
          ))}
        </div>
        {block.footnote ? <p className="foot">{block.footnote}</p> : null}
      </div>
    </section>
  )
}

export async function TeamGridBlock({ block }: { block: B<'teamGrid'> }) {
  const people: Team[] =
    block.show === 'picked'
      ? (block.people ?? []).filter((p): p is Team => typeof p === 'object')
      : await getTeam()
  return (
    <section className="wrap people">
      <div className="section-head">
        {block.heading ? <h2 className="display display-m">{block.heading}</h2> : null}
        <Note text={block.note} className="muted" style={{ fontSize: 28 }} />
      </div>
      <div className="grid">
        {people.map((p) => (
          <div key={p.id}>
            <Photo media={p.photo} label="" />
            <p className="name">{p.nickname || p.name}</p>
            <p className="role">{p.nickname ? `${p.name} · ${p.role}` : p.role}</p>
          </div>
        ))}
      </div>
      {block.buttons?.length || block.buttonNote ? (
        <div className="after">
          <Buttons buttons={block.buttons?.map((b) => ({ ...b, style: b.style || 'dark' }))} />
          <Note text={block.buttonNote} style={{ fontSize: 28 }} />
        </div>
      ) : null}
    </section>
  )
}

export function ReasonsBlock({ block }: { block: B<'reasons'> }) {
  return (
    <section className="wrap reasons">
      <h2 className="display display-m" style={{ maxWidth: 820 }}>
        {block.heading}
      </h2>
      <div className="grid">
        {block.items?.map((r, i) => (
          <div key={r.id ?? i}>
            <Note text={r.title} />
            {r.body ? <p className="body">{r.body}</p> : null}
          </div>
        ))}
      </div>
    </section>
  )
}

export function PerksWallBlock({ block }: { block: B<'perksWall'> }) {
  return (
    <section className="band paper perks">
      <div className="wrap" style={{ padding: 0 }}>
        <div className="section-head">
          <h2 className="display display-m">{block.heading}</h2>
          <Note text={block.note} className="muted" style={{ fontSize: 28 }} />
        </div>
        {block.photoPerks?.length ? (
          <div className="grid">
            {block.photoPerks.map((p, i) => (
              <div className="tile" key={p.id ?? i}>
                <Photo media={p.image} className="fill" label="" />
                <div className="label">
                  <Note text={p.caption} />
                </div>
              </div>
            ))}
          </div>
        ) : null}
        {block.otherPerks?.length ? (
          <ul className="chips">
            {block.otherPerks.map((p, i) => (
              <li key={p.id ?? i}>{p.label}</li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  )
}

const locationLabel: Record<string, string> = { onsite: 'On-site, Dhaka', remote: 'Remote', hybrid: 'Hybrid' }
const typeLabel: Record<string, string> = {
  fulltime: 'Full time',
  parttime: 'Part time',
  contract: 'Contract',
  internship: 'Internship',
}

export async function JobsListBlock({ block }: { block: B<'jobsList'> }) {
  const jobs = await getJobs()
  const pf = block.portfolio
  return (
    <section id="openings" className="wrap jobs">
      <div className="section-head">
        {block.heading ? <h2 className="display display-m">{block.heading}</h2> : null}
        <Note text={block.note} style={{ fontSize: 28 }} />
      </div>
      <div style={{ marginTop: 40, borderTop: '2px solid var(--ink)' }}>
        {jobs.length ? (
          jobs.map((job) => (
            <SmartLink key={job.id} url={job.applyUrl} className="job" target="_blank" rel="noopener">
              <span className="title">{job.title}</span>
              <span className="meta">
                {[job.team, job.location ? locationLabel[job.location] : null, job.type ? typeLabel[job.type] : null]
                  .filter(Boolean)
                  .join(' · ')}
                <b aria-hidden="true">→</b>
              </span>
            </SmartLink>
          ))
        ) : (
          <p className="empty">{block.emptyText}</p>
        )}
      </div>
      {pf && (pf.text || pf.url) ? (
        <div className="portfolio on-dark">
          <Photo media={pf.photo} className="face" label="" />
          <div className="text">
            <Note text={pf.note} className="green" />
            {pf.text ? <p className="big">{pf.text}</p> : null}
          </div>
          {pf.url && pf.label ? (
            <SmartLink url={pf.url} className="btn btn-green">
              {pf.label}
            </SmartLink>
          ) : null}
        </div>
      ) : null}
    </section>
  )
}

import type { Page } from '@/payload-types'
import { Buttons, Faces, Highlight, Note, Photo } from '../ui'

type Blocks = NonNullable<Page['layout']>[number]
type B<T extends Blocks['blockType']> = Extract<Blocks, { blockType: T }>

export function HeroPhotoBlock({ block }: { block: B<'heroPhoto'> }) {
  return (
    <section className="pad-x">
      <div className={`wrap-wide hero-photo ${block.height === 'medium' ? 'medium' : ''}`}>
        <Photo media={block.image} className="fill" eager label="" />
        <div className="scrim-bottom" />
        {block.pointerNote ? (
          <div className="pointer" aria-hidden="true">
            <p className="hand">{block.pointerNote}</p>
            <svg viewBox="0 0 90 90" fill="none" stroke="#0DF26B" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M70 6 C 50 14, 30 34, 22 74" />
              <path d="M10 60 L22 76 L36 64" />
            </svg>
          </div>
        ) : null}
        <div className="content on-dark">
          <Note text={block.eyebrow} className="green tilt" style={{ fontSize: 36 }} />
          <h1 className="display display-l" style={{ marginTop: block.eyebrow ? 12 : 0 }}>
            <Highlight text={block.heading} />
          </h1>
          {block.body ? <p className="body">{block.body}</p> : null}
          <Buttons buttons={block.buttons} onDark />
        </div>
      </div>
    </section>
  )
}

export function PageIntroBlock({ block, isFirst }: { block: B<'pageIntro'>; isFirst?: boolean }) {
  const Tag = isFirst ? 'h1' : 'h2'
  if (block.layout === 'split') {
    return (
      <section className="wrap page-intro split">
        <div className="section-head">
          <div>
            <Note text={block.eyebrow} className="tilt" style={{ fontSize: 32 }} />
            <Tag className="display display-xl">
              <Highlight text={block.heading} />
            </Tag>
          </div>
          {block.body ? <p className="lead">{block.body}</p> : null}
        </div>
        <Buttons buttons={block.buttons} />
      </section>
    )
  }
  return (
    <section className="wrap page-intro">
      <Note text={block.eyebrow} className="tilt" style={{ fontSize: 32 }} />
      <Tag className="display display-xl">
        <Highlight text={block.heading} />
      </Tag>
      {block.body ? <p className="lead">{block.body}</p> : null}
      <Buttons buttons={block.buttons} />
    </section>
  )
}

export function InlinePhotoSentenceBlock({ block }: { block: B<'inlinePhotoSentence'> }) {
  return (
    <section className="wrap sentence">
      <p className="big">
        {block.parts?.map((part, i) => {
          if (part.kind === 'photo') {
            return (
              <span key={part.id ?? i}>
                <Photo as="span" media={part.photo} className="pill-photo" label="" />{' '}
              </span>
            )
          }
          if (part.kind === 'underline') {
            return (
              <span key={part.id ?? i} className="underline">
                {part.text}
                <svg viewBox="0 0 400 24" preserveAspectRatio="none" fill="none" stroke="#0DF26B" strokeWidth="6" strokeLinecap="round" aria-hidden="true">
                  <path d="M4 16 C 90 4, 200 22, 396 8" />
                </svg>
              </span>
            )
          }
          return <span key={part.id ?? i}>{part.text} </span>
        })}
      </p>
      <Note text={block.note} style={{ transform: 'rotate(-1.5deg)', transformOrigin: 'left' }} />
    </section>
  )
}

export function BigNumbersBlock({ block }: { block: B<'bigNumbers'> }) {
  return (
    <section className="wrap numbers">
      <div className="grid">
        {block.items?.map((item, i) => (
          <div className="item" key={item.id ?? i}>
            <div className="value">
              {item.value}
              {item.suffix ? <span>{item.suffix}</span> : null}
            </div>
            <Note text={item.caption} />
          </div>
        ))}
      </div>
    </section>
  )
}

export function PhotoWallBlock({ block }: { block: B<'photoWall'> }) {
  return (
    <section className={`band photo-wall ${block.background === 'white' ? '' : 'paper'}`}>
      <div className="wrap" style={{ padding: 0 }}>
        {block.heading || block.intro ? (
          <div className="section-head">
            {block.heading ? <h2 className="display display-m">{block.heading}</h2> : null}
            {block.intro ? <p className="intro">{block.intro}</p> : null}
          </div>
        ) : null}
        <div className="grid">
          {block.photos?.map((p, i) => (
            <div className={`tile ${p.size ?? 'small'}`} key={p.id ?? i}>
              <Photo media={p.image} className="fill" label="" />
              {p.caption ? <span className="sticker">{p.caption}</span> : null}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function PhotoCTABlock({ block }: { block: B<'photoCTA'> }) {
  return (
    <section className="pad-x" style={{ paddingBottom: 120 }}>
      <div className="wrap-wide photo-cta">
        <Photo media={block.image} className="fill" label="" />
        <div className="scrim-left" />
        <div className="content on-dark">
          <Note text={block.note} />
          <h2 className="display">
            <Highlight text={block.heading} />
          </h2>
          {block.body ? <p className="body">{block.body}</p> : null}
          <Buttons buttons={block.buttons?.map((b) => ({ ...b, style: b.style || 'green' }))} onDark />
        </div>
      </div>
    </section>
  )
}

export function PhotoCollageBlock({ block }: { block: B<'photoCollage'> }) {
  return (
    <section className="pad-x">
      <div className="wrap-wide collage">
        <Photo media={block.main} className="main" eager label="" />
        <div className="side">
          <Photo media={block.topRight} label="" />
          <Photo media={block.bottomRight} label="" />
        </div>
      </div>
    </section>
  )
}

/** Splits "*word*" out of the heading so it can be circled by hand. */
function CircledHeading({ text }: { text: string }) {
  const parts = text.split(/(\*[^*]+\*)/g)
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith('*') && part.endsWith('*') ? (
          <span key={i} className="circled">
            {part.slice(1, -1)}
            <svg viewBox="0 0 300 120" preserveAspectRatio="none" fill="none" aria-hidden="true">
              <path
                d="M262 22 C 214 2, 70 4, 26 30 C -6 50, 14 96, 96 108 C 176 118, 286 104, 292 62 C 296 36, 252 18, 196 14"
                stroke="#0DF26B"
                strokeWidth="7"
                strokeLinecap="round"
              />
            </svg>
          </span>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  )
}

export function HeroCollageBlock({ block }: { block: B<'heroCollage'> }) {
  const photos = block.photos ?? []
  const ticker = (block.ticker ?? []).map((t) => t.text).filter(Boolean)
  return (
    <section className="hero-collage">
      <div className="hc-bg" aria-hidden="true" />
      <div className="wrap hc-grid">
        <div className="hc-copy">
          {block.showClock ? (
            <p className="hc-status">
              <span className="dot" aria-hidden="true" />
              <span data-dhaka-clock>Made with care in Dhaka</span>
            </p>
          ) : null}
          <Note text={block.eyebrow} className="tilt hc-eyebrow" />
          <h1 className="display hc-title">
            <CircledHeading text={block.heading} />
          </h1>
          {block.body ? <p className="hc-body">{block.body}</p> : null}
          <Buttons buttons={block.buttons} />
          {block.faces?.length || block.facesNote ? (
            <div className="hc-faces">
              <Faces people={block.faces} small />
              <Note text={block.facesNote} />
            </div>
          ) : null}
        </div>

        <div className="hc-stack" data-parallax>
          {photos.map((p, i) => (
            <figure
              key={p.id ?? i}
              className={`polaroid mat-${p.mat ?? 'white'} ${i === 0 ? 'main' : ''}`}
              style={{ '--i': i } as React.CSSProperties}
            >
              <Photo media={p.image} className="fill" eager={i < 3} label="" />
              {p.caption ? <figcaption className="hand">{p.caption}</figcaption> : null}
            </figure>
          ))}
          {block.pointerNote ? (
            <div className="hc-pointer" aria-hidden="true">
              <p className="hand">{block.pointerNote}</p>
              <svg viewBox="0 0 90 90" fill="none" stroke="#3433FE" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M74 8 C 52 12, 30 30, 24 72" />
                <path d="M12 58 L24 74 L38 62" />
              </svg>
            </div>
          ) : null}
        </div>
      </div>

      {ticker.length ? (
        <div className="hc-ticker" aria-label={ticker.join(', ')}>
          <div className="track" aria-hidden="true">
            {[0, 1].map((copy) => (
              <span className="run" key={copy}>
                {ticker.map((t, i) => (
                  <span key={i}>
                    {t}
                    <i>✳</i>
                  </span>
                ))}
              </span>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  )
}

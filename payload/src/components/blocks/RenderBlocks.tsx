import { RichText } from '@payloadcms/richtext-lexical/react'
import React from 'react'

import type { Page } from '@/payload-types'
import {
  FounderLetterBlock,
  HelpCTABlock,
  JobsListBlock,
  PerksWallBlock,
  ProductIndexBlock,
  ProductShowcaseBlock,
  ReasonsBlock,
  StatementsBlock,
  TeamGridBlock,
  TimelineBlock,
} from './company'
import {
  BigNumbersBlock,
  HeroCollageBlock,
  HeroPhotoBlock,
  InlinePhotoSentenceBlock,
  PageIntroBlock,
  PhotoCollageBlock,
  PhotoCTABlock,
  PhotoWallBlock,
} from './hero'
import { ContactSectionBlock, JournalFeedBlock, NewsletterBlock } from './journal'

type Block = NonNullable<Page['layout']>[number]

export function RenderBlocks({ blocks }: { blocks?: Page['layout'] }) {
  if (!blocks?.length) return null
  return (
    <>
      {blocks.map((block: Block, i) => {
        const key = block.id ?? `${block.blockType}-${i}`
        switch (block.blockType) {
          case 'heroPhoto':
            return <HeroPhotoBlock key={key} block={block} />
          case 'heroCollage':
            return <HeroCollageBlock key={key} block={block} />
          case 'pageIntro':
            return <PageIntroBlock key={key} block={block} isFirst={i === 0} />
          case 'inlinePhotoSentence':
            return <InlinePhotoSentenceBlock key={key} block={block} />
          case 'bigNumbers':
            return <BigNumbersBlock key={key} block={block} />
          case 'photoWall':
            return <PhotoWallBlock key={key} block={block} />
          case 'productIndex':
            return <ProductIndexBlock key={key} block={block} />
          case 'productShowcase':
            return <ProductShowcaseBlock key={key} block={block} />
          case 'founderLetter':
            return <FounderLetterBlock key={key} block={block} />
          case 'photoCTA':
            return <PhotoCTABlock key={key} block={block} />
          case 'helpCTA':
            return <HelpCTABlock key={key} block={block} />
          case 'photoCollage':
            return <PhotoCollageBlock key={key} block={block} />
          case 'timeline':
            return <TimelineBlock key={key} block={block} />
          case 'statements':
            return <StatementsBlock key={key} block={block} />
          case 'teamGrid':
            return <TeamGridBlock key={key} block={block} />
          case 'reasons':
            return <ReasonsBlock key={key} block={block} />
          case 'perksWall':
            return <PerksWallBlock key={key} block={block} />
          case 'jobsList':
            return <JobsListBlock key={key} block={block} />
          case 'journalFeed':
            return <JournalFeedBlock key={key} block={block} />
          case 'newsletter':
            return <NewsletterBlock key={key} block={block} />
          case 'text':
            return (
              <section key={key} className="wrap" style={{ paddingTop: 40, paddingBottom: 100 }}>
                <div className="prose" style={{ maxWidth: block.width === 'wide' ? undefined : 760 }}>
                  <RichText data={block.content} />
                </div>
              </section>
            )
          case 'contactSection':
            return <ContactSectionBlock key={key} block={block} />
          default:
            return null
        }
      })}
    </>
  )
}

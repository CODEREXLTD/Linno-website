import type { Block } from 'payload'

import { buttonsField, linkFields, noteField } from '../fields'

const image = (name = 'image', required = false, description?: string) =>
  ({
    name,
    type: 'upload',
    relationTo: 'media',
    required,
    admin: description ? { description } : undefined,
  }) as const

const heading = (required = true) =>
  ({
    name: 'heading',
    type: 'textarea',
    required,
    admin: {
      rows: 2,
      description: 'Wrap words in *stars* to highlight them, like: Come build things *you are proud of.*',
    },
  }) as const

/* ---------- Shared across pages ---------- */

export const HeroPhoto: Block = {
  slug: 'heroPhoto',
  labels: { singular: 'Hero photo', plural: 'Hero photos' },
  fields: [
    image('image', false, 'A big, warm photo of real people. Landscape works best.'),
    noteField('eyebrow', 'Handwritten line above the heading'),
    heading(),
    { name: 'body', type: 'textarea' },
    buttonsField(),
    {
      type: 'row',
      fields: [
        noteField('pointerNote', 'Handwritten pointer (e.g. "that\'s us!")'),
        {
          name: 'height',
          type: 'select',
          defaultValue: 'tall',
          options: [
            { label: 'Tall', value: 'tall' },
            { label: 'Medium', value: 'medium' },
          ],
        },
      ],
    },
  ],
}

export const HeroCollage: Block = {
  slug: 'heroCollage',
  labels: { singular: 'Hero collage', plural: 'Hero collages' },
  fields: [
    {
      name: 'showClock',
      type: 'checkbox',
      defaultValue: true,
      label: 'Show the live "right now in Dhaka" line',
    },
    noteField('eyebrow', 'Handwritten line above the heading'),
    {
      ...heading(),
      admin: {
        rows: 2,
        description: 'Wrap one word in *stars* to circle it by hand, like: We are 30+ *humans* building software.',
      },
    },
    { name: 'body', type: 'textarea' },
    buttonsField(),
    {
      name: 'photos',
      type: 'array',
      minRows: 3,
      maxRows: 6,
      admin: { description: 'Polaroids on the right. The first one is the big one in the middle.' },
      fields: [
        {
          type: 'row',
          fields: [
            image('image', true),
            { name: 'caption', type: 'text', admin: { description: 'Handwritten under the photo' } },
            {
              name: 'mat',
              type: 'select',
              defaultValue: 'white',
              options: [
                { label: 'White', value: 'white' },
                { label: 'Blue', value: 'blue' },
                { label: 'Green', value: 'green' },
                { label: 'Violet', value: 'violet' },
                { label: 'Peach', value: 'peach' },
                { label: 'Indigo', value: 'indigo' },
              ],
            },
          ],
        },
      ],
    },
    noteField('pointerNote', 'Handwritten pointer to the big photo (e.g. "that\'s us!")'),
    {
      type: 'row',
      fields: [
        { name: 'faces', type: 'relationship', relationTo: 'team', hasMany: true, admin: { description: 'Small round faces under the buttons' } },
        noteField('facesNote', 'Handwritten line next to the faces'),
      ],
    },
    {
      name: 'ticker',
      type: 'array',
      admin: { description: 'Words that scroll along the bottom. Leave empty to hide the strip.' },
      fields: [{ name: 'text', type: 'text', required: true }],
    },
  ],
}

export const PageIntro: Block = {
  slug: 'pageIntro',
  labels: { singular: 'Page intro', plural: 'Page intros' },
  fields: [
    noteField('eyebrow', 'Handwritten line above the heading'),
    heading(),
    { name: 'body', type: 'textarea' },
    {
      name: 'layout',
      type: 'select',
      defaultValue: 'stacked',
      options: [
        { label: 'Heading, then text below', value: 'stacked' },
        { label: 'Heading left, text right', value: 'split' },
      ],
    },
    buttonsField('buttons', 3),
  ],
}

export const InlinePhotoSentence: Block = {
  slug: 'inlinePhotoSentence',
  labels: { singular: 'Sentence with photos', plural: 'Sentences with photos' },
  fields: [
    {
      name: 'parts',
      type: 'array',
      required: true,
      admin: {
        description:
          'Build the sentence piece by piece. Add a photo part to set a small round photo inside the text.',
      },
      fields: [
        {
          name: 'kind',
          type: 'select',
          required: true,
          defaultValue: 'text',
          options: [
            { label: 'Text', value: 'text' },
            { label: 'Photo', value: 'photo' },
            { label: 'Underlined text', value: 'underline' },
          ],
        },
        { name: 'text', type: 'text', admin: { condition: (_, s) => s?.kind !== 'photo' } },
        { ...image('photo'), admin: { condition: (_, s) => s?.kind === 'photo' } },
      ],
    },
    noteField(),
  ],
}

export const BigNumbers: Block = {
  slug: 'bigNumbers',
  labels: { singular: 'Big numbers', plural: 'Big numbers' },
  fields: [
    {
      name: 'items',
      type: 'array',
      minRows: 1,
      maxRows: 6,
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'value', type: 'text', required: true, admin: { width: '30%' } },
            { name: 'suffix', type: 'text', defaultValue: '+', admin: { width: '15%' } },
            noteField('caption', 'Handwritten caption'),
          ],
        },
      ],
    },
  ],
}

export const PhotoWall: Block = {
  slug: 'photoWall',
  labels: { singular: 'Photo wall', plural: 'Photo walls' },
  fields: [
    { name: 'heading', type: 'text' },
    { name: 'intro', type: 'textarea' },
    {
      name: 'background',
      type: 'select',
      defaultValue: 'paper',
      options: [
        { label: 'Warm paper', value: 'paper' },
        { label: 'White', value: 'white' },
      ],
    },
    {
      name: 'photos',
      type: 'array',
      minRows: 1,
      fields: [
        image('image', true),
        noteField('caption', 'Handwritten sticker'),
        {
          name: 'size',
          type: 'select',
          defaultValue: 'small',
          options: [
            { label: 'Small', value: 'small' },
            { label: 'Large (2×2)', value: 'large' },
            { label: 'Tall (1×2)', value: 'tall' },
            { label: 'Wide (2×1)', value: 'wide' },
          ],
        },
      ],
    },
  ],
}

export const ProductIndex: Block = {
  slug: 'productIndex',
  labels: { singular: 'Product list', plural: 'Product lists' },
  fields: [
    { name: 'heading', type: 'text', defaultValue: 'What we make.' },
    noteField(),
    {
      name: 'linkTo',
      type: 'text',
      defaultValue: '/products',
      admin: { description: 'Where each row links' },
    },
  ],
}

export const ProductShowcase: Block = {
  slug: 'productShowcase',
  labels: { singular: 'Product showcase', plural: 'Product showcases' },
  admin: { disableBlockName: true },
  fields: [
    {
      name: 'brand',
      type: 'select',
      required: true,
      options: [
        { label: 'New from Linno', value: 'linno' },
        { label: 'WPFunnels family', value: 'wpfunnels' },
        { label: 'RexTheme family', value: 'rextheme' },
      ],
    },
    { name: 'label', type: 'text', admin: { description: 'e.g. The WPFunnels family' } },
    {
      name: 'background',
      type: 'select',
      defaultValue: 'white',
      options: [
        { label: 'White', value: 'white' },
        { label: 'Warm paper', value: 'paper' },
      ],
    },
  ],
}

export const FounderLetter: Block = {
  slug: 'founderLetter',
  labels: { singular: 'Founder letter', plural: 'Founder letters' },
  fields: [
    image('photo'),
    noteField('sticker', 'Sticker on the photo'),
    { name: 'eyebrow', type: 'text', defaultValue: 'A letter from our founder' },
    { name: 'lead', type: 'textarea', required: true },
    { name: 'body', type: 'textarea' },
    { name: 'signatureName', type: 'text' },
    { name: 'showSignature', type: 'checkbox', defaultValue: true },
  ],
}

export const PhotoCTA: Block = {
  slug: 'photoCTA',
  labels: { singular: 'Photo call to action', plural: 'Photo calls to action' },
  fields: [
    image(),
    noteField(),
    heading(),
    { name: 'body', type: 'textarea' },
    buttonsField('buttons', 1),
  ],
}

export const HelpCTA: Block = {
  slug: 'helpCTA',
  labels: { singular: 'Talk-to-us strip', plural: 'Talk-to-us strips' },
  fields: [
    {
      name: 'faces',
      type: 'relationship',
      relationTo: 'team',
      hasMany: true,
      maxRows: 4,
      admin: { description: 'Team members whose photos appear in the circle stack' },
    },
    noteField(),
    heading(),
    buttonsField('buttons', 1),
  ],
}

/* ---------- Our story ---------- */

export const PhotoCollage: Block = {
  slug: 'photoCollage',
  labels: { singular: 'Photo collage (3)', plural: 'Photo collages' },
  fields: [
    image('main', true, 'Big photo on the left'),
    image('topRight', true),
    image('bottomRight', true),
  ],
}

export const Timeline: Block = {
  slug: 'timeline',
  labels: { singular: 'Timeline', plural: 'Timelines' },
  fields: [
    { name: 'heading', type: 'text', defaultValue: 'How we got here.' },
    {
      name: 'items',
      type: 'array',
      minRows: 1,
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'year', type: 'text', required: true, admin: { width: '25%' } },
            { name: 'title', type: 'text', required: true, admin: { width: '75%' } },
          ],
        },
        { name: 'body', type: 'textarea' },
        noteField(),
        image('image'),
      ],
    },
  ],
}

export const Statements: Block = {
  slug: 'statements',
  labels: { singular: 'Big statements (dark)', plural: 'Big statements' },
  fields: [
    noteField(),
    {
      name: 'items',
      type: 'array',
      minRows: 1,
      fields: [
        {
          name: 'text',
          type: 'text',
          required: true,
          admin: { description: 'Wrap words in *stars* to colour them green' },
        },
      ],
    },
    { name: 'footnote', type: 'textarea' },
  ],
}

export const TeamGrid: Block = {
  slug: 'teamGrid',
  labels: { singular: 'Team grid', plural: 'Team grids' },
  fields: [
    { name: 'heading', type: 'text', defaultValue: 'The people.' },
    noteField(),
    {
      name: 'show',
      type: 'select',
      defaultValue: 'all',
      options: [
        { label: 'Everyone on the team', value: 'all' },
        { label: 'Only people I pick', value: 'picked' },
      ],
    },
    {
      name: 'people',
      type: 'relationship',
      relationTo: 'team',
      hasMany: true,
      admin: { condition: (_, s) => s?.show === 'picked' },
    },
    buttonsField('buttons', 1),
    noteField('buttonNote', 'Handwritten note beside the button'),
  ],
}

/* ---------- Careers ---------- */

export const Reasons: Block = {
  slug: 'reasons',
  labels: { singular: 'Reasons list', plural: 'Reasons lists' },
  fields: [
    { name: 'heading', type: 'text', required: true },
    {
      name: 'items',
      type: 'array',
      minRows: 1,
      fields: [noteField('title', 'Handwritten title'), { name: 'body', type: 'textarea' }],
    },
  ],
}

export const PerksWall: Block = {
  slug: 'perksWall',
  labels: { singular: 'Perks wall', plural: 'Perks walls' },
  fields: [
    { name: 'heading', type: 'text', required: true },
    noteField(),
    {
      name: 'photoPerks',
      type: 'array',
      maxRows: 6,
      fields: [image('image', true), noteField('caption', 'Handwritten caption')],
    },
    { name: 'otherPerks', type: 'array', fields: [{ name: 'label', type: 'text', required: true }] },
  ],
}

export const JobsList: Block = {
  slug: 'jobsList',
  labels: { singular: 'Open roles', plural: 'Open roles' },
  fields: [
    { name: 'heading', type: 'text', defaultValue: 'Open roles.' },
    noteField(),
    { name: 'emptyText', type: 'text', defaultValue: 'No open roles right now, but we still want to hear from you.' },
    {
      name: 'portfolio',
      type: 'group',
      fields: [
        image('photo'),
        noteField('note'),
        { name: 'text', type: 'text' },
        ...linkFields(),
      ],
    },
  ],
}

/* ---------- Journal ---------- */

export const JournalFeed: Block = {
  slug: 'journalFeed',
  labels: { singular: 'Journal feed', plural: 'Journal feeds' },
  fields: [
    { name: 'showFeatured', type: 'checkbox', defaultValue: true, label: 'Show the newest featured post large' },
    { name: 'limit', type: 'number', defaultValue: 60, min: 1, max: 200 },
  ],
}

export const Newsletter: Block = {
  slug: 'newsletter',
  labels: { singular: 'Newsletter signup', plural: 'Newsletter signups' },
  fields: [
    noteField(),
    { name: 'heading', type: 'text', required: true },
    {
      name: 'formAction',
      type: 'text',
      admin: { description: 'Optional: the URL your email tool gives you for signups (Mail Mint, Mailchimp…)' },
    },
  ],
}

/* ---------- Contact ---------- */

export const ContactSection: Block = {
  slug: 'contactSection',
  labels: { singular: 'Contact form', plural: 'Contact forms' },
  fields: [
    image('photo'),
    noteField('photoNote', 'Handwritten line on the photo'),
    { name: 'heading', type: 'text', required: true },
    { name: 'body', type: 'textarea' },
    noteField('facesNote', 'Handwritten line by the faces'),
    { name: 'faces', type: 'relationship', relationTo: 'team', hasMany: true, maxRows: 4 },
    {
      name: 'topics',
      type: 'array',
      fields: [{ name: 'label', type: 'text', required: true }],
    },
    noteField('successNote', 'Handwritten thank-you'),
    { name: 'successText', type: 'text' },
    {
      name: 'quickLinks',
      type: 'array',
      maxRows: 4,
      fields: [noteField('title', 'Handwritten title'), { name: 'body', type: 'text' }, { name: 'url', type: 'text' }],
    },
  ],
}

/* ---------- General ---------- */

export const TextBlock: Block = {
  slug: 'text',
  labels: { singular: 'Text', plural: 'Text' },
  fields: [
    { name: 'content', type: 'richText', required: true },
    {
      name: 'width',
      type: 'select',
      defaultValue: 'narrow',
      options: [
        { label: 'Narrow (easy reading)', value: 'narrow' },
        { label: 'Wide', value: 'wide' },
      ],
    },
  ],
}

export const pageBlocks: Block[] = [
  TextBlock,
  HeroPhoto,
  HeroCollage,
  PageIntro,
  InlinePhotoSentence,
  BigNumbers,
  PhotoWall,
  ProductIndex,
  ProductShowcase,
  FounderLetter,
  PhotoCTA,
  HelpCTA,
  PhotoCollage,
  Timeline,
  Statements,
  TeamGrid,
  Reasons,
  PerksWall,
  JobsList,
  JournalFeed,
  Newsletter,
  ContactSection,
]

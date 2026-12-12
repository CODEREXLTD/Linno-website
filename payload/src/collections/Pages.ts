import type { CollectionConfig } from 'payload'

import { rebuildAfterChange, rebuildAfterDelete } from '../utilities/rebuild'

import { isEditor, publishedOrLoggedIn } from '../access'
import { pageBlocks } from '../blocks'
import { seoFields, slugField } from '../fields'
import { previewPath } from '../utilities/preview'

export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: { singular: 'Page', plural: 'Pages' },
  admin: {
    useAsTitle: 'title',
    group: 'Website',
    defaultColumns: ['title', 'slug', '_status', 'updatedAt'],
    description: 'Every page is built from sections you can add, remove and reorder.',
    livePreview: {
      url: ({ data }) => previewPath({ collection: 'pages', slug: data?.slug as string }),
    },
    preview: (data) => previewPath({ collection: 'pages', slug: data?.slug as string }),
  },
  access: {
    read: publishedOrLoggedIn,
    create: isEditor,
    update: isEditor,
    delete: isEditor,
  },
  versions: {
    drafts: {
      autosave: { interval: 800 },
      schedulePublish: true,
    },
    maxPerDoc: 30,
  },
  hooks: { afterChange: [rebuildAfterChange], afterDelete: [rebuildAfterDelete] },
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField('title', 'Use "home" for the homepage. Other pages live at /their-slug.'),
    {
      name: 'layout',
      label: 'Sections',
      type: 'blocks',
      blocks: pageBlocks,
      admin: { initCollapsed: true },
    },
    seoFields,
  ],
}

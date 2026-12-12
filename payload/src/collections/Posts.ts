import type { CollectionConfig } from 'payload'

import { rebuildAfterChange, rebuildAfterDelete } from '../utilities/rebuild'

import { editorOrOwnPost, hasRole, isLoggedIn, publishedOrLoggedIn } from '../access'
import { seoFields, slugField } from '../fields'
import { previewPath } from '../utilities/preview'

export const Posts: CollectionConfig = {
  slug: 'posts',
  labels: { singular: 'Journal post', plural: 'Journal' },
  admin: {
    useAsTitle: 'title',
    group: 'Website',
    defaultColumns: ['title', 'category', 'author', '_status', 'publishedAt'],
    livePreview: {
      url: ({ data }) => previewPath({ collection: 'posts', slug: data?.slug as string }),
    },
    preview: (data) => previewPath({ collection: 'posts', slug: data?.slug as string }),
  },
  access: {
    read: publishedOrLoggedIn,
    create: isLoggedIn,
    update: editorOrOwnPost,
    delete: editorOrOwnPost,
  },
  versions: {
    drafts: { autosave: { interval: 800 }, schedulePublish: true },
    maxPerDoc: 30,
  },
  hooks: {
    afterChange: [rebuildAfterChange],
    afterDelete: [rebuildAfterDelete],
    beforeChange: [
      ({ req, data, operation }) => {
        if (operation === 'create' && req.user) data.createdBy = req.user.id
        // Authors write; editors publish.
        if (hasRole(req.user, 'author') && !hasRole(req.user, 'admin', 'editor')) {
          if (data._status === 'published') data._status = 'draft'
        }
        if (data._status === 'published' && !data.publishedAt) data.publishedAt = new Date().toISOString()
        return data
      },
    ],
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'excerpt', type: 'textarea', admin: { description: 'One or two sentences for the journal list' } },
    { name: 'heroImage', type: 'upload', relationTo: 'media' },
    { name: 'content', type: 'richText' },
    slugField(),
    {
      name: 'category',
      type: 'select',
      defaultValue: 'life',
      admin: { position: 'sidebar' },
      options: [
        { label: 'Product', value: 'product' },
        { label: 'Engineering', value: 'engineering' },
        { label: 'Life at Linno', value: 'life' },
        { label: 'Growth', value: 'growth' },
        { label: 'Events & community', value: 'events' },
        { label: 'WordPress tips', value: 'wordpress' },
      ],
    },
    { name: 'author', type: 'relationship', relationTo: 'team', admin: { position: 'sidebar' } },
    {
      name: 'authorName',
      type: 'text',
      admin: { position: 'sidebar', description: 'Shown when no team member is picked (e.g. Linno Team)' },
    },
    {
      name: 'originalUrl',
      type: 'text',
      admin: { position: 'sidebar', readOnly: true, description: 'Where this post lived on the old blog' },
    },
    { name: 'featured', type: 'checkbox', admin: { position: 'sidebar' } },
    {
      name: 'readMinutes',
      label: 'Minutes to read',
      type: 'number',
      min: 1,
      admin: { position: 'sidebar' },
    },
    {
      name: 'publishedAt',
      type: 'date',
      admin: { position: 'sidebar', date: { pickerAppearance: 'dayAndTime' } },
    },
    {
      name: 'createdBy',
      type: 'relationship',
      relationTo: 'users',
      access: { update: () => false },
      admin: { position: 'sidebar', readOnly: true },
    },
    seoFields,
  ],
}

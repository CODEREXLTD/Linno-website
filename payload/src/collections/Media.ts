import type { CollectionConfig } from 'payload'

import { anyone, isEditor, isLoggedIn } from '../access'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Photo or file', plural: 'Photos & files' },
  admin: {
    group: 'Library',
    defaultColumns: ['filename', 'alt', 'updatedAt'],
  },
  access: {
    read: anyone,
    create: isLoggedIn,
    update: isLoggedIn,
    delete: isEditor,
  },
  fields: [
    {
      name: 'alt',
      label: 'Description (for screen readers and SEO)',
      type: 'text',
      required: true,
    },
  ],
  upload: {
    // Image resizing needs sharp, which does not run on Cloudflare Workers yet.
    crop: false,
    focalPoint: false,
    mimeTypes: ['image/*', 'video/mp4', 'application/pdf'],
  },
}

import type { CollectionConfig } from 'payload'

import { rebuildAfterChange, rebuildAfterDelete } from '../utilities/rebuild'

import { isEditor, publishedOrLoggedIn } from '../access'

export const Jobs: CollectionConfig = {
  slug: 'jobs',
  labels: { singular: 'Open role', plural: 'Open roles' },
  admin: {
    useAsTitle: 'title',
    group: 'Company',
    defaultColumns: ['title', 'team', 'location', '_status'],
    description: 'Publish a role to show it on the careers page. Unpublish it when it is filled.',
  },
  defaultSort: 'order',
  access: { read: publishedOrLoggedIn, create: isEditor, update: isEditor, delete: isEditor },
  versions: { drafts: { schedulePublish: true } },
  hooks: { afterChange: [rebuildAfterChange], afterDelete: [rebuildAfterDelete] },
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      type: 'row',
      fields: [
        { name: 'team', type: 'text', admin: { description: 'e.g. Engineering' } },
        {
          name: 'location',
          type: 'select',
          defaultValue: 'onsite',
          options: [
            { label: 'On-site, Dhaka', value: 'onsite' },
            { label: 'Remote', value: 'remote' },
            { label: 'Hybrid', value: 'hybrid' },
          ],
        },
        {
          name: 'type',
          type: 'select',
          defaultValue: 'fulltime',
          options: [
            { label: 'Full time', value: 'fulltime' },
            { label: 'Part time', value: 'parttime' },
            { label: 'Contract', value: 'contract' },
            { label: 'Internship', value: 'internship' },
          ],
        },
        { name: 'level', type: 'text', admin: { description: 'e.g. Mid-level' } },
      ],
    },
    {
      name: 'applyUrl',
      type: 'text',
      required: true,
      admin: { description: 'Where people apply (job board link or mailto:)' },
    },
    { name: 'order', type: 'number', defaultValue: 100, admin: { position: 'sidebar' } },
  ],
}

import type { CollectionConfig } from 'payload'

import { rebuildAfterChange, rebuildAfterDelete } from '../utilities/rebuild'

import { anyone, isEditor } from '../access'

export const Team: CollectionConfig = {
  slug: 'team',
  labels: { singular: 'Team member', plural: 'Team' },
  admin: {
    useAsTitle: 'name',
    group: 'Company',
    defaultColumns: ['name', 'role', 'active', 'order'],
    description: 'People shown on the website. Untick "On the website" when someone leaves.',
  },
  defaultSort: 'order',
  access: { read: anyone, create: isEditor, update: isEditor, delete: isEditor },
  hooks: { afterChange: [rebuildAfterChange], afterDelete: [rebuildAfterDelete] },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true },
        {
          name: 'nickname',
          type: 'text',
          admin: { description: 'Shown in handwriting under the photo (e.g. Lincoln)' },
        },
      ],
    },
    { name: 'role', type: 'text', required: true },
    { name: 'photo', type: 'upload', relationTo: 'media' },
    {
      name: 'department',
      type: 'select',
      hasMany: true,
      options: ['leadership', 'engineering', 'design', 'marketing', 'support', 'operations', 'financial'].map(
        (v) => ({ label: v[0].toUpperCase() + v.slice(1), value: v }),
      ),
    },
    {
      type: 'row',
      fields: [
        { name: 'order', type: 'number', defaultValue: 100, admin: { description: 'Lower shows first' } },
        { name: 'active', label: 'On the website', type: 'checkbox', defaultValue: true },
      ],
    },
  ],
}

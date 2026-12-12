import type { CollectionConfig } from 'payload'

import { rebuildAfterChange, rebuildAfterDelete } from '../utilities/rebuild'

import { anyone, isEditor } from '../access'

export const Products: CollectionConfig = {
  slug: 'products',
  labels: { singular: 'Product', plural: 'Products' },
  admin: {
    useAsTitle: 'name',
    group: 'Company',
    defaultColumns: ['name', 'brand', 'order'],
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
          name: 'brand',
          type: 'select',
          required: true,
          options: [
            { label: 'Linno', value: 'linno' },
            { label: 'WPFunnels', value: 'wpfunnels' },
            { label: 'RexTheme', value: 'rextheme' },
          ],
        },
        { name: 'order', type: 'number', defaultValue: 100 },
      ],
    },
    {
      name: 'badge',
      type: 'text',
      admin: { description: 'Optional small label, e.g. New or Early access' },
    },
    {
      name: 'oneLiner',
      type: 'text',
      required: true,
      admin: { description: 'Short line for the homepage product list' },
    },
    {
      name: 'problem',
      type: 'text',
      admin: { description: 'Handwritten tag on the screenshot, e.g. "the problem: visitors who don\'t buy"' },
    },
    { name: 'description', type: 'textarea', required: true },
    { name: 'screenshot', type: 'upload', relationTo: 'media' },
    {
      type: 'row',
      fields: [
        { name: 'url', type: 'text', required: true },
        { name: 'buttonLabel', type: 'text', defaultValue: 'Learn more' },
      ],
    },
  ],
}

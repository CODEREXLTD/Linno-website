import type { Field } from 'payload'

/** A button or link. `url` takes a site path like /careers or a full https:// address. */
export const linkFields = (opts: { withStyle?: boolean } = {}): Field[] => [
  {
    type: 'row',
    fields: [
      { name: 'label', type: 'text', required: true, admin: { width: '40%' } },
      {
        name: 'url',
        type: 'text',
        required: true,
        admin: { width: '40%', description: 'A page path like /careers, or a full https:// link' },
      },
      ...(opts.withStyle
        ? ([
            {
              name: 'style',
              type: 'select',
              defaultValue: 'primary',
              admin: { width: '20%' },
              options: [
                { label: 'Solid', value: 'primary' },
                { label: 'Outline', value: 'outline' },
                { label: 'Green', value: 'green' },
                { label: 'Dark', value: 'dark' },
              ],
            },
          ] as Field[])
        : []),
    ],
  },
]

export const buttonsField = (name = 'buttons', maxRows = 2): Field => ({
  name,
  type: 'array',
  maxRows,
  labels: { singular: 'Button', plural: 'Buttons' },
  fields: linkFields({ withStyle: true }),
})

/** The handwritten Caveat notes that give the design its human voice. */
export const noteField = (name = 'note', label = 'Handwritten note'): Field => ({
  name,
  label,
  type: 'text',
  admin: { description: 'Shown in handwriting. Keep it short and casual.' },
})

export const slugField = (
  from = 'title',
  description = 'The address of this item. Use lowercase words joined by dashes.',
): Field => ({
  name: 'slug',
  type: 'text',
  required: true,
  unique: true,
  index: true,
  admin: {
    position: 'sidebar',
    description,
  },
  hooks: {
    beforeValidate: [
      ({ value, data }) => {
        const source = (value as string) || (data?.[from] as string) || ''
        return source
          .toString()
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9\s-]/g, '')
          .replace(/\s+/g, '-')
          .replace(/-+/g, '-')
      },
    ],
  },
})

export const seoFields: Field = {
  name: 'meta',
  label: 'Search & sharing',
  type: 'group',
  admin: { position: 'sidebar' },
  fields: [
    { name: 'title', type: 'text', admin: { description: 'Defaults to the page title' } },
    { name: 'description', type: 'textarea', maxLength: 180 },
    { name: 'image', type: 'upload', relationTo: 'media' },
  ],
}

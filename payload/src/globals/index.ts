import type { GlobalConfig } from 'payload'

import { anyone, isEditor } from '../access'
import { linkFields, noteField } from '../fields'
import { rebuildAfterGlobalChange } from '../utilities/rebuild'

export const Header: GlobalConfig = {
  slug: 'header',
  label: 'Menu',
  admin: { group: 'Website' },
  access: { read: anyone, update: isEditor },
  versions: { drafts: true, max: 20 },
  hooks: { afterChange: [rebuildAfterGlobalChange] },
  fields: [
    { name: 'logo', type: 'upload', relationTo: 'media', admin: { description: 'Logo for light backgrounds' } },
    {
      name: 'links',
      type: 'array',
      maxRows: 7,
      fields: linkFields(),
    },
    {
      name: 'cta',
      label: 'Button',
      type: 'group',
      fields: [...linkFields(), { name: 'showDot', type: 'checkbox', defaultValue: true, label: 'Show green "online" dot' }],
    },
  ],
}

export const Footer: GlobalConfig = {
  slug: 'footer',
  label: 'Footer',
  admin: { group: 'Website' },
  access: { read: anyone, update: isEditor },
  versions: { drafts: true, max: 20 },
  hooks: { afterChange: [rebuildAfterGlobalChange] },
  fields: [
    { name: 'logo', type: 'upload', relationTo: 'media', admin: { description: 'Logo for dark backgrounds (shown very large)' } },
    noteField(),
    { name: 'headline', type: 'text' },
    { name: 'address', type: 'textarea', admin: { description: 'Company name, address and email. Line breaks are kept.' } },
    {
      name: 'columns',
      type: 'array',
      maxRows: 4,
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'links', type: 'array', fields: linkFields() },
      ],
    },
    { name: 'legal', type: 'text' },
    { name: 'privacyUrl', type: 'text', defaultValue: '/privacy' },
  ],
}

export const SiteSettings: GlobalConfig = {
  slug: 'settings',
  label: 'Site settings',
  admin: { group: 'Settings' },
  access: { read: anyone, update: isEditor },
  fields: [
    { name: 'siteName', type: 'text', defaultValue: 'Linno' },
    { name: 'tagline', type: 'text', defaultValue: 'Innovation. Fueled by People.' },
    { name: 'defaultShareImage', type: 'upload', relationTo: 'media' },
    {
      name: 'notifyEmail',
      type: 'email',
      admin: { description: 'Where new contact-form messages should be emailed (needs an email adapter, see README)' },
    },
  ],
}

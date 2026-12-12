import type { CollectionConfig } from 'payload'

import { isAdmin, isEditor } from '../access'

/** Messages sent through the contact form. */
export const Messages: CollectionConfig = {
  slug: 'messages',
  labels: { singular: 'Message', plural: 'Inbox' },
  admin: {
    useAsTitle: 'name',
    group: 'Inbox',
    defaultColumns: ['name', 'email', 'topic', 'createdAt'],
  },
  access: {
    // Visitors send messages through the site's form (a server action with spam checks),
    // not through the public API.
    create: isEditor,
    read: isEditor,
    update: isEditor,
    delete: isAdmin,
  },
  fields: [
    { name: 'name', type: 'text', required: true, maxLength: 120 },
    { name: 'email', type: 'email', required: true },
    { name: 'topic', type: 'text', maxLength: 120 },
    { name: 'message', type: 'textarea', maxLength: 5000 },
    { name: 'handled', type: 'checkbox', admin: { position: 'sidebar' } },
  ],
}

/** Newsletter signups, used when no external form address is set. */
export const Subscribers: CollectionConfig = {
  slug: 'subscribers',
  labels: { singular: 'Subscriber', plural: 'Subscribers' },
  admin: { useAsTitle: 'email', group: 'Inbox' },
  access: { create: isEditor, read: isEditor, update: isEditor, delete: isEditor },
  fields: [{ name: 'email', type: 'email', required: true, unique: true }],
}

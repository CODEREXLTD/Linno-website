import type { Access, FieldAccess, Where } from 'payload'

export type Role = 'admin' | 'editor' | 'author'

type UserLike = { roles?: Role[] | null } | null | undefined

export const hasRole = (user: UserLike, ...roles: Role[]): boolean =>
  Boolean(user?.roles?.some((role) => roles.includes(role)))

/** Admins only. */
export const isAdmin: Access = ({ req: { user } }) => hasRole(user, 'admin')

export const isAdminField: FieldAccess = ({ req: { user } }) => hasRole(user, 'admin')

/** Admins and editors: the people who run the site day to day. */
export const isEditor: Access = ({ req: { user } }) => hasRole(user, 'admin', 'editor')

/** Anyone with an account (admin, editor or author). */
export const isLoggedIn: Access = ({ req: { user } }) => Boolean(user)

/** Anyone can read. */
export const anyone: Access = () => true

/**
 * Visitors only see published documents. Logged-in team members also see drafts,
 * which is what makes previews work.
 */
export const publishedOrLoggedIn: Access = ({ req: { user } }) => {
  if (user) return true
  const published: Where = { _status: { equals: 'published' } }
  return published
}

/** Editors can change any post; authors only their own. */
export const editorOrOwnPost: Access = ({ req: { user } }) => {
  if (!user) return false
  if (hasRole(user, 'admin', 'editor')) return true
  const own: Where = { createdBy: { equals: user.id } }
  return own
}

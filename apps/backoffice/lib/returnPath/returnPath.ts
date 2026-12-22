/** invariant: they open without a session, and are never a page to go back to. */
export const ACCESS_PATHS: ReadonlyArray<string> = [
  '/login',
  '/forgot-password',
  '/reset-password',
  '/invite'
]

export const HOME_PATH = '/home'

const BASE = 'http://panel.invalid'

/** invariant: a path of the Painel without its query, or `null`; the URL
 * parser is what a browser would follow, so `//host` and `/\host` are out. */
export function returnPath(value: unknown): string | null {
  if (typeof value !== 'string' || !value.startsWith('/')) return null
  if (!URL.canParse(value, BASE)) return null
  const { origin, pathname } = new URL(value, BASE)
  if (origin !== BASE || pathname.startsWith('//')) return null
  if (pathname === '/' || pathname === HOME_PATH) return null
  return [...ACCESS_PATHS, '/api'].some(
    path => pathname === path || pathname.startsWith(`${path}/`)
  )
    ? null
    : pathname
}

/** The login address that brings the person back to `path` afterwards. */
export function loginPath(
  path: string,
  { expired = false }: { expired?: boolean } = {}
): string {
  const query = new URLSearchParams()
  if (expired) query.set('session', 'expired')
  const from = returnPath(path)
  if (from) query.set('from', from)
  return query.size > 0 ? `/login?${query}` : '/login'
}

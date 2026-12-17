import type { Role } from '~/types/profile'

// invariant: the first role found in this order is the one shown.
const PRECEDENCE: ReadonlyArray<Role> = [
  'admin',
  'secretaria',
  'mentor',
  'lider'
]

// hazard: the payload is decoded without checking the signature; it only
// picks a label to show, and the backend still authorizes every call.
export function roleFromToken(accessToken: string): Role | null {
  const payload = accessToken.split('.')[1]
  if (!payload) return null
  let claims: unknown
  try {
    claims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'))
  } catch {
    return null
  }
  if (typeof claims !== 'object' || claims === null || !('roles' in claims))
    return null
  const { roles } = claims
  if (!Array.isArray(roles)) return null
  return PRECEDENCE.find(role => roles.includes(role)) ?? null
}

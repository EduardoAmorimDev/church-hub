import type { PanelRole } from '~/types/settings'

/** invariant: `cancelled` only happens to an invite. */
export type LinkProblem = 'expired' | 'used' | 'cancelled' | 'invalid'

type UnusableLink =
  | { kind: 'problem'; problem: LinkProblem }
  | { kind: 'unavailable' }

export type ResetLink = { kind: 'valid' } | UnusableLink

export type InviteLink =
  | { kind: 'valid'; email: string; name: string; roles: PanelRole[] }
  | UnusableLink

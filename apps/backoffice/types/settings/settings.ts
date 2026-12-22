import type { Role } from '~/types/profile'

/** invariant: `lider` is neither given nor taken in the settings. */
export type PanelRole = Exclude<Role, 'lider'>

export type MyProfile = { name: string; phone: string; email: string }

export type PasswordInput = { currentPassword: string; newPassword: string }

export type PanelUser = {
  id: string
  name: string
  email: string
  roles: PanelRole[]
  /** invariant: the GCs of a mentor's carteira; empty for anyone else. */
  groupIds: string[]
  isSelf: boolean
}

export type PanelInvite = {
  id: string
  email: string
  roles: PanelRole[]
  status: 'pending' | 'expired'
}

export type PanelAccess = { users: PanelUser[]; invites: PanelInvite[] }

export type AccessInput = { roles: PanelRole[]; groupIds: string[] }

export type InviteInput = { email: string; roles: PanelRole[] }

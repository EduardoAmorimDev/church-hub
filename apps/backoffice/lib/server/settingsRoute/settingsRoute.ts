import 'server-only'

import { NextResponse } from 'next/server'
import { outOfContract } from '~/lib/server/requestRoute'
import { relayData } from '~/lib/server/visitorRoute'
import type {
  MyProfile,
  PanelAccess,
  PanelInvite,
  PanelRole,
  PanelUser
} from '~/types/settings'

const PANEL_ROLES: ReadonlyArray<PanelRole> = ['admin', 'mentor', 'secretaria']

export const NO_ROLE_MESSAGE = 'Escolha pelo menos um papel.'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)
const isText = (value: unknown): value is string => typeof value === 'string'
const isTexts = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every(isText)

/** invariant: `null` when the list is empty or holds any other role. */
export function panelRoles(value: unknown): PanelRole[] | null {
  if (!isTexts(value) || value.length === 0) return null
  const roles = PANEL_ROLES.filter(role => value.includes(role))
  return roles.length === new Set(value).size ? roles : null
}

// invariant: each parser copies only the contract's fields, so an invite
// `link` or `token` the backend might add never reaches the browser.
export function toProfile(value: unknown): MyProfile | null {
  if (!isRecord(value)) return null
  const { nome, telefone, email } = value
  return isText(nome) && isText(telefone) && isText(email)
    ? { name: nome, phone: telefone, email }
    : null
}

export function toUser(value: unknown): PanelUser | null {
  if (!isRecord(value)) return null
  const { idPessoa, nome, email, carteira, voce } = value
  const roles = panelRoles(value.papeis)
  if (!isText(idPessoa) || !isText(nome) || !isText(email)) return null
  if (!isTexts(carteira) || typeof voce !== 'boolean' || !roles) return null
  return {
    id: idPessoa,
    name: nome,
    email,
    roles,
    groupIds: carteira,
    isSelf: voce
  }
}

const STATUS: ReadonlyMap<unknown, PanelInvite['status']> = new Map([
  ['pendente', 'pending'],
  ['expirado', 'expired']
])

export function toInvite(value: unknown): PanelInvite | null {
  if (!isRecord(value)) return null
  const { idConvite, email } = value
  const roles = panelRoles(value.papeis)
  const status = STATUS.get(value.situacao)
  return isText(idConvite) && isText(email) && roles && status
    ? { id: idConvite, email, roles, status }
    : null
}

function every<T>(
  value: unknown,
  parse: (item: unknown) => T | null
): T[] | null {
  if (!Array.isArray(value)) return null
  const items: T[] = []
  for (const item of value) {
    const parsed = parse(item)
    if (parsed === null) return null
    items.push(parsed)
  }
  return items
}

export function toAccess(value: unknown): PanelAccess | null {
  if (!isRecord(value)) return null
  const users = every(value.usuarios, toUser)
  const invites = every(value.convites, toInvite)
  return users && invites ? { users, invites } : null
}

/** invariant: a 204 and an error pass as they are; a body off contract is
 * the 502 the screen shows. */
export async function relayParsed<T>(
  res: Response,
  parse: (value: unknown) => T | null
): Promise<NextResponse> {
  if (res.status === 204 || !res.ok) return relayData(res)
  const body: unknown = await res.json().catch(() => null)
  const data = parse(isRecord(body) ? body.data : undefined)
  return data === null
    ? outOfContract()
    : NextResponse.json({ data }, { status: res.status })
}

/** why: the backend answers `{}` to a removal and 204 when there was nothing
 * to remove; the browser needs to tell them apart. */
export async function relayRemoval(res: Response): Promise<NextResponse> {
  if (res.status === 204 || !res.ok) return relayData(res)
  return NextResponse.json({ data: {} })
}

export const badRequest = (message: string) =>
  NextResponse.json({ message }, { status: 400 })

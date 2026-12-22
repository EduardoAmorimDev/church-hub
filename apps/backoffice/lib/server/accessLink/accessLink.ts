import 'server-only'

import { backendFetch } from '~/lib/server/backend'
import { panelRoles } from '~/lib/server/settingsRoute'
import type { InviteLink, LinkProblem, ResetLink } from '~/types/access'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

export type Refusal = { status: number; code: string; message: string }

export async function readRefusal(res: Response): Promise<Refusal> {
  const body: unknown = await res.json().catch(() => null)
  const { error, message } = isRecord(body) ? body : {}
  return {
    status: res.status,
    code: typeof error === 'string' ? error : '',
    message: typeof message === 'string' ? message : ''
  }
}

/** invariant: the statuses of ibfc-server-acesso.md §3 and §4; `null` when
 * the refusal is not about the link. */
export function linkProblemOf({ status, code }: Refusal): LinkProblem | null {
  if (status === 204) return 'invalid'
  if (status === 410)
    return code === 'ConviteCanceladoException' ? 'cancelled' : 'expired'
  if (status === 409) return 'used'
  return status === 422 && code !== 'SenhaFracaException' ? 'invalid' : null
}

type Unusable =
  | { kind: 'problem'; problem: LinkProblem }
  | { kind: 'unavailable' }

async function readLink<T>(
  path: string,
  token: unknown,
  parse: (data: Record<string, unknown>) => T | null
): Promise<T | Unusable> {
  // why: "." and ".." survive the encoding and would change the route called.
  if (typeof token !== 'string' || /^\.{0,2}$/.test(token))
    return { kind: 'problem', problem: 'invalid' }
  let res: Response
  try {
    res = await backendFetch(`${path}/${encodeURIComponent(token)}`, {
      cache: 'no-store'
    })
  } catch {
    return { kind: 'unavailable' }
  }
  if (res.status !== 200) {
    const problem = linkProblemOf(await readRefusal(res))
    return problem ? { kind: 'problem', problem } : { kind: 'unavailable' }
  }
  const body: unknown = await res.json().catch(() => null)
  const data = isRecord(body) && isRecord(body.data) ? parse(body.data) : null
  return data ?? { kind: 'unavailable' }
}

export const readResetLink = (token: unknown): Promise<ResetLink> =>
  readLink('/auth/recuperacao-senha', token, ({ email }) =>
    typeof email === 'string' ? { kind: 'valid' as const } : null
  )

export const readInviteLink = (token: unknown): Promise<InviteLink> =>
  readLink('/auth/convites', token, ({ email, nomePessoa, papeis }) => {
    const roles = panelRoles(papeis)
    return typeof email === 'string' &&
      (typeof nomePessoa === 'string' || nomePessoa === null) &&
      roles
      ? { kind: 'valid' as const, email, name: nomePessoa ?? '', roles }
      : null
  })

'use server'

import { redirect } from 'next/navigation'
import {
  linkProblemOf,
  readRefusal,
  type Refusal
} from '~/lib/server/accessLink'
import { backendFetch, readBackendSession } from '~/lib/server/backend'
import { getSession, saveSession } from '~/lib/server/session'
import type { LinkProblem } from '~/types/access'

export type LinkRequest = { kind: 'sent' } | { kind: 'unavailable' }

export type LinkFailure =
  | { kind: 'password'; message: string }
  | { kind: 'problem'; problem: LinkProblem }
  | { kind: 'refused'; message: string }
  | { kind: 'unavailable' }

const post = (path: string, body: object) =>
  backendFetch(path, { method: 'POST', body: JSON.stringify(body) }).catch(
    () => null
  )

/** hazard: today's ibfc-server answers with the reset link (ibfc-server.md
 * §10, item 1); the body is never read, so it cannot reach the browser. */
export async function requestPasswordReset(
  email: string
): Promise<LinkRequest> {
  const res = await post('/auth/recuperacao-senha', { email })
  return res?.ok ? { kind: 'sent' } : { kind: 'unavailable' }
}

function linkFailure(refusal: Refusal): LinkFailure {
  if (refusal.code === 'SenhaFracaException' && refusal.message)
    return { kind: 'password', message: refusal.message }
  const problem = linkProblemOf(refusal)
  return problem ? { kind: 'problem', problem } : { kind: 'unavailable' }
}

/** invariant: goes to the login on success; resolves only a failure. */
export async function resetPassword(input: {
  token: string
  password: string
}): Promise<LinkFailure> {
  const res = await post('/auth/redefinir-senha', {
    token: input.token,
    senha: input.password
  })
  if (!res) return { kind: 'unavailable' }
  if (res.status !== 200) return linkFailure(await readRefusal(res))
  // why: the backend revoked every session; a cookie left here would skip the
  // login and land on a page whose first call fails.
  const session = await getSession()
  session.destroy()
  redirect('/login?password=changed')
}

/** invariant: signs in and goes to the home on success; resolves only a
 * failure. */
export async function createAccess(input: {
  token: string
  name: string
  password: string
}): Promise<LinkFailure> {
  const res = await post('/auth/ativar-conta', {
    token: input.token,
    senha: input.password,
    nome: input.name
  })
  if (!res) return { kind: 'unavailable' }
  if (res.status !== 200) {
    const refusal = await readRefusal(res)
    // why: a 409 with any other code is an account already active, which is
    // out of this flow (criterion 36).
    return refusal.status === 409 &&
      refusal.code !== 'TokenJaUtilizadoException' &&
      refusal.message
      ? { kind: 'refused', message: refusal.message }
      : linkFailure(refusal)
  }
  const backendSession = await readBackendSession(res)
  if (!backendSession) return { kind: 'unavailable' }
  const session = await getSession()
  await saveSession(session, { ...backendSession, rememberMe: false })
  redirect('/home')
}

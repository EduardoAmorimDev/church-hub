import { NextResponse } from 'next/server'
import {
  readBackendSession,
  relayError,
  sessionFetch
} from '~/lib/server/backend'
import { outOfContract, readObject } from '~/lib/server/requestRoute'
import { getSession, saveSession } from '~/lib/server/session'
import { badRequest } from '~/lib/server/settingsRoute'

export async function POST(request: Request) {
  const body = await readObject(request)
  const { currentPassword, newPassword } = body ?? {}
  if (
    typeof currentPassword !== 'string' ||
    typeof newPassword !== 'string' ||
    currentPassword === '' ||
    newPassword === ''
  )
    return badRequest('Informe a senha atual e a nova.')

  const res = await sessionFetch('/admin/perfil/senha', {
    method: 'POST',
    body: JSON.stringify({
      senhaAtual: currentPassword,
      novaSenha: newPassword
    })
  })
  if (!res.ok) return relayError(res)

  // invariant: the backend revoked every session and answered a new one
  // (contract §4); without saving it this browser would be signed out too.
  const renewed = await readBackendSession(res)
  if (!renewed) return outOfContract()
  const session = await getSession()
  await saveSession(session, {
    ...renewed,
    rememberMe: session.rememberMe === true
  })
  return new NextResponse(null, { status: 204 })
}

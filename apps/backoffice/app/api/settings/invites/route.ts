import { sessionFetch } from '~/lib/server/backend'
import { readObject } from '~/lib/server/requestRoute'
import {
  badRequest,
  NO_ROLE_MESSAGE,
  panelRoles,
  relayParsed,
  toInvite
} from '~/lib/server/settingsRoute'

export async function POST(request: Request) {
  const body = await readObject(request)
  const email = typeof body?.email === 'string' ? body.email.trim() : ''
  if (email === '') return badRequest('Informe um e-mail válido.')
  const roles = panelRoles(body?.roles)
  if (!roles) return badRequest(NO_ROLE_MESSAGE)

  const res = await sessionFetch('/admin/convites', {
    method: 'POST',
    body: JSON.stringify({ email, papeis: roles })
  })
  return relayParsed(res, toInvite)
}

import { sessionFetch } from '~/lib/server/backend'
import { isTextList, readObject } from '~/lib/server/requestRoute'
import {
  badRequest,
  NO_ROLE_MESSAGE,
  panelRoles,
  relayParsed,
  relayRemoval,
  toUser
} from '~/lib/server/settingsRoute'

type Context = { params: Promise<{ id: string }> }

const accessPath = (id: string) =>
  `/admin/usuarios/${encodeURIComponent(id)}/acesso`

export async function PUT(request: Request, { params }: Context) {
  const body = await readObject(request)
  const roles = panelRoles(body?.roles)
  if (!roles) return badRequest(NO_ROLE_MESSAGE)
  const groupIds = body?.groupIds
  if (!isTextList(groupIds)) return badRequest('Carteira inválida.')

  const { id } = await params
  const res = await sessionFetch(accessPath(id), {
    method: 'PUT',
    body: JSON.stringify({
      papeis: roles,
      carteira: roles.includes('mentor') ? groupIds : []
    })
  })
  return relayParsed(res, toUser)
}

export async function DELETE(_request: Request, { params }: Context) {
  const { id } = await params
  return relayRemoval(await sessionFetch(accessPath(id), { method: 'DELETE' }))
}

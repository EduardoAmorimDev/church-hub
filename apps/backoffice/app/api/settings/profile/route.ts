import { sessionFetch } from '~/lib/server/backend'
import { readObject } from '~/lib/server/requestRoute'
import { badRequest, relayParsed, toProfile } from '~/lib/server/settingsRoute'

export async function GET() {
  return relayParsed(await sessionFetch('/perfil'), toProfile)
}

export async function PATCH(request: Request) {
  const body = await readObject(request)
  const { name, phone, email } = body ?? {}
  if (
    typeof name !== 'string' ||
    typeof phone !== 'string' ||
    typeof email !== 'string'
  )
    return badRequest('Dados do perfil inválidos.')

  const res = await sessionFetch('/admin/perfil', {
    method: 'PATCH',
    body: JSON.stringify({ nome: name, telefone: phone, email })
  })
  return relayParsed(res, toProfile)
}

import { sessionFetch } from '~/lib/server/backend'
import { relayParsed, toInvite } from '~/lib/server/settingsRoute'

type Context = { params: Promise<{ id: string }> }

export async function POST(_request: Request, { params }: Context) {
  const { id } = await params
  return relayParsed(
    await sessionFetch(`/admin/convites/${encodeURIComponent(id)}/reenviar`, {
      method: 'POST'
    }),
    toInvite
  )
}

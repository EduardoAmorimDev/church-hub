import { sessionFetch } from '~/lib/server/backend'
import { relayRemoval } from '~/lib/server/settingsRoute'

type Context = { params: Promise<{ id: string }> }

export async function DELETE(_request: Request, { params }: Context) {
  const { id } = await params
  return relayRemoval(
    await sessionFetch(`/admin/convites/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    })
  )
}

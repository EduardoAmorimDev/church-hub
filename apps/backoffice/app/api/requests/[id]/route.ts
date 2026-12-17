import { sessionFetch } from '~/lib/server/backend'
import { isChangeRequestDetail, relayContract } from '~/lib/server/requestRoute'

type Context = { params: Promise<{ id: string }> }

export async function GET(_request: Request, { params }: Context) {
  const { id } = await params
  return relayContract(
    await sessionFetch(`/admin/solicitacoes/${encodeURIComponent(id)}`),
    isChangeRequestDetail
  )
}

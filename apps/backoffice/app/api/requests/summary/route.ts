import { sessionFetch } from '~/lib/server/backend'
import { isRequestsSummary, relayContract } from '~/lib/server/requestRoute'

export async function GET() {
  return relayContract(
    await sessionFetch('/admin/inicio/solicitacoes/resumo'),
    isRequestsSummary
  )
}

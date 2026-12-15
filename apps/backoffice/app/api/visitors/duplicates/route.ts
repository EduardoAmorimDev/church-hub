import type { NextRequest } from 'next/server'
import { sessionFetch } from '~/lib/server/backend'
import { backendQuery, relayData } from '~/lib/server/visitorRoute'

const DUPLICATES_QUERY = {
  phone: 'telefone',
  email: 'email',
  ignoreId: 'ignorarIdPessoa'
} as const

export async function GET(request: NextRequest) {
  const query = backendQuery(request.nextUrl.searchParams, DUPLICATES_QUERY)
  return relayData(await sessionFetch(`/admin/visitantes/duplicatas${query}`))
}
